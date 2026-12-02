import 'server-only';
import { loadBook, loadChapter, type BookKey } from './book';

/**
 * Table of contents of the 5기 textbook, built directly from the manuscript in
 * content/book so chapter titles and counts stay in sync without bucket uploads.
 */
export type TextbookChapter = { number: number; title: string; part: string; intro: string; file: string };
export type Textbook = { title: string; subtitle: string; chapters: TextbookChapter[] };

export const TEXTBOOK_PATH = '/my/textbook';

export async function textbookContents(key: BookKey = 'plan'): Promise<Textbook | null> {
  const book = await loadBook(key);
  if (!book) return null;
  const partMap = new Map(book.parts.map((part) => [part.id, part.title]));
  const loaded = await Promise.all(book.chapters.map((_, index) => loadChapter(index + 1, key)));
  const chapters: TextbookChapter[] = loaded
    .filter((chapter): chapter is NonNullable<typeof chapter> => Boolean(chapter))
    .map((chapter) => ({
      number: chapter.number,
      title: chapter.title,
      part: (chapter.partId && partMap.get(chapter.partId)) ?? '',
      intro: chapter.intro,
      file: `chapter-${String(chapter.number).padStart(2, '0')}.json`,
    }));
  return { title: book.title, subtitle: book.subtitle, chapters };
}
