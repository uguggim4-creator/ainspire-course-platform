import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { logout } from './login/actions';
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
  title: { default: 'AInspire 강의', template: '%s · AInspire' },
  description: 'AI 영상 연출과 기획을 배우는 AInspire 강의 사이트',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  return (
    <html lang="ko" className={paperlogy.variable}>
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="logo">AInspire<small>CLASS / 05</small></Link>
            <nav className="nav">
              <Link href="/courses">강의</Link>
              <Link href="/my">내 강의</Link>
              {session ? (
                <>
                  <span className="who">{session.displayName}</span>
                  <form action={logout}><button type="submit">로그아웃</button></form>
                </>
              ) : (
                <Link href="/login">로그인</Link>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">© AInspire · 결제와 영상 재생은 아직 연결되지 않은 개발 버전입니다.</div>
        </footer>
      </body>
    </html>
  );
}
