import localFont from 'next/font/local';

/** Body text of the reading pages: the same regular as the site font (user request 2026-11-04). */
export const readingFont = localFont({
  src: '../../app/fonts/AInspireGothic-Regular.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-read',
  fallback: ['Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
});
