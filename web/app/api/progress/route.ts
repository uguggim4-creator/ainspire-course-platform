import { NextResponse } from 'next/server';
import { partStatuses } from '@/lib/access';
import { videoLessonIds } from '@/lib/catalog';
import { saveProgress } from '@/lib/progress';
import { getSession } from '@/lib/session';

/**
 * Saves the playback position sent by the classroom player (fetch or
 * sendBeacon on page close). Only for a signed-in member and a lesson of a
 * part that is open for them.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { lessonId?: unknown; position?: unknown; duration?: unknown } | null;
  const lessonId = typeof body?.lessonId === 'string' ? body.lessonId : '';
  const position = Number(body?.position);
  const duration = Number(body?.duration);
  if (!lessonId || !Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0 || position < 0 || position > duration + 5) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const open = (await partStatuses(session.userId)).some((status) => status.open && videoLessonIds(status.part).includes(lessonId));
  if (!open) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  try {
    await saveProgress(session.userId, lessonId, Math.min(position, duration), duration);
  } catch (error) {
    console.error(JSON.stringify({ scope: 'progress', event: 'save_failed', error: String(error) }));
    return NextResponse.json({ error: 'temporary' }, { status: 503 });
  }
  return new NextResponse(null, { status: 204 });
}
