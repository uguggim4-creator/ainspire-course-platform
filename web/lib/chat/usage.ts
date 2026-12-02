import 'server-only';
import { rest, supabaseConfigured } from '@/lib/supabase';

/**
 * 챗봇 사용량과 상한 (supabase/schema.sql gen5_ai_usage). 질문 글은 저장하지 않는다.
 * - 사람마다 하루 횟수: CHAT_DAILY_LIMIT (기본 20)
 * - 한 달 전체 금액(달러): CHAT_MONTHLY_USD (기본 150). 넘으면 AI 답만 멈추고 FAQ는 그대로 쓴다.
 * 날짜는 한국 시간 기준.
 */
export const DAILY_LIMIT = Math.max(1, Number(process.env.CHAT_DAILY_LIMIT) || 20);
export const MONTHLY_USD = Math.max(1, Number(process.env.CHAT_MONTHLY_USD) || 150);

// Claude Sonnet 5.5 요금(1M 토큰당 달러): 입력 2, 출력 10, 캐시 읽기 0.10, 캐시 쓰기(5분) 2.5
const PRICE = { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 };

export type Tokens = { input: number; output: number; cacheRead: number; cacheWrite: number };

export function costUsd(tokens: Tokens): number {
  return (tokens.input * PRICE.input + tokens.output * PRICE.output + tokens.cacheRead * PRICE.cacheRead + tokens.cacheWrite * PRICE.cacheWrite) / 1_000_000;
}

function kstDay(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
}

// Supabase가 없거나 표가 아직 없는 로컬 개발용(서버를 다시 켜면 사라짐).
// 운영에서는 쓰지 않는다: 표를 못 읽으면 AI 답을 막는다(비용 상한을 못 지키므로).
const memory = new Map<string, { questions: number; cost: number }>();
const useDb = () => supabaseConfigured() && !localFallback;
let localFallback = false;
function dbFailed(error: unknown): void {
  if (process.env.NODE_ENV === 'production') throw error;
  if (!localFallback) console.warn(JSON.stringify({ scope: 'chat', event: 'usage_table_missing_local_memory', error: String(error) }));
  localFallback = true;
}

type Row = { questions: number; cost_usd: number | string };

export type Quota = { ok: true; left: number } | { ok: false; reason: 'daily' | 'monthly' };

export async function checkQuota(userId: string): Promise<Quota> {
  const day = kstDay();
  const monthStart = `${day.slice(0, 7)}-01`;
  let today = 0;
  let month = 0;
  if (useDb()) {
    try {
      const [mine, all] = await Promise.all([
        rest<Row[]>(`gen5_ai_usage?select=questions,cost_usd&user_id=eq.${encodeURIComponent(userId)}&day=eq.${day}`),
        rest<Row[]>(`gen5_ai_usage?select=questions,cost_usd&day=gte.${monthStart}`),
      ]);
      today = mine[0]?.questions ?? 0;
      month = all.reduce((sum, row) => sum + Number(row.cost_usd), 0);
    } catch (error) {
      dbFailed(error);
    }
  }
  if (!useDb()) {
    today = 0;
    month = 0;
    today = memory.get(`${userId}:${day}`)?.questions ?? 0;
    for (const [key, value] of memory) if (key.split(':')[1] >= monthStart) month += value.cost;
  }
  if (month >= MONTHLY_USD) return { ok: false, reason: 'monthly' };
  if (today >= DAILY_LIMIT) return { ok: false, reason: 'daily' };
  return { ok: true, left: DAILY_LIMIT - today };
}

export async function recordUsage(userId: string, tokens: Tokens): Promise<void> {
  const day = kstDay();
  const cost = costUsd(tokens);
  if (useDb()) {
    try {
      await rest('rpc/gen5_ai_usage_add', {
        method: 'POST',
        body: { p_user_id: userId, p_day: day, p_input: tokens.input, p_output: tokens.output, p_cache_read: tokens.cacheRead, p_cache_write: tokens.cacheWrite, p_cost: cost },
      });
      return;
    } catch (error) {
      dbFailed(error);
    }
  }
  const key = `${userId}:${day}`;
  const row = memory.get(key) ?? { questions: 0, cost: 0 };
  memory.set(key, { questions: row.questions + 1, cost: row.cost + cost });
}
