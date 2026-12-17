'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';
import { FEEDBACK_PATH } from '@/lib/catalog';
import { addComment, commentsLastHour, createPost, getPost, hideRow, LIMITS, postsToday, vimeoThumb, type Ask } from '@/lib/feedback';
import { parseTime, parseVideo, watchUrl } from '@/lib/feedback-video';
import { getSession } from '@/lib/session';

export type FormState = { error?: string } | undefined;

/** 피드백 탭은 강의 자료를 볼 수 있는 5기 수강생과 운영자만 쓴다(CineGuide와 같은 기준). */
async function member() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!(await partStatuses(session.userId)).some((status) => status.read)) redirect('/my');
  return { ...session, staff: session.userId.startsWith('allow:') };
}

const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim();

export async function createFeedback(_: FormState, form: FormData): Promise<FormState> {
  const me = await member();
  const video = parseVideo(text(form, 'url'));
  if (!video) return { error: '유튜브나 Vimeo 링크만 올릴 수 있습니다.' };
  const title = text(form, 'title');
  if (!title) return { error: '제목을 적어 주세요.' };
  if (title.length > LIMITS.title) return { error: `제목은 ${LIMITS.title}자까지입니다.` };
  const note = text(form, 'note');
  if (note.length > LIMITS.note) return { error: `전체 질문은 ${LIMITS.note}자까지입니다.` };

  const times = form.getAll('ask_t').map(String);
  const questions = form.getAll('ask_q').map(String);
  const asks: Ask[] = [];
  for (let n = 0; n < times.length; n++) {
    const q = (questions[n] ?? '').trim();
    const raw = times[n].trim();
    if (!q && !raw) continue;
    const t = parseTime(raw);
    if (t === null) return { error: `시점 "${raw || '빈칸'}"을 0:12처럼 적어 주세요.` };
    if (!q) return { error: `${raw}에 볼 내용을 적어 주세요.` };
    if (q.length > LIMITS.question) return { error: `시점 질문은 ${LIMITS.question}자까지입니다.` };
    asks.push({ t, q });
  }
  if (asks.length > LIMITS.asks) return { error: `시점은 ${LIMITS.asks}개까지입니다.` };
  if (!asks.length && !note) return { error: '봐 줬으면 하는 시점이나 전체 질문을 하나 이상 적어 주세요.' };
  asks.sort((a, b) => a.t - b.t);

  if ((await postsToday(me.userId)) >= LIMITS.postsPerDay) return { error: `하루에 ${LIMITS.postsPerDay}개까지 올릴 수 있습니다.` };
  const thumb = video.provider === 'youtube' ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : await vimeoThumb(watchUrl(video));
  let id: number;
  try {
    id = await createPost({
      user_id: me.userId, author_name: me.displayName, provider: video.provider, video_id: video.id, video_hash: video.hash ?? null,
      thumb, title, note: note || null, asks,
    });
  } catch (error) {
    console.error(JSON.stringify({ scope: 'feedback', event: 'create_failed', error: String(error) }));
    return { error: '올리지 못했습니다. 잠시 뒤 다시 해 주세요.' };
  }
  revalidatePath(FEEDBACK_PATH);
  redirect(`${FEEDBACK_PATH}/${id}`);
}

export async function addFeedbackComment(_: FormState, form: FormData): Promise<FormState> {
  const me = await member();
  const postId = Number(form.get('post_id'));
  if (!(await getPost(postId))) return { error: '지워진 글입니다.' };
  const body = text(form, 'body');
  if (!body) return { error: '내용을 적어 주세요.' };
  if (body.length > LIMITS.body) return { error: `댓글은 ${LIMITS.body}자까지입니다.` };
  const rawTime = text(form, 'seconds');
  const seconds = rawTime ? parseTime(rawTime) : null;
  if (rawTime && seconds === null) return { error: '시점을 0:12처럼 적어 주세요.' };
  if ((await commentsLastHour(me.userId)) >= LIMITS.commentsPerHour) return { error: '댓글을 너무 많이 달았습니다. 잠시 뒤 다시 해 주세요.' };
  try {
    await addComment({ post_id: postId, user_id: me.userId, author_name: me.displayName, is_staff: me.staff, seconds, body });
  } catch (error) {
    console.error(JSON.stringify({ scope: 'feedback', event: 'comment_failed', error: String(error) }));
    return { error: '댓글을 달지 못했습니다. 잠시 뒤 다시 해 주세요.' };
  }
  revalidatePath(`${FEEDBACK_PATH}/${postId}`);
  revalidatePath(FEEDBACK_PATH);
  return undefined;
}

export async function removeFeedback(form: FormData): Promise<void> {
  const me = await member();
  const kind = form.get('kind') === 'post' ? 'posts' : 'comments';
  const id = Number(form.get('id'));
  const postId = Number(form.get('post_id'));
  await hideRow(kind, id, me.userId, me.staff);
  revalidatePath(FEEDBACK_PATH);
  if (kind === 'posts') redirect(FEEDBACK_PATH);
  revalidatePath(`${FEEDBACK_PATH}/${postId}`);
}
