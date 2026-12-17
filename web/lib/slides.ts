/**
 * Cuts reading material into 16:9 slides (4기 교안 모양, 2026-12-02). Each piece
 * carries a rough height in text lines; pieces go onto one slide until the budget
 * is used, and a piece marked `fresh` (a ### step, a large picture) opens a new
 * slide when the current one is already half full. The Deck zooms down any slide
 * that still overflows, so the weights only need to be roughly right.
 */
export type Piece<T> = { weight: number; node: T; fresh?: boolean; alone?: boolean };

export const SLIDE_LINES = 15;

/** `tail`: a last page this light (in lines) joins the page before it instead of standing almost empty. */
export function packSlides<T>(pieces: Piece<T>[], budget = SLIDE_LINES, tail = 0): T[][] {
  const pages: T[][] = [];
  let page: T[] = [];
  let used = 0;
  let sealed = false; // the last finished page holds an `alone` piece: nothing joins it
  for (const piece of pieces) {
    // A short lead-in (a line or two) stays with the big piece after it; the Deck zooms the slide to fit.
    const full = used + piece.weight > budget && used > budget / 4;
    const fresh = piece.alone || (piece.fresh && used > budget / 2);
    if (page.length && (full || fresh)) {
      pages.push(page);
      sealed = false;
      page = [];
      used = 0;
    }
    page.push(piece.node);
    used += piece.weight;
    if (piece.alone) { pages.push(page); page = []; used = 0; sealed = true; }
  }
  if (page.length && pages.length && used <= tail && !sealed) pages[pages.length - 1].push(...page);
  else if (page.length) pages.push(page);
  return pages;
}

/** Lines a run of text takes at the slide's measure (about 62 Korean characters a line). */
export const lines = (text: string | undefined, measure = 62) =>
  text ? Math.max(1, Math.ceil(text.replace(/\{\{[^}]*\}\}/g, '').length / measure)) : 0;
