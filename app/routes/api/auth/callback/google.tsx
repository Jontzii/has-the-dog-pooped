import { createFileRoute } from '@tanstack/react-router';
import { prisma } from '~/lib/prisma';
import { createGoogleOAuth } from '~/lib/google-oauth';
import { createSession, serializeSessionCookie } from '~/lib/session';

function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx < 1) continue; // skip malformed or empty name pairs
    const name = pair.slice(0, idx).trim();
    const value = decodeURIComponent(pair.slice(idx + 1).trim());
    result[name] = value;
  }
  return result;
}

export const Route = createFileRoute('/api/auth/callback/google')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get('code');
        const state = url.searchParams.get('state');

        const cookies = parseCookies(request.headers.get('cookie'));
        const storedState = cookies['google_oauth_state'];
        const storedCodeVerifier = cookies['google_code_verifier'];

        if (!code || !state || !storedState || !storedCodeVerifier || state !== storedState) {
          return new Response('Invalid OAuth state', { status: 400 });
        }

        let tokens;
        try {
          const google = createGoogleOAuth();
          tokens = await google.validateAuthorizationCode(code, storedCodeVerifier);
        } catch {
          return new Response('Failed to exchange authorization code', { status: 400 });
        }

        // Fetch user info from Google
        const userInfoResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokens.accessToken()}` },
        });

        if (!userInfoResponse.ok) {
          return new Response('Failed to fetch user info', { status: 500 });
        }

        const userInfo = (await userInfoResponse.json()) as {
          sub: string;
          name: string;
          email: string;
          picture?: string;
        };

        // Find or create user: first match by Google ID, then by verified email
        let user = await prisma.user.findUnique({ where: { googleId: userInfo.sub } });
        if (!user) {
          const existingByEmail = await prisma.user.findUnique({ where: { email: userInfo.email } });
          if (existingByEmail) {
            // Link Google identity to existing account (email is verified by Google)
            user = await prisma.user.update({
              where: { id: existingByEmail.id },
              data: { googleId: userInfo.sub, name: userInfo.name, picture: userInfo.picture },
            });
          } else {
            user = await prisma.user.create({
              data: {
                googleId: userInfo.sub,
                name: userInfo.name,
                email: userInfo.email,
                picture: userInfo.picture,
              },
            });
          }
        }

        const sessionToken = await createSession(user.id);
        const clearPkce = 'google_oauth_state=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax';
        const clearVerifier = 'google_code_verifier=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax';

        return new Response(null, {
          status: 302,
          headers: new Headers([
            ['Location', '/'],
            ['Set-Cookie', serializeSessionCookie(sessionToken)],
            ['Set-Cookie', clearPkce],
            ['Set-Cookie', clearVerifier],
          ]),
        });
      },
    },
  },
});
