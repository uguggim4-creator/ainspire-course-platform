import { NextResponse } from 'next/server';
import { partStatuses } from '@/lib/access';
import { answer, MAX_QUESTION, type Turn } from '@/lib/chat/claude';
import { chatEnabled } from '@/lib/chat/enabled';
import { loadChatMaterial, loadHomeMaterial } from '@/lib/chat/material';
import { checkQuota, DAILY_LIMIT, recordUsage } from '@/lib/chat/usage';
import { getSession } from '@/lib/session';

/**
 * 교안 질문 AI 답변. 로그인한 회원이, 열린 강의의 자료에 대해서만 묻는다.
 * 기존 로그인(getSession)과 수강 권한(partStatuses)을 그대로 쓰고 바꾸지 않는다.
 * 질문 글은 저장하지 않는다(사용량 표에는 횟수·토큰·비용만).
 */
export async function POST(request: Request) {
  if (!chatEnabled()) return NextResponse.json({ error: 'off' }, { status: 404 });
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { material?: unknown; slide?: unknown; turns?: unknown } | null;
  const ref = typeof body?.material === 'string' ? body.material : '';
  const slide = typeof body?.slide === 'string' ? body.slide.slice(0, 120) : null;
  const turns = (Array.isArray(body?.turns) ? body.turns : [])
    .filter((turn): turn is Turn => Boolean(turn) && (turn.role === 'user' || turn.role === 'assistant') && typeof turn.text === 'string' && turn.text.trim().length > 0)
    .slice(-5) // 지금 질문 + 앞의 질문·답 2쌍
    .map((turn) => ({ role: turn.role, text: turn.text.slice(0, turn.role === 'user' ? MAX_QUESTION : 3000) }));
  while (turns.length && turns[0].role !== 'user') turns.shift();
  if (!ref || !turns.length || turns[turns.length - 1].role !== 'user') return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  // 'home' = 대시보드: 이 회원에게 열린 강의 자료만 묶는다. 그 밖에는 자료 하나(그 자료의 강의가 열려 있어야 함).
  const openParts = (await partStatuses(session.userId)).filter((status) => status.open).map((status) => status.part.id);
  const material = ref === 'home' ? await loadHomeMaterial(openParts) : await loadChatMaterial(ref);
  if (!material) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (ref === 'home' ? !material.sections.length : !openParts.includes(material.partId)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  try {
    const quota = await checkQuota(session.userId);
    if (!quota.ok) return NextResponse.json({ error: quota.reason, limit: DAILY_LIMIT }, { status: 429 });
    const result = await answer(material, turns, slide);
    if (!result.mock) {
      await recordUsage(session.userId, result.tokens).catch((error) =>
        console.error(JSON.stringify({ scope: 'chat', event: 'usage_save_failed', error: String(error).slice(0, 300) })),
      );
    }
    return NextResponse.json({ text: result.text, sources: result.sources, left: quota.left - 1 });
  } catch (error) {
    console.error(JSON.stringify({ scope: 'chat', event: 'answer_failed', error: String(error).slice(0, 300) }));
    return NextResponse.json({ error: 'temporary' }, { status: 503 });
  }
}
