import 'server-only';
import { rest, supabaseConfigured } from './supabase';

/**
 * Dashboard notices. Rows are added on the operator's request by the dev
 * session (supabase/schema.sql gen5_notices); there is no admin screen.
 */
export type Notice = { id: number; title: string; body: string | null; published_at: string };

export async function latestNotices(limit = 5): Promise<Notice[]> {
  if (!supabaseConfigured()) return [];
  try {
    return await rest<Notice[]>(`gen5_notices?select=id,title,body,published_at&hidden=eq.false&published_at=lte.${encodeURIComponent(new Date().toISOString())}&order=published_at.desc&limit=${limit}`);
  } catch (error) {
    console.error(JSON.stringify({ scope: 'notices', event: 'load_failed', error: String(error) }));
    return [];
  }
}
