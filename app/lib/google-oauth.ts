import { Google } from 'arctic';

function getCallbackUrl(): string {
  const base = process.env.APP_URL ?? 'http://127.0.0.1:3000';
  return `${base}/api/auth/callback/google`;
}

export function createGoogleOAuth(): Google {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set');
  }
  return new Google(clientId, clientSecret, getCallbackUrl());
}
