import 'server-only';
import { createHash } from 'node:crypto';
import { parts, VIEW_DAYS, type Part } from './catalog';
import { findMembersByEmail, findMembersByPhone, firstPaidGroupPass, getMember, type ImwebMember } from './imweb';
import { rest } from './supabase';

/**
 * Member directory + grant source.
 *
 * Login is by phone or by the Imweb sign-up email: either is proven with a
 * one-time code (lib/otp.ts) before findByPhone / findByEmail opens a session.
 * - live (APP_MODE=live): Imweb GET /member-info/members?callnum=. A part opens
 *   only while the member is in one of its Imweb groups (lib/catalog.ts), for
 *   VIEW_DAYS from the payment date of the order that granted the group.
 * - mock: synthetic members, local dev and protected previews only.
 * Grants use the shape of src/entitlements.mjs.
 */

export type GrantInput = {
  source: 'imweb' | 'new_site' | 'manual';
  userId: string;
  courseId: string;
  status: 'active' | 'pending' | 'revoked';
  startsAt: string;
  endsAt: string | null;
  orderId?: string;
  lineItemId?: string;
  paymentVerified?: boolean;
  manualGrantId?: string;
  authorizedBy?: string;
  authorizationVerified?: boolean;
};

/** email: the Imweb account's email, kept in the session to show which account is linked. */
export type Member = { userId: string; displayName: string; email?: string };

export interface MemberDirectory {
  findByPhone(phone: string): Promise<Member | null>;
  /** Email is already normalized (normalizeEmail). */
  findByEmail(email: string): Promise<Member | null>;
  grantsFor(userId: string): Promise<GrantInput[]>;
}

/** Korean mobile number as digits ("+82 10-1234-5678" → "01012345678"), or null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('82')) digits = `0${digits.slice(2)}`;
  return /^01[016789][0-9]{7,8}$/.test(digits) ? digits : null;
}

/** Lower-cased email ("Ab@Gmail.com " → "ab@gmail.com"), or null. */
export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

type MockRecord = Member & { phones: string[]; grants: GrantInput[] };

// 합성 데이터. 실제 회원·주문과 무관하다.
const MOCK_MEMBERS: MockRecord[] = [
  {
    userId: 'demo-member-1',
    displayName: '데모 수강생 (5기 결제)',
    email: 'demo.student@example.com',
    phones: ['01000000001'],
    grants: [
      {
        source: 'imweb', userId: 'demo-member-1', courseId: 'gen5-planning',
        orderId: 'demo-imweb-order-1', lineItemId: 'demo-line-1', paymentVerified: true,
        status: 'active', startsAt: '2026-10-20T00:00:00+09:00', endsAt: null,
      },
    ],
  },
  {
    userId: 'demo-member-2',
    displayName: '데모 회원 (입금 대기)',
    phones: ['01000000002'],
    grants: [
      {
        source: 'imweb', userId: 'demo-member-2', courseId: 'gen5-planning',
        orderId: 'demo-imweb-order-3', lineItemId: 'demo-line-1', paymentVerified: false,
        status: 'pending', startsAt: '2026-10-25T00:00:00+09:00', endsAt: '2027-04-25T00:00:00+09:00',
      },
    ],
  },
];

/**
 * Real phones for local SMS testing, from LOGIN_TEST_PHONES in .env.local
 * (comma separated, never committed). Each counts as a 5기 buyer until the
 * Imweb lookup exists. IDs are positional so the number never leaves the env.
 */
function testMembers(): MockRecord[] {
  const emails = (process.env.LOGIN_TEST_EMAILS ?? '').split(',').map((raw) => normalizeEmail(raw)).filter((email): email is string => email !== null);
  return [...(process.env.LOGIN_TEST_PHONES ?? '')
    .split(',')
    .map((raw) => normalizePhone(raw))
    .filter((phone): phone is string => phone !== null)
    .map((phone, index): MockRecord => {
      const userId = `test-member-${index + 1}`;
      return {
        userId,
        displayName: `테스트 수강생 ${index + 1}`,
        phones: [phone],
        grants: [{
          source: 'manual', userId, courseId: 'gen5-planning', manualGrantId: `local-test-${index + 1}`,
          authorizedBy: 'local-env', authorizationVerified: true,
          status: 'active', startsAt: '2026-10-01T00:00:00+09:00', endsAt: null,
        }],
      };
    }),
  ...emails.map((email, index): MockRecord => {
    const userId = `test-email-member-${index + 1}`;
    return {
      userId, displayName: `테스트 수강생 (이메일) ${index + 1}`, email, phones: [],
      grants: [{
        source: 'manual', userId, courseId: 'gen5-planning', manualGrantId: `local-test-email-${index + 1}`,
        authorizedBy: 'local-env', authorizationVerified: true,
        status: 'active', startsAt: '2026-10-01T00:00:00+09:00', endsAt: null,
      }],
    };
  })];
}

