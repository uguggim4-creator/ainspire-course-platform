/**
 * Font and size of one line of 교안·교재 text, set from EDIT on the real page
 * (user request 2026-11-05). Kept in the source, at the start of the line:
 * {{font=site;size=1.2}}글자. size is relative, so the reader's 글자 크기 still applies.
 */
export type TextStyle = { font?: TextFont; size?: number };
export type TextFont = keyof typeof TEXT_FONTS;

/** Font and size of text outside the 교안·교재 body, on one element of a page or of every page. */
export type UiStyle = { path: string; selector: string; font?: TextFont; size?: number };

export const TEXT_FONTS = {
  read: { label: '나눔고딕', css: 'var(--font-read)' },
  site: { label: 'Paperlogy', css: 'var(--font-site)' },
} as const;

const MARK = /^\{\{(?:font=(read|site))?;?(?:size=(\d+(?:\.\d+)?))?\}\}/;

export function parseStyle(line: string): { style: TextStyle; text: string } {
  const found = line.match(MARK);
  if (!found) return { style: {}, text: line };
  return { style: { font: found[1] as TextFont | undefined, size: found[2] ? Number(found[2]) : undefined }, text: line.slice(found[0].length) };
}

export function formatStyle({ font, size }: TextStyle) {
  const parts = [font && `font=${font}`, size && `size=${size}`].filter(Boolean);
  return parts.length ? `{{${parts.join(';')}}}` : '';
}

export const stripStyle = (line: string) => line.replace(MARK, '');

export const styleToCss = ({ font, size }: TextStyle) => ({
  ...(font ? { fontFamily: `${TEXT_FONTS[font].css}, sans-serif` } : {}),
  ...(size ? { fontSize: `${size}em` } : {}),
});
