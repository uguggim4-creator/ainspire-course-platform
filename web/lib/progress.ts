import 'server-only';
import { rest, supabaseConfigured } from './supabase';

/**
 * 이어서 보기: the last playback position per member and lesson
 * (supabase/schema.sql gen5_watch_progress). A lesson watched to 95% or more
 * starts again from the beginning.
 */
export type Progress = { lesson_id: string; position_seconds: number; duration_seconds: number; updated_at: string };

const FINISHED = 0.95;

export function resumeAt(progress: Progress | null): number | null {
  if (!progress || progress.position_seconds < 5) return null;
  return progress.position_seconds >= progress.duration_seconds * FINISHED ? null : progress.position_seconds;
}

async function select(query: string): Promise<Progress[]> {
  if (!supabaseConfigured()) return [];
  try {
    return await rest<Progress[]>(`gen5_watch_progress?select=lesson_id,position_seconds,duration_seconds,updated_at&${query}`);
  } catch (error) {
    console.error(JSON.stringify({ scope: 'progress', event: 'load_failed', error: String(error) }));
    return [];
  }
}

export async function lessonProgress(userId: string, lessonId: string): Promise<Progress | null> {
  const [row] = await select(`user_id=eq.${encodeURIComponent(userId)}&lesson_id=eq.${encodeURIComponent(lessonId)}`);
  return row ?? null;
}

/** Most recent lesson, among `lessonIds`, that has a position to resume from. */
export async function latestResumable(userId: string, lessonIds: string[]): Promise<Progress | null> {
  if (!lessonIds.length) return null;
  const rows = await select(`user_id=eq.${encodeURIComponent(userId)}&lesson_id=in.(${lessonIds.map(encodeURIComponent).join(',')})&order=updated_at.desc&limit=10`);
  return rows.find((row) => resumeAt(row) !== null) ?? null;
}

export async function saveProgress(userId: string, lessonId: string, position: number, duration: number): Promise<void> {
  await rest('gen5_watch_progress?on_conflict=user_id,lesson_id', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates',
    body: { user_id: userId, lesson_id: lessonId, position_seconds: position, duration_seconds: duration, updated_at: new Date().toISOString() },
  });
}
