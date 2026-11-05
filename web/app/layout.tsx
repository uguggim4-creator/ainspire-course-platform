import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { extraFontVariables } from '@/components/app/extraFonts';
import { RegisterSw } from '@/components/app/RegisterSw';
import { UiStyles } from '@/components/app/UiStyles';
import { ScreenNotes } from '@/components/edit/ScreenNotes';
import { readingFont } from '@/components/materials/readingFont';
import { editEnabled } from '@/lib/edit-enabled';
import { SIZE_SCRIPT } from '@/lib/read-size';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

// Preloaded from <head> and served from /_next/static with immutable caching.
// display: 'block' hides text for the brief load instead of flashing a
// fallback font, so pages open already in Paperlogy.
const siteFont = localFont({
  src: [
    { path: './fonts/Paperlogy-4Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/Paperlogy-7Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/Paperlogy-8ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  display: 'block',
  preload: true,
  variable: '--font-site',
  fallback: ['Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
});

export const metadata: Metadata = {
  title: { default: 'AInspire 5기 강의실', template: '%s · AInspire' },
  description: 'AInspire 5기 수강생 전용 강의실',
  // iPhone "홈 화면에 추가": app name and full-screen start (icon: app/apple-icon.png).
  appleWebApp: { capable: true, title: 'AInspire', statusBarStyle: 'default' },
};

// Pages after login draw the 2안 app frame (app/my/layout.tsx); login and 404 show only the logo.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${siteFont.variable} ${readingFont.variable} ${extraFontVariables}`} suppressHydrationWarning>
      {/* Reading text size and the light/dark theme, applied before paint. */}
      <head><script dangerouslySetInnerHTML={{ __html: SIZE_SCRIPT + THEME_SCRIPT }} /></head>
      <body>{children}<RegisterSw /><UiStyles />{editEnabled() && <ScreenNotes />}</body>
    </html>
  );
}
