import 'server-only';

/**
 * Member directory + grant source for the skeleton.
 *
 * Only the mock implementation exists. A later adapter (Imweb order lookup,
 * new-site DB) must implement the same interface on the server. Grants here
 * are synthetic and use the shape of src/entitlements.mjs.
 *
 * SECURITY: looking a member up by phone/email is NOT authentication. The
 * production login must prove ownership of the identifier (e.g. one-time
 * code) before a session is issued. Mock login is disabled in production.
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
  findByIdentifier(identifier: string): Promise<Member | null>;
  grantsFor(userId: string): Promise<GrantInput[]>;
}

export function normalizeIdentifier(raw: string): { kind: 'email' | 'phone'; value: string } | null {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { kind: 'email', value: email } : null;
  }
  let digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('82')) digits = `0${digits.slice(2)}`;
  return /^[0-9]{8,12}$/.test(digits) ? { kind: 'phone', value: digits } : null;
}

type MockRecord = Member & { emails: string[]; phones: string[]; grants: GrantInput[] };

// 합성 데이터. 실제 회원·주문과 무관하다.
const MOCK_MEMBERS: MockRecord[] = [
  {
    userId: 'demo-member-1',
    displayName: '데모 수강생 (5기 결제)',
    emails: ['demo1@example.com'],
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
    emails: ['demo2@example.com'],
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

export const mockDirectory: MemberDirectory = {
  async findByIdentifier(identifier) {
    const parsed = normalizeIdentifier(identifier);
    if (!parsed) return null;
    const record = MOCK_MEMBERS.find((member) =>
      parsed.kind === 'email' ? member.emails.includes(parsed.value) : member.phones.includes(parsed.value));
    return record ? { userId: record.userId, displayName: record.displayName } : null;
  },
  async grantsFor(userId) {
    return MOCK_MEMBERS.find((member) => member.userId === userId)?.grants ?? [];
  },
};

/**
 * Demo login is on in local dev, and on a Vercel *preview* deployment only when
 * ALLOW_PREVIEW_DEMO_LOGIN=1 is set for the Preview environment (which should
 * also have Vercel deployment protection). Never on VERCEL_ENV=production.
 */
export function isMockMode(): boolean {
  if ((process.env.APP_MODE ?? 'mock') !== 'mock') return false;
  if (process.env.NODE_ENV !== 'production') return true;
  return process.env.VERCEL_ENV === 'preview' && process.env.ALLOW_PREVIEW_DEMO_LOGIN === '1';
}

export function memberDirectory(): MemberDirectory {
  if (isMockMode()) return mockDirectory;
  throw new Error('No live member directory adapter is implemented yet.');
}

export const DEMO_ACCOUNTS = [
  { identifier: 'demo1@example.com', note: '아임웹에서 5기 결제 → 수강 가능' },
  { identifier: '010-0000-0002', note: '입금 대기만 있음 → 수강 불가' },
];
