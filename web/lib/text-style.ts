/**
 * Font and size of one line of 교안·교재 text, set from EDIT on the real page
 * (user request 2026-11-05). Kept in the source, at the start of the line:
 * {{font=site;size=1.2}}글자. size is relative, so the reader's 글자 크기 still applies.
 */
export type TextStyle = { font?: TextFont; size?: number };
export type TextFont = keyof typeof TEXT_FONTS;

/** Font and size of text outside the 교안·교재 body, on one element of a page or of every page. */
export type UiStyle = { path: string; selector: string; font?: TextFont; size?: number };

const font = (label: string, variable: string) => ({ label, variable, css: `var(${variable})` });

export const TEXT_FONTS = {
  read: font('나눔고딕', '--font-read'),
  site: font('Paperlogy', '--font-site'),
  'noto-sans': font('Noto Sans', '--font-noto-sans'),
  plex: font('IBM Plex Sans', '--font-plex'),
  'gowun-dodum': font('고운돋움', '--font-gowun-dodum'),
  'noto-serif': font('Noto Serif', '--font-noto-serif'),
  'nanum-myeongjo': font('나눔명조', '--font-nanum-myeongjo'),
  'gowun-batang': font('고운바탕', '--font-gowun-batang'),
  'black-han': font('검은고딕', '--font-black-han'),
  'do-hyeon': font('도현', '--font-do-hyeon'),
  jua: font('주아', '--font-jua'),
  'nanum-pen': font('나눔손글씨 펜', '--font-nanum-pen'),
};

const MARK = /^\{\{(?:font=([a-z-]+))?;?(?:size=(\d+(?:\.\d+)?))?\}\}/;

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
  ...(font && TEXT_FONTS[font] ? { fontFamily: `${TEXT_FONTS[font].css}, sans-serif` } : {}),
  ...(size ? { fontSize: `${size}em` } : {}),
});
