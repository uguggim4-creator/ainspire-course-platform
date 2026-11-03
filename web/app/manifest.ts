import type { MetadataRoute } from 'next';

/**
 * Lets students add the site to the home screen as an app (user request 2026-11-03):
 * Android Chrome / Samsung Internet "앱 설치", iPhone Safari·Chrome "홈 화면에 추가",
 * desktop Chrome·Edge install. Opens on the 홈 without the browser bar.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/my',
    name: 'AInspire 5기 강의실',
    short_name: 'AInspire',
    description: 'AInspire 5기 수강생 전용 강의실',
    start_url: '/my',
    scope: '/',
    display: 'standalone',
    lang: 'ko',
    background_color: '#ffffff', // splash behind the white logo icon
    theme_color: '#0c0913',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
