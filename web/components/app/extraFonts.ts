import localFont from 'next/font/local';

/**
 * Fonts to pick in EDIT (lib/text-style.ts), built by scripts/build-extra-fonts.py
 * (SIL OFL, app/fonts/OFL-extra.txt). One file per weight keeps the CSS small, and a
 * browser downloads a font only where text uses it (user request 2026-11-05).
 */
const notoSans = localFont({ preload: false, display: 'swap', variable: '--font-noto-sans', src: [{ path: '../../app/fonts/NotoSans-400.woff2', weight: '400' }, { path: '../../app/fonts/NotoSans-700.woff2', weight: '700' }] });
const plex = localFont({ preload: false, display: 'swap', variable: '--font-plex', src: [{ path: '../../app/fonts/Plex-400.woff2', weight: '400' }, { path: '../../app/fonts/Plex-700.woff2', weight: '700' }] });
const gowunDodum = localFont({ preload: false, display: 'swap', variable: '--font-gowun-dodum', src: '../../app/fonts/GowunDodum-400.woff2' });
const notoSerif = localFont({ preload: false, display: 'swap', variable: '--font-noto-serif', src: [{ path: '../../app/fonts/NotoSerif-400.woff2', weight: '400' }, { path: '../../app/fonts/NotoSerif-700.woff2', weight: '700' }] });
const nanumMyeongjo = localFont({ preload: false, display: 'swap', variable: '--font-nanum-myeongjo', src: [{ path: '../../app/fonts/NanumMyeongjo-400.woff2', weight: '400' }, { path: '../../app/fonts/NanumMyeongjo-700.woff2', weight: '700' }] });
const gowunBatang = localFont({ preload: false, display: 'swap', variable: '--font-gowun-batang', src: [{ path: '../../app/fonts/GowunBatang-400.woff2', weight: '400' }, { path: '../../app/fonts/GowunBatang-700.woff2', weight: '700' }] });
const blackHan = localFont({ preload: false, display: 'swap', variable: '--font-black-han', src: '../../app/fonts/BlackHan-400.woff2' });
const doHyeon = localFont({ preload: false, display: 'swap', variable: '--font-do-hyeon', src: '../../app/fonts/DoHyeon-400.woff2' });
const jua = localFont({ preload: false, display: 'swap', variable: '--font-jua', src: '../../app/fonts/Jua-400.woff2' });
const nanumPen = localFont({ preload: false, display: 'swap', variable: '--font-nanum-pen', src: '../../app/fonts/NanumPen-400.woff2' });

export const extraFontVariables = [notoSans, plex, gowunDodum, notoSerif, nanumMyeongjo, gowunBatang, blackHan, doHyeon, jua, nanumPen]
  .map((font) => font.variable).join(' ');
