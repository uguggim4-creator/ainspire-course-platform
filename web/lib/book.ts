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
  /** 도식: an SVG from figures.json shown large on the slide, before the text (2026-12-02, 기획편은 도식 중심). */
  figure?: { id: string; alt: string };
  example?: { title: string; text: string; source?: string };
  rows?: string[][];
  /** 'cards': 줄 대신 가로로 나란한 카드(영상 길이별 4칸 등, 2026-12-02). */
  rowsStyle?: 'cards';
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

/**
 * Two books since 2026-12-02: 1강 기획편 (content/book) and 연출편 (content/book-directing).
 * Every loader takes the book key; 'plan' is the default so older callers keep working.
 */
export type BookKey = 'plan' | 'direct';
export const BOOK_PATHS: Record<BookKey, string> = { plan: '/my/library/book', direct: '/my/library/directing' };
export const BOOK_PATH = BOOK_PATHS.plan;
export const BOOK_IMAGES_PATH = '/my/book-images';
export const bookChapterPath = (number: number, anchor?: string, key: BookKey = 'plan') => `${BOOK_PATHS[key]}/${number}${anchor ? `#${anchor}` : ''}`;

async function load<T>(key: BookKey, name: string): Promise<T | null> {
  try {
    // Two literal paths so the bundler includes both folders.
    return (key === 'direct' ? await import(`../content/book-directing/${name}`) : await import(`../content/book/${name}`)).default as T;
  } catch {
    return null;
  }
}

export const loadBook = cache((key: BookKey = 'plan') => load<Book>(key, 'course.json'));
export const loadMedia = cache(async (key: BookKey = 'plan') => (await load<{ items: Record<string, BookMedia> }>(key, 'media.json'))?.items ?? {});
export const loadChapter = cache((number: number, key: BookKey = 'plan') => load<BookChapter>(key, `chapter-${String(number).padStart(2, '0')}.json`));
export const loadFigures = cache(async (key: BookKey = 'plan') => (await load<Record<string, string>>(key, 'figures.json')) ?? {});
export const loadExtras = cache(async (key: BookKey = 'plan') => (await load<BookExtras>(key, 'site-extras.json')) ?? { hide: {}, add: [], results: {} });
