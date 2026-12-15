import 'server-only';
import { rest } from './supabase';

/**
 * Imweb OpenAPI (https://openapi.imweb.me) for our own site, per the official
 * OAuth 2.0 guide: authorize → code → token, refresh with refreshToken, and the
 * site must be marked "연동완료" before any other API works.
 *
 * Tokens live only in the 5기 Supabase project (table gen5_imweb_tokens), keyed by
 * IMWEB_SITE_CODE. Nothing token-like is logged.
 */

const API = 'https://openapi.imweb.me';
export const IMWEB_SCOPES = 'member-info:read site-info:write order:read';

type TokenRow = { access_token: string; refresh_token: string; unit_code: string | null };
type Tokens = { accessToken: string; refreshToken: string };

function env(name: 'IMWEB_CLIENT_ID' | 'IMWEB_CLIENT_SECRET' | 'IMWEB_SITE_CODE' | 'IMWEB_REDIRECT_URI'): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
}

function pickTokens(payload: unknown): Tokens | null {
  const body = payload as { data?: Record<string, unknown> } & Record<string, unknown>;
  const source = (body?.data ?? body) as Record<string, unknown>;
  const accessToken = source?.accessToken;
  const refreshToken = source?.refreshToken;
  return typeof accessToken === 'string' && typeof refreshToken === 'string' ? { accessToken, refreshToken } : null;
}

/** POST /oauth2/token. Sent as a form first (OAuth convention), then JSON if rejected. */
async function tokenRequest(params: Record<string, string>): Promise<Tokens> {
  for (const asJson of [false, true]) {
    const response = await fetch(`${API}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': asJson ? 'application/json' : 'application/x-www-form-urlencoded' },
      body: asJson ? JSON.stringify(params) : new URLSearchParams(params).toString(),
      cache: 'no-store',
    });
    const tokens = response.ok ? pickTokens(await response.json().catch(() => null)) : null;
    if (tokens) return tokens;
    if (asJson) throw new Error(`imweb_token_failed_${response.status}`);
  }
  throw new Error('imweb_token_failed');
}

export function authorizeUrl(siteCode: string, state: string): string {
  const url = new URL(`${API}/oauth2/authorize`);
  url.search = new URLSearchParams({
    responseType: 'code', clientId: env('IMWEB_CLIENT_ID'), redirectUri: env('IMWEB_REDIRECT_URI'),
    scope: IMWEB_SCOPES, state, siteCode,
  }).toString();
  return url.toString();
}

async function rawGet(path: string, accessToken: string): Promise<Response> {
  return fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${accessToken}` }, cache: 'no-store' });
}

/**
 * Finish the owner's connection: exchange the code, confirm the tokens belong to
 * IMWEB_SITE_CODE (so nobody can plug in a different site), mark the
 * integration complete, and store tokens + unit code.
 */
