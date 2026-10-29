import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { authorizeUrl } from '@/lib/imweb';

/**
 * "서비스 URL" registered in the Imweb developer center. After the site owner
 * agrees to the test integration, Imweb sends them here with ?siteCode=…; we
 * forward to the OAuth consent page. Only our own site code is accepted.
 */
export async function GET(request: NextRequest) {
  const siteCode = request.nextUrl.searchParams.get('siteCode') ?? '';
  if (!process.env.IMWEB_SITE_CODE) {
    // First test integration: Imweb tells us the site code here. Show it so the
    // owner can set IMWEB_SITE_CODE; nothing is connected until that is done.
    const safe = /^[A-Za-z0-9]+$/.test(siteCode) ? siteCode : '(없음)';
    return new NextResponse(`사이트 코드: ${safe}\nIMWEB_SITE_CODE에 이 값을 넣은 뒤 테스트 연동을 다시 해 주세요.`, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  if (siteCode !== process.env.IMWEB_SITE_CODE) {
    return new NextResponse('연동할 수 없는 사이트입니다.', { status: 400 });
  }
  const state = randomBytes(18).toString('base64url');
  const response = NextResponse.redirect(authorizeUrl(siteCode, state));
  response.cookies.set('imweb_oauth_state', state, { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/imweb', maxAge: 600 });
  return response;
}