export const mockDirectory: MemberDirectory = {
  async findByPhone(phone) {
    const record = [...MOCK_MEMBERS, ...testMembers()].find((member) => member.phones.includes(phone));
    return record ? { userId: record.userId, displayName: record.displayName, email: record.email } : null;
  },
  async findByEmail(email) {
    const record = [...MOCK_MEMBERS, ...testMembers()].find((member) => member.email === email);
    return record ? { userId: record.userId, displayName: record.displayName, email: record.email } : null;
  },
  async grantsFor(userId) {
    const grants = [...MOCK_MEMBERS, ...testMembers()].find((member) => member.userId === userId)?.grants ?? [];
    // As in live mode, one 5기 group opens every part that shares it (기획편 + 영상 기본편).
    return grants.flatMap((grant) => {
      const groups = parts.find((part) => part.id === grant.courseId)?.imwebGroups ?? [];
      return parts
        .filter((part) => part.id === grant.courseId || part.imwebGroups.some((code) => groups.includes(code)))
        .map((part) => ({
          ...grant, courseId: part.id,
          ...(grant.lineItemId && { lineItemId: `${grant.lineItemId}:${part.id}` }),
          ...(grant.manualGrantId && { manualGrantId: `${grant.manualGrantId}:${part.id}` }),
        }));
    });
  },
};

const DAY_MS = 24 * 60 * 60 * 1000;
const groupCache = new Map<string, { groups: string[]; at: number }>(); // memberCode → Imweb groups

// How long an Imweb group answer stands (user decision 2026-11-03): a member who already has
// every sold part open is re-checked once a day (refunds show up within a day); anyone with a
// part still locked every minute, so a fresh payment opens it almost at once.
const OPEN_TTL_MS = 24 * 60 * 60 * 1000;
const LOCKED_TTL_MS = 60 * 1000;
const fresh = (groups: string[], at: number) => {
  const allOpen = parts.every((part) => !part.imwebGroups.length || part.imwebGroups.some((code) => groups.includes(code)));
  return Date.now() - at < (allOpen ? OPEN_TTL_MS : LOCKED_TTL_MS);
};
type GroupsRow = { groups: string[]; checked_at: string };

/** Saves the answer for every server instance (gen5_member_groups). A failed save only costs a later re-check. */
async function rememberGroups(memberCode: string, groups: string[]): Promise<void> {
  groupCache.set(memberCode, { groups, at: Date.now() });
  try {
    await rest('gen5_member_groups?on_conflict=member_code', {
      method: 'POST', prefer: 'resolution=merge-duplicates',
      body: { member_code: memberCode, groups, checked_at: new Date().toISOString() },
    });
  } catch (error) {
    console.error(JSON.stringify({ scope: 'members', event: 'groups_save_failed', error: String(error) }));
  }
}

/**
 * Imweb groups, re-read once a day (or every minute while locked, see OPEN_TTL_MS). Every page and every 교안 picture asks,
 * so the answer is shared through Supabase instead of each server instance asking
 * Imweb on its own (busy hours: 2026-11-03 review). An Imweb outage or rate limit
 * keeps the last good answer, however old, instead of locking members out.
 */
