import localFont from 'next/font/local';

/**
 * Text of the reading pages only: Nanum Gothic at 97% height, titles and bold too
 * (scripts/build-site-font.py, user request 2026-11-04). The rest of the site stays in Paperlogy.
 */
export const readingFont = localFont({
  src: [
    { path: '../../app/fonts/AInspireGothic-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../app/fonts/AInspireGothic-Bold.woff2', weight: '700', style: 'normal' },
    { path: '../../app/fonts/AInspireGothic-ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
  // Available on every page for EDIT, downloaded only where the text uses it.
  preload: false,
  variable: '--font-read',
  fallback: ['Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
});
