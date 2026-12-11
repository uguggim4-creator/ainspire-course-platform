import 'server-only';
import { cache } from 'react';

/**
 * The 5기 textbook manuscript, in the repo at content/book (2026-11-04: every edit
 * is a git commit and reaches students with a deploy, not on upload). It is only
 * read on the server. Chapters are rendered in the site's own reading layout;
 * images and clips are served from the built textbook through /my/textbook.
 */
export type BookPhoto = { src: string; alt: string; caption?: string; credit?: string; /** object-position */ focus?: string; poster?: string };
/**
 * One piece of a slide. A string points at the section's own text so nothing is written twice:
 * L lead · P0.. paragraphs · F 도식 · E 예시 · R 표(카드) · Q 표(번호 붙은 질문) · K 강조 · X0.. site-extras 그림 · M0.. media.
 * The objects hold words that are only on the slide.
 */
export type BookBlock =
  | string
  | { cmp: { label: string; quote: string; text?: string; example?: string; kind?: 'no' | 'yes' }[] }
  | { cards: string[][] }
  /** 차례가 있는 단계: 번호, 이름, 설명. title은 무엇의 단계인지 알려야 할 때만. */
  | { steps: { title?: string; items: string[][]; /** 칸이 많거나 위에서 아래로 쌓는 것이면 한 줄에 하나씩. */ list?: boolean } }
  /** 상자들 위에 붙는 작은 제목(무엇의 예인지). */
  | { label: string }
  /** 위 상자들이 모여 나오는 결과: 이름, 설명. */
  | { result: string[] }
  /** 두 칸 짝 표: 줄마다 누구, 왼쪽, 오른쪽. */
  | { pairs: { heads: string[]; rows: string[][] } }
  /** 길이가 다른 구간 띠. w는 길이 비율, marks의 at은 그 구간 안의 자리(%). */
  | { bar: { title: string; text: string; w: number; marks?: { at: number; text: string }[] }[] }
  | { example: { title: string; text: string } }
  | { tip: { title: string; text: string } };
export type BookSlide = { title?: string; blocks: BookBlock[]; photos?: BookPhoto[] };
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
  /** 3주차 양식(2026-12-11): how the section is cut into slides. Without it the old automatic packing is used (연출편). */
  slides?: BookSlide[];
  /** The photo on the section's opening slide. false: no opening slide, the section is one slide. */
  cover?: BookPhoto | false;
};
export type BookTerm = { id: string; term: string; definition: string; example?: string; caution?: string };
export type BookChapter = {
  id: string; number: number; title: string; intro: string; outcome?: string; partId?: string;
  /** 장 첫 슬라이드의 배경 사진. */
  cover?: BookPhoto;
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

/** Words that are only in `slides`, for the chatbot. */
export const slideWords = (section: BookSection) => (section.slides ?? []).flatMap((slide) => slide.blocks.flatMap((block) => {
  if (typeof block === 'string') return [];
  if ('cmp' in block) return block.cmp.map((item) => [item.label, item.quote, item.text, item.example && `예: ${item.example}`].filter(Boolean).join(' — '));
  if ('cards' in block) return block.cards.map((row) => row.join(' — '));
  if ('label' in block) return [block.label];
  if ('result' in block) return [block.result.join(' — ')];
  if ('pairs' in block) return block.pairs.rows.map(([who, ...cells]) => `${who}: ${cells.map((cell, at) => `${block.pairs.heads[at]} — ${cell}`).join(' / ')}`);
  if ('bar' in block) return block.bar.map((part) => [`${part.title} — ${part.text}`, ...(part.marks ?? []).map((mark) => mark.text)].join(' / '));
  if ('steps' in block) return [block.steps.title ?? '', ...block.steps.items.map((row, at) => `${at + 1}. ${row.join(' — ')}`)].filter(Boolean);
  if ('example' in block) return [`${block.example.title}: ${block.example.text}`];
  return [`${block.tip.title} ${block.tip.text}`];
}));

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