async function memberGroups(memberCode: string): Promise<string[]> {
  const cached = groupCache.get(memberCode);
  if (cached && fresh(cached.groups, cached.at)) return cached.groups;
  let shared: GroupsRow | undefined;
  try {
    [shared] = await rest<GroupsRow[]>(`gen5_member_groups?member_code=eq.${encodeURIComponent(memberCode)}&select=groups,checked_at`);
  } catch { /* Supabase hiccup: ask Imweb below */ }
  if (shared && fresh(shared.groups, Date.parse(shared.checked_at))) {
    groupCache.set(memberCode, { groups: shared.groups, at: Date.parse(shared.checked_at) });
    return shared.groups;
  }
  try {
    const groups = (await getMember(memberCode))?.group ?? [];
    await rememberGroups(memberCode, groups);
    return groups;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'members', event: 'imweb_check_failed', error: String(error) }));
    return cached?.groups ?? shared?.groups ?? [];
  }
}

type AccessStart = { started_at: string; basis: 'payment' | 'first_seen'; order_no: string | null };

/**
 * When the viewing period of a part started, fixed on first sight and stored
 * (supabase/schema.sql gen5_access_starts) so it never moves: the payment time
 * of the order that granted the group, else the moment the member was first
 * seen in the group (added by hand on Imweb).
 */
// first_seen rows are re-checked for a 5기 payment at most this often per instance (user decision
// 2026-11-03: everyone's period counts from the 5기 product payment once there is one).
const RECHECK_MS = 30 * 60 * 1000;
const rechecked = new Map<string, number>();

async function accessStart(memberCode: string, part: Part): Promise<AccessStart> {
  const key = `member_code=eq.${encodeURIComponent(memberCode)}&part_id=eq.${encodeURIComponent(part.id)}`;
  const [stored] = await rest<AccessStart[]>(`gen5_access_starts?${key}&select=started_at,basis,order_no`);
  if (stored?.basis === 'first_seen' && Date.now() - (rechecked.get(key) ?? 0) > RECHECK_MS) {
    rechecked.set(key, Date.now());
    try {
      const paid = await firstPaidGroupPass(memberCode, part.imwebGroups);
      if (!paid) return stored;
      // Once a payment is found the row is fixed again (basis payment never changes).
      const [updated] = await rest<AccessStart[]>(`gen5_access_starts?${key}&basis=eq.first_seen`, {
        method: 'PATCH', prefer: 'return=representation',
        body: { started_at: new Date(paid.paidAt).toISOString(), basis: 'payment', order_no: paid.orderNo },
      });
      return updated ?? stored;
    } catch (error) {
      // An Imweb or database hiccup must not cost the member access: keep the stored start.
      console.error(JSON.stringify({ scope: 'members', event: 'payment_recheck_failed', partId: part.id, error: String(error) }));
      return stored;
    }
  }
  if (stored) return stored;
  const paid = await firstPaidGroupPass(memberCode, part.imwebGroups);
  const row = {
    member_code: memberCode, part_id: part.id,
    started_at: new Date(paid?.paidAt ?? Date.now()).toISOString(),
    basis: paid ? 'payment' : 'first_seen', order_no: paid?.orderNo ?? null,
  };
  // ignore-duplicates: a concurrent first visit already stored it; read back the winner.
  await rest('gen5_access_starts?on_conflict=member_code,part_id', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: row });
  const [saved] = await rest<AccessStart[]>(`gen5_access_starts?${key}&select=started_at,basis,order_no`);
  return saved ?? (row as AccessStart);
}

/**
 * Phones the operator lets in without the Imweb group or even an Imweb
 * account (user decision 2026-10-29). ACCESS_ALLOW_PHONE_HASHES holds the
 * SHA-256 hex of each normalized phone, comma separated, so no number is
 * stored in code or config. Every part opens with no end date.
 */
// ACCESS_ALLOW_EMAIL_HASHES: the same for normalized (lower-case) emails (사용자 지시 2026-12-17).
const allowHashes = () => ['ACCESS_ALLOW_PHONE_HASHES', 'ACCESS_ALLOW_EMAIL_HASHES']
  .flatMap((name) => (process.env[name] ?? '').split(',')).map((value) => value.trim().toLowerCase()).filter(Boolean);

function allowedId(value: string): string | null {
  const hashes = allowHashes();
  if (!hashes.length) return null;
  const hash = createHash('sha256').update(value).digest('hex');
  return hashes.includes(hash) ? `allow:${hash.slice(0, 16)}` : null;
}

