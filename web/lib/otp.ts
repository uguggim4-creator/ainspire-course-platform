import 'server-only';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { rest, supabaseConfigured } from './supabase';

/**
 * Verification codes for login. The key is a phone ("01012345678") or an email
 * key ("email:ab@gmail.com"); the gen5_otp_* column is still called phone.
 *
 * Codes are stored only as an HMAC, expire after 3 minutes, allow 5 wrong
 * tries, and a phone can get a new code at most once a minute and 5 times an
 * hour. State lives behind OtpStore: the 5기 Supabase project when configured
 * (shared by all serverless instances), else an in-memory store for local dev.
 * Production refuses to run on the memory store.
 */

const CODE_TTL_MS = 3 * 60 * 1000; // app/login/LoginForm.tsx counts down the same 3 minutes
const MAX_ATTEMPTS = 5;
const RESEND_GAP_MS = 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;

type Challenge = { phone: string; codeHash: string; expiresAt: number; attempts: number };

export interface OtpStore {
  getChallenge(id: string): Promise<Challenge | undefined>;
  setChallenge(id: string, challenge: Challenge): Promise<void>;
  deleteChallenge(id: string): Promise<void>;
  /** Send times for a phone within the last hour, oldest first. */
  recentSends(phone: string, now: number): Promise<number[]>;
  recordSend(phone: string, now: number): Promise<void>;
}

const challenges = new Map<string, Challenge>();
const sends = new Map<string, number[]>();

type ChallengeRow = { phone: string; code_hash: string; expires_at: string; attempts: number };

/** Shared store in the 5기 Supabase project; used whenever it is configured. */
const supabaseStore: OtpStore = {
  async getChallenge(id) {
    const rows = await rest<ChallengeRow[]>(`gen5_otp_challenges?id=eq.${encodeURIComponent(id)}&select=phone,code_hash,expires_at,attempts`);
    const row = rows[0];
    return row && { phone: row.phone, codeHash: row.code_hash, expiresAt: Date.parse(row.expires_at), attempts: row.attempts };
  },
  async setChallenge(id, challenge) {
    await rest('gen5_otp_challenges?on_conflict=id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates',
      body: { id, phone: challenge.phone, code_hash: challenge.codeHash, expires_at: new Date(challenge.expiresAt).toISOString(), attempts: challenge.attempts },
    });
  },
  async deleteChallenge(id) {
    await rest(`gen5_otp_challenges?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  async recentSends(phone, now) {
    const since = new Date(now - 60 * 60 * 1000).toISOString();
    const rows = await rest<{ sent_at: string }[]>(`gen5_otp_sends?phone=eq.${encodeURIComponent(phone)}&sent_at=gte.${encodeURIComponent(since)}&select=sent_at&order=sent_at.asc`);
    return rows.map((row) => Date.parse(row.sent_at));
  },
  async recordSend(phone, now) {
    await rest('gen5_otp_sends', { method: 'POST', body: { phone, sent_at: new Date(now).toISOString() } });
    // Housekeeping: drop expired challenges and old send rows.
    await rest(`gen5_otp_challenges?expires_at=lt.${encodeURIComponent(new Date(now).toISOString())}`, { method: 'DELETE' });
    await rest(`gen5_otp_sends?sent_at=lt.${encodeURIComponent(new Date(now - 24 * 60 * 60 * 1000).toISOString())}`, { method: 'DELETE' });
  },
};

function defaultStore(): OtpStore {
  if (supabaseConfigured()) return supabaseStore;
  if (process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV === 'production') {
    throw new Error('A shared OTP store (Supabase) is required in production.');
  }
  return memoryStore;
}

const memoryStore: OtpStore = {
  async getChallenge(id) { return challenges.get(id); },
  async setChallenge(id, challenge) { challenges.set(id, challenge); },
  async deleteChallenge(id) { challenges.delete(id); },
  async recentSends(phone, now) {
    const recent = (sends.get(phone) ?? []).filter((time) => now - time < 60 * 60 * 1000);
    sends.set(phone, recent);
    return recent;
  },
  async recordSend(phone, now) { sends.set(phone, [...(sends.get(phone) ?? []), now]); },
};

function secret(): string {
  const value = process.env.AINSPIRE_AUTH_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === 'production') throw new Error('AINSPIRE_AUTH_SECRET must be set.');
  return 'local-dev-only-secret-not-for-production-use';
}

function hashCode(id: string, phone: string, code: string): string {
  return createHmac('sha256', secret()).update(`${id}:${phone}:${code}`).digest('base64url');
}

export type IssueResult =
  | { ok: true; challengeId: string; code: string }
  | { ok: false; reason: 'too_soon' | 'too_many'; retryAfterSec: number };

export async function issueCode(phone: string, store: OtpStore = defaultStore(), now = Date.now()): Promise<IssueResult> {
  const recent = await store.recentSends(phone, now);
  const last = recent[recent.length - 1];
  if (last !== undefined && now - last < RESEND_GAP_MS) {
    return { ok: false, reason: 'too_soon', retryAfterSec: Math.ceil((RESEND_GAP_MS - (now - last)) / 1000) };
  }
  if (recent.length >= MAX_SENDS_PER_HOUR) {
    return { ok: false, reason: 'too_many', retryAfterSec: Math.ceil((recent[0] + 60 * 60 * 1000 - now) / 1000) };
  }
  const challengeId = randomBytes(18).toString('base64url');
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await store.setChallenge(challengeId, { phone, codeHash: hashCode(challengeId, phone, code), expiresAt: now + CODE_TTL_MS, attempts: 0 });
  await store.recordSend(phone, now);
  return { ok: true, challengeId, code };
}

export type VerifyResult = { ok: true; phone: string } | { ok: false; reason: 'expired' | 'wrong' | 'locked' };

export async function verifyCode(challengeId: string, code: string, store: OtpStore = defaultStore(), now = Date.now()): Promise<VerifyResult> {
  const challenge = await store.getChallenge(challengeId);
  if (!challenge || challenge.expiresAt < now) {
    await store.deleteChallenge(challengeId);
    return { ok: false, reason: 'expired' };
  }
  if (challenge.attempts >= MAX_ATTEMPTS) return { ok: false, reason: 'locked' };

  const expected = Buffer.from(challenge.codeHash);
  const given = Buffer.from(hashCode(challengeId, challenge.phone, code));
  if (expected.length === given.length && timingSafeEqual(expected, given)) {
    await store.deleteChallenge(challengeId); // one use only
    return { ok: true, phone: challenge.phone };
  }
  const attempts = challenge.attempts + 1;
  await store.setChallenge(challengeId, { ...challenge, attempts });
  return { ok: false, reason: attempts >= MAX_ATTEMPTS ? 'locked' : 'wrong' };
}
