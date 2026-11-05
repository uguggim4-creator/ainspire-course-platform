/**
 * Look of one line of 교안·교재 text, set from EDIT on the real page (user request
 * 2026-11-05). Kept in the source, at the start of the line: {{font=site;size=1.2;line=1.5}}글자.
 * size there is relative, so the reader's 글자 크기 still applies. line is a ratio of the
 * text size; space (자간), top and bottom (margins, negative when the gap is smaller than
 * the neighbour's own margin) are px; color is #rrggbb.
 */
export type TextStyle = { font?: TextFont; size?: number; line?: number; space?: number; top?: number; bottom?: number; color?: string };
export type TextFont = keyof typeof TEXT_FONTS;

/**
 * The same for text outside the 교안·교재 body, on one element of a page or of every
 * page; size is px. box: the element is inline, which ignores margins and tight lines.
 */
export type UiStyle = TextStyle & { path: string; selector: string; box?: boolean };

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

const MARK = /^\{\{([a-z]+=[^;}]*(?:;[a-z]+=[^;}]*)*)\}\}/;
const NUMBERS = ['size', 'line', 'space', 'top', 'bottom'] as const;
const COLOR = /^#[0-9a-f]{6}$/i;

/** Quick picks beside the full colour palette in EDIT. */
export const TEXT_COLORS = [
  { label: '검정', value: '#1a1c22' }, { label: '회색', value: '#6a6e79' }, { label: '흰색', value: '#ffffff' }, { label: '보라', value: '#6b3ff2' },
  { label: '파랑', value: '#2563eb' }, { label: '초록', value: '#2f9e44' }, { label: '주황', value: '#f08c00' }, { label: '빨강', value: '#e03131' },
];

export function parseStyle(line: string): { style: TextStyle; text: string } {
  const found = line.match(MARK);
  if (!found) return { style: {}, text: line };
  const style: TextStyle = {};
  for (const part of found[1].split(';')) {
    const [name, value] = part.split('=');
    if (name === 'font') style.font = value as TextFont;
    else if (name === 'color' && COLOR.test(value)) style.color = value;
    else if ((NUMBERS as readonly string[]).includes(name) && value !== '' && !Number.isNaN(Number(value))) style[name as typeof NUMBERS[number]] = Number(value);
  }
  return { style, text: line.slice(found[0].length) };
}

export function formatStyle(style: TextStyle) {
  const parts = [style.font && `font=${style.font}`, ...NUMBERS.map((name) => (style[name] === undefined ? '' : `${name}=${style[name]}`)), style.color && `color=${style.color}`].filter(Boolean);
  return parts.length ? `{{${parts.join(';')}}}` : '';
}

export const stripStyle = (line: string) => line.replace(MARK, '');

export const isStyled = (style: TextStyle) => formatStyle(style) !== '';

/** Margins and a tighter line only work on a block, so the words get one when they use them. */
export const styleToCss = ({ font, size, line, space, top, bottom, color }: TextStyle) => ({
  ...(font && TEXT_FONTS[font] ? { fontFamily: `${TEXT_FONTS[font].css}, sans-serif` } : {}),
  ...(size ? { fontSize: `${size}em` } : {}),
  ...(color ? { color } : {}),
  ...(line !== undefined ? { lineHeight: line } : {}),
  ...(space !== undefined ? { letterSpacing: `${space}px` } : {}),
  ...(top !== undefined ? { marginTop: `${top}px` } : {}),
  ...(bottom !== undefined ? { marginBottom: `${bottom}px` } : {}),
  ...(line !== undefined || top !== undefined || bottom !== undefined ? { display: 'block' } : {}),
});

/** What a save from the page may store: known fonts, numbers within reason. */
export function cleanStyle(raw: Record<string, unknown>): TextStyle {
  const number = (value: unknown, min: number, max: number) => {
    const parsed = typeof value === 'number' ? value : NaN;
    return parsed >= min && parsed <= max ? parsed : undefined;
  };
  return {
    font: typeof raw.font === 'string' && Object.hasOwn(TEXT_FONTS, raw.font) ? raw.font as TextFont : undefined,
    size: number(raw.size, 8, 80), line: number(raw.line, 0.5, 5), space: number(raw.space, -10, 50), top: number(raw.top, -300, 300), bottom: number(raw.bottom, -300, 300),
    color: typeof raw.color === 'string' && COLOR.test(raw.color) ? raw.color : undefined,
  };
}