function allowedGrants(userId: string): GrantInput[] {
  return parts.map((part) => ({
    source: 'manual', userId, courseId: part.id, manualGrantId: `${userId}:${part.id}`,
    authorizedBy: 'operator-allowlist', authorizationVerified: true,
    status: 'active', startsAt: '2026-10-01T00:00:00+09:00', endsAt: null,
  }));
}

/** One phone or email can belong to several Imweb accounts; prefer one that is in a part's group. */
async function pickMember(members: ImwebMember[]): Promise<Member | null> {
  const partGroups = new Set(parts.flatMap((part) => part.imwebGroups));
  const member = members.find((candidate) => candidate.group?.some((code) => partGroups.has(code))) ?? members[0];
  // The search already carries the groups: saving them spares the first pages an Imweb call.
  if (member?.group) await rememberGroups(member.memberCode, member.group);
  return member ? { userId: `imweb:${member.memberCode}`, displayName: member.name?.trim() || '수강생', email: member.email?.trim() || undefined } : null;
}

const liveDirectory: MemberDirectory = {
  async findByPhone(phone) {
    const allowed = allowedId(phone);
    if (allowed) return { userId: allowed, displayName: '운영자' };
    return pickMember(await findMembersByPhone(phone));
  },
  async findByEmail(email) {
    const allowed = allowedId(email);
    if (allowed) return { userId: allowed, displayName: '운영자', email };
    return pickMember(await findMembersByEmail(email));
  },
  async grantsFor(userId) {
    if (userId.startsWith('allow:')) {
      // Re-checked on every page: removing the hash from the config locks the session out.
      return allowHashes().some((hash) => hash && `allow:${hash.slice(0, 16)}` === userId) ? allowedGrants(userId) : [];
    }
    if (!userId.startsWith('imweb:')) return [];
    const memberCode = userId.slice('imweb:'.length);
    const groups = await memberGroups(memberCode);
    const grants: GrantInput[] = [];
    for (const part of parts) {
      if (!part.imwebGroups.some((code) => groups.includes(code))) continue;
      let start: AccessStart;
      try {
        start = await accessStart(memberCode, part);
      } catch (error) {
        console.error(JSON.stringify({ scope: 'members', event: 'access_start_failed', partId: part.id, error: String(error) }));
        continue;
      }
      const startsAt = new Date(start.started_at).toISOString();
      const endsAt = VIEW_DAYS === null ? null : new Date(Date.parse(startsAt) + VIEW_DAYS * DAY_MS).toISOString();
      grants.push(start.basis === 'payment' && start.order_no
        ? { source: 'imweb', userId, courseId: part.id, orderId: start.order_no, lineItemId: part.id, paymentVerified: true, status: 'active', startsAt, endsAt }
        : { source: 'manual', userId, courseId: part.id, manualGrantId: `imweb-group:${memberCode}:${part.id}`, authorizedBy: 'imweb-group', authorizationVerified: true, status: 'active', startsAt, endsAt });
    }
    return grants;
  },
};

export function isLiveMode(): boolean {
  return process.env.APP_MODE === 'live';
}

/**
 * Demo login is on in local dev, and on a Vercel *preview* deployment only when
 * ALLOW_PREVIEW_DEMO_LOGIN=1 is set for the Preview environment (which should
 * also have Vercel deployment protection). Never on VERCEL_ENV=production.
 */
export function isMockMode(): boolean {
  if (isLiveMode() || (process.env.APP_MODE ?? 'mock') !== 'mock') return false;
  if (process.env.NODE_ENV !== 'production') return true;
  return process.env.VERCEL_ENV === 'preview' && process.env.ALLOW_PREVIEW_DEMO_LOGIN === '1';
}

export function memberDirectory(): MemberDirectory {
  if (isLiveMode()) return liveDirectory;
  if (isMockMode()) return mockDirectory;
  throw new Error('Set APP_MODE=live (with Imweb + Supabase configured) to enable login.');
}

export const DEMO_ACCOUNTS = [
  { phone: '010-0000-0001', note: '아임웹에서 5기 결제 → 수강 가능 (이메일 demo.student@example.com)' },
  { phone: '010-0000-0002', note: '입금 대기만 있음 → 수강 불가' },
];
