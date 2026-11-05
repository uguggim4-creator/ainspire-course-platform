import localFont from 'next/font/local';

/**
 * Nanum Gothic at 97% height (scripts/build-site-font.py), a font to pick in EDIT. The
 * reading pages went back to Paperlogy by default (user request 2026-11-05).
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
