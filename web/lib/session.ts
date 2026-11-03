import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'ainspire5_session';
// One phone verification per device for the whole viewing period (4기: 360 days).
// Access is re-checked against purchases on every page, so refunds still lock out.
const SESSION_TTL_SECONDS = 360 * 24 * 60 * 60;
const DEV_SECRET = 'local-dev-only-secret-not-for-production-use';

export type Session = { userId: string; displayName: string; email?: string; exp: number };

function secret(): string {
  const value = process.env.AINSPIRE_AUTH_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AINSPIRE_AUTH_SECRET must be set to at least 32 characters.');
  }
  return DEV_SECRET;
}

function sign(data: string): string {
  return createHmac('sha256', secret()).update(data).digest('base64url');
}

function encode(session: Session): string {
  const body = Buffer.from(JSON.stringify(session)).toString('base64url');
  return `${body}.${sign(body)}`;
}

function decode(token: string | undefined): Session | null {
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const session = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Session;
    if (typeof session.userId !== 'string' || session.exp < Math.floor(Date.now() / 1000)) return null;
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return decode((await cookies()).get(COOKIE_NAME)?.value);
}

export async function startSession(member: { userId: string; displayName: string; email?: string }): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  (await cookies()).set(COOKIE_NAME, encode({ ...member, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}
