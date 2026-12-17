import 'server-only';
import { isMockMode } from './members';
import { rest, supabaseConfigured } from './supabase';
import type { VideoRef } from './feedback-video';

/**
 * 피드백 탭(사용자 지시 2026-12-17): 수강생이 유튜브·Vimeo 링크를 올리고, 봐 줬으면 하는 시점을 적고,
 * 수강생·강사가 시점별로 댓글을 단다. 영상 파일은 저장하지 않는다.
 * 운영: Supabase gen5_feedback_posts, gen5_feedback_comments (supabase/schema.sql).
 * 로컬(mock): 메모리에만 둔다. 서버를 다시 켜면 사라진다.
 */
export type Ask = { t: number; q: string };
export type Post = {
  id: number; user_id: string; author_name: string; provider: VideoRef['provider']; video_id: string; video_hash: string | null;
  thumb: string | null; title: string; note: string | null; asks: Ask[]; created_at: string; hidden: boolean;
};
export type Comment = {
  id: number; post_id: number; user_id: string; author_name: string; is_staff: boolean; seconds: number | null;
  body: string; created_at: string; hidden: boolean;
};
export type PostCard = Post & { comments: number; staffReplied: boolean };

export const LIMITS = { title: 60, note: 300, question: 200, asks: 10, body: 500, postsPerDay: 5, commentsPerHour: 30 };

type Memory = { posts: Post[]; comments: Comment[]; seq: number };
const memory = (): Memory => {
  const holder = globalThis as unknown as { __gen5Feedback?: Memory };
  holder.__gen5Feedback ??= { posts: [], comments: [], seq: 1 };
  return holder.__gen5Feedback;
};
const useMemory = () => isMockMode() || !supabaseConfigured();
const now = () => new Date().toISOString();

export async function listPosts(): Promise<PostCard[]> {
  if (useMemory()) {
    const { posts, comments } = memory();
    return posts.filter((post) => !post.hidden).sort((a, b) => b.id - a.id).map((post) => {
      const mine = comments.filter((comment) => comment.post_id === post.id && !comment.hidden);
      return { ...post, comments: mine.length, staffReplied: mine.some((comment) => comment.is_staff) };
    });
  }
  const posts = await rest<Post[]>('gen5_feedback_posts?select=*&hidden=eq.false&order=id.desc&limit=200');
  if (!posts.length) return [];
  const comments = await rest<Pick<Comment, 'post_id' | 'is_staff'>[]>(`gen5_feedback_comments?select=post_id,is_staff&hidden=eq.false&post_id=in.(${posts.map((post) => post.id).join(',')})`);
  return posts.map((post) => {
    const mine = comments.filter((comment) => comment.post_id === post.id);
    return { ...post, comments: mine.length, staffReplied: mine.some((comment) => comment.is_staff) };
  });
}

export async function getPost(id: number): Promise<{ post: Post; comments: Comment[] } | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  if (useMemory()) {
    const post = memory().posts.find((row) => row.id === id && !row.hidden);
    return post ? { post, comments: memory().comments.filter((row) => row.post_id === id && !row.hidden).sort((a, b) => a.id - b.id) } : null;
  }
  const [post] = await rest<Post[]>(`gen5_feedback_posts?select=*&id=eq.${id}&hidden=eq.false`);
  if (!post) return null;
  const comments = await rest<Comment[]>(`gen5_feedback_comments?select=*&post_id=eq.${id}&hidden=eq.false&order=id.asc`);
  return { post, comments };
}

async function countSince(table: 'posts' | 'comments', userId: string, sinceMs: number): Promise<number> {
  const since = new Date(Date.now() - sinceMs).toISOString();
  if (useMemory()) return (table === 'posts' ? memory().posts : memory().comments).filter((row) => row.user_id === userId && row.created_at >= since).length;
  const rows = await rest<{ id: number }[]>(`gen5_feedback_${table}?select=id&user_id=eq.${encodeURIComponent(userId)}&created_at=gte.${encodeURIComponent(since)}`);
  return rows.length;
}
export const postsToday = (userId: string) => countSince('posts', userId, 24 * 3600_000);
export const commentsLastHour = (userId: string) => countSince('comments', userId, 3600_000);

export async function createPost(row: Omit<Post, 'id' | 'created_at' | 'hidden'>): Promise<number> {
  if (useMemory()) {
    const store = memory();
    const id = store.seq++;
    store.posts.push({ ...row, id, created_at: now(), hidden: false });
    return id;
  }
  const [created] = await rest<Post[]>('gen5_feedback_posts', { method: 'POST', body: row, prefer: 'return=representation' });
  return created.id;
}

export async function addComment(row: Omit<Comment, 'id' | 'created_at' | 'hidden'>): Promise<void> {
  if (useMemory()) {
    const store = memory();
    store.comments.push({ ...row, id: store.seq++, created_at: now(), hidden: false });
    return;
  }
  await rest('gen5_feedback_comments', { method: 'POST', body: row });
}

/** 지우기: 본인 것이거나 운영자일 때만. 실제로는 숨긴다(hidden=true). */
export async function hideRow(table: 'posts' | 'comments', id: number, userId: string, staff: boolean): Promise<boolean> {
  if (!Number.isSafeInteger(id) || id <= 0) return false;
  if (useMemory()) {
    const row = (table === 'posts' ? memory().posts : memory().comments).find((item) => item.id === id);
    if (!row || (!staff && row.user_id !== userId)) return false;
    row.hidden = true;
    return true;
  }
  const owner = staff ? '' : `&user_id=eq.${encodeURIComponent(userId)}`;
  const rows = await rest<{ id: number }[]>(`gen5_feedback_${table}?id=eq.${id}${owner}`, { method: 'PATCH', body: { hidden: true }, prefer: 'return=representation' });
  return rows.length > 0;
}

/** Vimeo 썸네일은 링크만으로 알 수 없어 올릴 때 한 번 oEmbed로 받아 둔다. */
export async function vimeoThumb(url: string): Promise<string | null> {
  try {
    const response = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}&width=640`, { cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { thumbnail_url?: string };
    return data.thumbnail_url?.startsWith('https://i.vimeocdn.com/') ? data.thumbnail_url : null;
  } catch {
    return null;
  }
}
