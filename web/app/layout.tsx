import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Preloaded from <head> and served from /_next/static with immutable caching.
// display: 'block' hides text for the brief load instead of flashing a
// fallback font, so pages open already in Paperlogy.
const paperlogy = localFont({
  src: [
    { path: './fonts/Paperlogy-4Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Paperlogy-7Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/Paperlogy-8ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  display: 'block',
  preload: true,
  variable: '--font-paperlogy',
  fallback: ['Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
});

export const metadata: Metadata = {
  title: { default: 'AInspire 5기 강의실', template: '%s · AInspire' },
  description: 'AInspire 5기 수강생 전용 강의실',
};

// Pages after login draw the 2안 app frame (app/my/layout.tsx); login and 404 show only the logo.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={paperlogy.variable}>
      <body>{children}</body>
    </html>
  );
}
