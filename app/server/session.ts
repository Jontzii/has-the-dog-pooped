import { createServerFn } from '@tanstack/react-start';
import { getCookie, setCookie } from '@tanstack/react-start/server';
import { generateState, generateCodeVerifier } from 'arctic';
import { createGoogleOAuth } from '~/lib/google-oauth';
import {
  SESSION_COOKIE_NAME,
  validateSession,
  deleteSession,
} from '~/lib/session';

export const getSessionUser = createServerFn({ method: 'GET' }).handler(async () => {
  const token = getCookie(SESSION_COOKIE_NAME);
  if (!token) return null;
  return await validateSession(token);
});

export const logoutUser = createServerFn({ method: 'POST' }).handler(async () => {
  const token = getCookie(SESSION_COOKIE_NAME);
  if (token) await deleteSession(token);
  setCookie(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
    sameSite: 'lax',
  });
});

export const initiateGoogleOAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const google = createGoogleOAuth();
  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const url = google.createAuthorizationURL(state, codeVerifier, ['openid', 'profile', 'email']);

  const cookieOptions = {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 10, // 10 minutes
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  };

  setCookie('google_oauth_state', state, cookieOptions);
  setCookie('google_code_verifier', codeVerifier, cookieOptions);

  return url.toString();
});
