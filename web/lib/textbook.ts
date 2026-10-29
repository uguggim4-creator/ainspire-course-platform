import 'server-only';

/**
 * Table of contents of the 5기 textbook, uploaded with the book by
 * tools/textbook/sync.mjs to the private bucket (textbook/contents.json).
 */
export type TextbookChapter = { number: number; title: string; part: string; intro: string; file: string };
export type Textbook = { title: string; subtitle: string; chapters: TextbookChapter[] };

export const TEXTBOOK_PATH = '/my/textbook';

export async function textbookContents(): Promise<Textbook | null> {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return null;
  try {
    const response = await fetch(`${base}/storage/v1/object/gen5-materials/textbook/contents.json`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 300 },
    });
    return response.ok ? ((await response.json()) as Textbook) : null;
  } catch (error) {
    console.error(JSON.stringify({ scope: 'textbook', event: 'contents_failed', error: String(error) }));
    return null;
  }
}
