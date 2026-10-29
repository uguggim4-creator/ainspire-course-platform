import 'server-only';
import { findMembersByPhone, memberExists } from './imweb';

/**
 * Member directory + grant source.
 *
 * Login is by phone: the phone is proven with a one-time code (lib/otp.ts)
 * before findByPhone is used to open a session.
 * - live (APP_MODE=live): Imweb GET /member-info/members?callnum=. Access policy
 *   for now (2026-10-29, user decision): every Imweb member may watch 5기. When
 *   the 5기 product exists this becomes a check of 5기 orders.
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

export type Member = { userId: string; displayName: string };

export interface MemberDirectory {
  findByPhone(phone: string): Promise<Member | null>;
  grantsFor(userId: string): Promise<GrantInput[]>;
}

/** Korean mobile number as digits ("+82 10-1234-5678" → "01012345678"), or null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('82')) digits = `0${digits.slice(2)}`;
  return /^01[016789][0-9]{7,8}$/.test(digits) ? digits : null;
}

type MockRecord = Member & { phones: string[]; grants: GrantInput[] };

// 합성 데이터. 실제 회원·주문과 무관하다.
const MOCK_MEMBERS: MockRecord[] = [
  {
    userId: 'demo-member-1',
    displayName: '데모 수강생 (5기 결제)',
    phones: ['01000000001'],
    grants: [
      {
        source: 'imweb', userId: 'demo-member-1', courseId: 'gen5-planning',
        orderId: 'demo-imweb-order-1', lineItemId: 'demo-line-1', paymentVerified: true,
        status: 'active', startsAt: '2026-10-20T00:00:00+09:00', endsAt: '2027-10-15T00:00:00+09:00',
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
  return (process.env.LOGIN_TEST_PHONES ?? '')
    .split(',')
    .map((raw) => normalizePhone(raw))
    .filter((phone): phone is string => phone !== null)
    .map((phone, index) => {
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
    });
}

export const mockDirectory: MemberDirectory = {
  async findByPhone(phone) {
    const record = [...MOCK_MEMBERS, ...testMembers()].find((member) => member.phones.includes(phone));
    return record ? { userId: record.userId, displayName: record.displayName } : null;
  },
  async grantsFor(userId) {
    return [...MOCK_MEMBERS, ...testMembers()].find((member) => member.userId === userId)?.grants ?? [];
  },
};

const ALL_MEMBERS_POLICY = 'policy:all-imweb-members-2026-10-29';
const memberCheckCache = new Map<string, number>(); // memberCode → last confirmed (ms)

const liveDirectory: MemberDirectory = {
  async findByPhone(phone) {
    const [member] = await findMembersByPhone(phone);
    return member ? { userId: `imweb:${member.memberCode}`, displayName: member.name?.trim() || '수강생' } : null;
  },
  async grantsFor(userId) {
    if (!userId.startsWith('imweb:')) return [];
    const memberCode = userId.slice('imweb:'.length);
    const checked = memberCheckCache.get(memberCode);
    if (!checked || Date.now() - checked > 10 * 60 * 1000) {
      // An Imweb outage must not lock everyone out: keep the last confirmation if the check fails.
      try {
        if (!(await memberExists(memberCode))) { memberCheckCache.delete(memberCode); return []; }
        memberCheckCache.set(memberCode, Date.now());
      } catch (error) {
        console.error(JSON.stringify({ scope: 'members', event: 'imweb_check_failed', error: String(error) }));
        if (!checked) return [];
      }
    }
    return [{
      source: 'manual', userId, courseId: 'gen5-planning', manualGrantId: `${ALL_MEMBERS_POLICY}:${memberCode}`,
      authorizedBy: ALL_MEMBERS_POLICY, authorizationVerified: true,
      status: 'active', startsAt: '2026-10-01T00:00:00+09:00', endsAt: null,
    }];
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
  { phone: '010-0000-0001', note: '아임웹에서 5기 결제 → 수강 가능' },
  { phone: '010-0000-0002', note: '입금 대기만 있음 → 수강 불가' },
];