export async function completeConnection(code: string): Promise<void> {
  const tokens = await tokenRequest({
    grantType: 'authorization_code', clientId: env('IMWEB_CLIENT_ID'), clientSecret: env('IMWEB_CLIENT_SECRET'),
    redirectUri: env('IMWEB_REDIRECT_URI'), code,
  });
  const done = await fetch(`${API}/site-info/integration-complete`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${tokens.accessToken}`, 'Content-Type': 'application/json' },
    body: '{}',
    cache: 'no-store',
  });
  if (!done.ok) throw new Error(`imweb_integration_complete_${done.status}`);

  const site = await rawGet('/site-info', tokens.accessToken);
  const info = (await site.json().catch(() => null)) as { data?: { siteCode?: string; unitList?: { unitCode: string }[] } } | null;
  if (info?.data?.siteCode !== env('IMWEB_SITE_CODE')) throw new Error('imweb_site_mismatch');
  const unitCode = process.env.IMWEB_UNIT_CODE?.trim() || info.data.unitList?.[0]?.unitCode || null;

  await rest('gen5_imweb_tokens?on_conflict=site_code', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates',
    body: { site_code: env('IMWEB_SITE_CODE'), access_token: tokens.accessToken, refresh_token: tokens.refreshToken, unit_code: unitCode, updated_at: new Date().toISOString() },
  });
}

async function loadTokens(): Promise<TokenRow> {
  const rows = await rest<TokenRow[]>(`gen5_imweb_tokens?site_code=eq.${encodeURIComponent(env('IMWEB_SITE_CODE'))}&select=access_token,refresh_token,unit_code`);
  if (!rows[0]) throw new Error('imweb_not_connected');
  return rows[0];
}

/** Refresh once; if another instance already rotated the token, use theirs. */
async function refresh(current: TokenRow): Promise<TokenRow> {
  const tokens = await tokenRequest({
    grantType: 'refresh_token', clientId: env('IMWEB_CLIENT_ID'), clientSecret: env('IMWEB_CLIENT_SECRET'), refreshToken: current.refresh_token,
  });
  const updated = await rest<TokenRow[]>(
    `gen5_imweb_tokens?site_code=eq.${encodeURIComponent(env('IMWEB_SITE_CODE'))}&refresh_token=eq.${encodeURIComponent(current.refresh_token)}`,
    { method: 'PATCH', prefer: 'return=representation', body: { access_token: tokens.accessToken, refresh_token: tokens.refreshToken, updated_at: new Date().toISOString() } },
  );
  return updated[0] ?? loadTokens();
}

async function apiGet<T>(path: string, query: Record<string, string>): Promise<T> {
  let tokens = await loadTokens();
  const unitCode = tokens.unit_code ?? '';
  const url = `${path}?${new URLSearchParams({ ...query, ...(unitCode ? { unitCode } : {}) }).toString()}`;
  let response = await rawGet(url, tokens.access_token);
  if (response.status === 401) {
    tokens = await refresh(tokens);
    response = await rawGet(url, tokens.access_token);
  }
  if (!response.ok) throw new Error(`imweb_${response.status}`); // 429/5xx: caller treats as temporary
  return (await response.json()) as T;
}

export type ImwebMember = { memberCode: string; name?: string; email?: string; callnum?: string; group?: string[] };
type MemberList = { data?: { list?: ImwebMember[] } };

/** Members with this phone. Tries "01012345678" and "010-1234-5678" since older members may be stored either way. */
export async function findMembersByPhone(phone: string): Promise<ImwebMember[]> {
  const hyphen = phone.length === 11 ? `${phone.slice(0, 3)}-${phone.slice(3, 7)}-${phone.slice(7)}` : `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
  const found = new Map<string, ImwebMember>();
  for (const callnum of [phone, hyphen]) {
    const result = await apiGet<MemberList>('/member-info/members', { page: '1', limit: '20', callnum });
    for (const member of result.data?.list ?? []) found.set(member.memberCode, member);
  }
  return [...found.values()];
}

/**
 * Members whose login id (uid) is this email. Imweb sign-up uses the email as the id;
 * the API has no email filter, so memberUid is used and the answer is checked again here.
 */
export async function findMembersByEmail(email: string): Promise<ImwebMember[]> {
  const result = await apiGet<{ data?: { list?: (ImwebMember & { uid?: string })[] } }>('/member-info/members', { page: '1', limit: '20', memberUid: email });
  const same = (value?: string) => value?.trim().toLowerCase() === email;
  return (result.data?.list ?? []).filter((member) => same(member.uid) || same(member.email));
}

/** The member, with the codes of the member groups they belong to, or null. */
export async function getMember(memberCode: string): Promise<ImwebMember | null> {
  const result = await apiGet<MemberList>('/member-info/members', { page: '1', limit: '1', memberCode });
  return (result.data?.list ?? []).find((member) => member.memberCode === memberCode) ?? null;
}

type Order = {
  orderNo: number;
  sections?: { sectionItems?: { productInfo?: { groupPassCode?: string } }[] }[];
  payments?: { paymentStatus?: string; isCancel?: string; paymentCompleteTime?: string }[];
};
type OrderList = { data?: { totalPage?: number; list?: Order[] } };

/**
 * Earliest completed payment of an order whose product's 이용권 adds the buyer
 * to one of `groupCodes`, or null (e.g. the operator added the member by hand).
 */
export async function firstPaidGroupPass(memberCode: string, groupCodes: string[]): Promise<{ orderNo: string; paidAt: string } | null> {
  let best: { orderNo: string; paidAt: string } | null = null;
  for (let page = 1; page <= 5; page += 1) {
    const result = await apiGet<OrderList>('/orders', { page: String(page), limit: '100', memberCode });
    for (const order of result.data?.list ?? []) {
      const grantsGroup = order.sections?.some((section) => section.sectionItems?.some((item) => groupCodes.includes(item.productInfo?.groupPassCode ?? '')));
      if (!grantsGroup) continue;
      for (const payment of order.payments ?? []) {
        if (payment.paymentStatus !== 'PAYMENT_COMPLETE' || payment.isCancel === 'Y' || !payment.paymentCompleteTime) continue;
        if (!best || payment.paymentCompleteTime < best.paidAt) best = { orderNo: String(order.orderNo), paidAt: payment.paymentCompleteTime };
      }
    }
    if (page >= (result.data?.totalPage ?? 1)) break;
  }
  return best;
}

/** What the 안내 메일 job needs from one order. Personal fields stay in memory only. */
export type PaidOrder = {
  orderNo: number;
  wtime: string;
  ordererEmail?: string;
  totalRefundedPrice?: number;
  totalRefundPendingPrice?: number;
  isCancelReq?: string;
  sections?: { sectionItems?: { productInfo?: { groupPassCode?: string } }[] }[];
  payments?: { paymentStatus?: string; isCancel?: string; paymentCompleteTime?: string }[];
};

/** Newest orders first, page by page, until an order older than `since` or `maxPages`. */
export async function recentOrders(since: string, maxPages = 3): Promise<PaidOrder[]> {
  const out: PaidOrder[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await apiGet<{ data?: { totalPage?: number; list?: PaidOrder[] } }>('/orders', { page: String(page), limit: '100' });
    const list = result.data?.list ?? [];
    out.push(...list);
    if (page >= (result.data?.totalPage ?? 1) || !list.length || list[list.length - 1].wtime < since) break;
  }
  return out;
}
