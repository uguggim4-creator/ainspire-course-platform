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
  if (!process.env.IMWEB_SITE_CODE || siteCode !== process.env.IMWEB_SITE_CODE) {
    return new NextResponse('연동할 수 없는 사이트입니다.', { status: 400 });
  }
  const state = randomBytes(18).toString('base64url');
  const response = NextResponse.redirect(authorizeUrl(siteCode, state));
  response.cookies.set('imweb_oauth_state', state, { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/imweb', maxAge: 600 });
  return response;
}
