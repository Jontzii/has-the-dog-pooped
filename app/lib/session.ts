import { randomBytes } from 'node:crypto';
import { prisma } from './prisma';

export const SESSION_COOKIE_NAME = 'htdp_session';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

export async function createSession(userId: number): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  await prisma.session.create({ data: { id: token, userId, expiresAt } });
  return token;
}

export async function validateSession(token: string) {
  const session = await prisma.session.findUnique({
    where: { id: token },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await deleteSession(token);
    return null;
  }
  return session.user;
}

export async function deleteSession(token: string): Promise<void> {
  await prisma.session.delete({ where: { id: token } }).catch(() => undefined);
}

export async function getOrCreateDevUser() {
  return await prisma.user.upsert({
    where: { email: 'dev@local' },
    update: {},
    create: { name: 'Dev User', email: 'dev@local' },
  });
}

export function serializeSessionCookie(token: string): string {
  const maxAge = SESSION_DURATION_MS / 1000;
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
}
