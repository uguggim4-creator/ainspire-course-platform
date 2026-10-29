import 'server-only';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Phone verification codes for login.
 *
 * Codes are stored only as an HMAC, expire after 5 minutes, allow 5 wrong
 * tries, and a phone can get a new code at most once a minute and 5 times an
 * hour. State lives behind OtpStore; the in-memory store below is for local
 * dev and low-traffic previews only. Serverless instances do not share
 * memory, so production needs a shared store (e.g. Redis) before launch.
 */

const CODE_TTL_MS = 5 * 60 * 1000;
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

export async function issueCode(phone: string, store: OtpStore = memoryStore, now = Date.now()): Promise<IssueResult> {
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

export async function verifyCode(challengeId: string, code: string, store: OtpStore = memoryStore, now = Date.now()): Promise<VerifyResult> {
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
