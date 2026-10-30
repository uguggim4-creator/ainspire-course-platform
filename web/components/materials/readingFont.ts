import localFont from 'next/font/local';

/**
 * Body text of the reading pages only (readability round 1, 2026-10-30):
 * Pretendard Regular (SIL OFL), KS X 1001 Hangul + Latin subset, ~200KB.
 * Headings and bold stay in the site font Paperlogy.
 */
export const readingFont = localFont({
  src: '../../app/fonts/Pretendard-Regular-subset.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-read',
  fallback: ['Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
});
