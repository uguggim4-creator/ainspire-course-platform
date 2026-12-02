import 'server-only';
import { cache } from 'react';

/**
 * The 5기 textbook manuscript, in the repo at content/book (2026-11-04: every edit
 * is a git commit and reaches students with a deploy, not on upload). It is only
 * read on the server. Chapters are rendered in the site's own reading layout;
 * images and clips are served from the built textbook through /my/textbook.
 */
export type BookSection = {
  id: string; title: string; lead: string; paragraphs: string[]; key?: string;
  /** Which half of the chapter the section belongs to: general planning theory or its AI counterpart (2026-11-18). */
  layer?: 'theory' | 'ai';
  /** 주석: the sources the section leans on, shown small at its end (2026-12-02). */
  notes?: string[];
  example?: { title: string; text: string; source?: string };
  rows?: string[][];
  details?: { title: string; paragraphs: string[] };
  terms?: string[];
  media?: { id: string; placement?: string }[];
};
export type BookTerm = { id: string; term: string; definition: string; example?: string; caution?: string };
export type BookChapter = {
  id: string; number: number; title: string; intro: string; outcome?: string; partId?: string;
  sections: BookSection[];
  glossary?: BookTerm[];
  exercise?: { title: string; intro: string; fields: { id?: string; label: string; help?: string; example?: string }[]; checklist: ({ id?: string; text: string } | string)[] };
  bridge?: string; sources?: string[]; sourceNote?: string;
};
export type BookMedia = { id: string; src: string; title: string; caption?: string; source?: string; alt?: string; kind?: string; videoSrc?: string };
export type Book = { title: string; subtitle: string; parts: { id: string; title: string }[]; chapters: { id: string; file: string }[] };

export type BookExtra = {
  chapter: number; section: string; title?: string; look?: string; why: string; ai?: boolean;
  images?: { src: string; alt: string; label?: string; poster?: string }[]; diagram?: string;
};
export type BookExtras = { hide: Record<string, string>; add: BookExtra[]; results: Record<string, string> };

export const BOOK_PATH = '/my/library/book';
export const BOOK_IMAGES_PATH = '/my/book-images';
export const bookChapterPath = (number: number, anchor?: string) => `${BOOK_PATH}/${number}${anchor ? `#${anchor}` : ''}`;

async function load<T>(name: string): Promise<T | null> {
  try {
    return (await import(`../content/book/${name}`)).default as T;
  } catch {
    return null;
  }
}

export const loadBook = cache(() => load<Book>('course.json'));
export const loadMedia = cache(async () => (await load<{ items: Record<string, BookMedia> }>('media.json'))?.items ?? {});
export const loadChapter = cache((number: number) => load<BookChapter>(`chapter-${String(number).padStart(2, '0')}.json`));
export const loadExtras = cache(async () => (await load<BookExtras>('site-extras.json')) ?? { hide: {}, add: [], results: {} });
