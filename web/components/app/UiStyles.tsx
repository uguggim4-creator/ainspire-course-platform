'use client';

import { usePathname } from 'next/navigation';
import rules from '@/content/ui-styles.json';
import { TEXT_FONTS, type UiStyle } from '@/lib/text-style';

export const UI_STYLES = rules as unknown as UiStyle[];

/**
 * The look set from EDIT on text outside the 교안·교재 body (menus, cards,
 * labels). Rendered with the page, so it shows from the first paint.
 */
export function UiStyles() {
  const path = usePathname();
  const css = UI_STYLES.filter((rule) => rule.path === '*' || rule.path === path).map(({ selector, font, size, line, space, top, bottom, box, color }) => {
    const parts = [
      font && TEXT_FONTS[font] && `font-family:${TEXT_FONTS[font].css},sans-serif!important`,
      size && `font-size:${Number(size)}px!important`,
      color && /^#[0-9a-f]{6}$/i.test(color) && `color:${color}!important`,
      line !== undefined && `line-height:${Number(line)}!important`,
      space !== undefined && `letter-spacing:${Number(space)}px!important`,
      top !== undefined && `margin-top:${Number(top)}px!important`,
      bottom !== undefined && `margin-bottom:${Number(bottom)}px!important`,
      box && 'display:inline-block!important',
    ];
    return `${selector}{${parts.filter(Boolean).join(';')}}`;
  }).join('');
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null;
}
