import { isStyled, parseStyle, styleToCss } from '@/lib/text-style';

/** One line of 교안·교재 text in the font and size saved with it (lib/text-style.ts). */
export function Styled({ text }: { text: string }) {
  const { style, text: words } = parseStyle(text);
  return isStyled(style) ? <span data-styled style={styleToCss(style)}>{words}</span> : words;
}
