import { NextResponse, type NextRequest } from 'next/server';
import { completeConnection } from '@/lib/imweb';

function page(message: string, status: number) {
  return new NextResponse(`<!doctype html><meta charset="utf-8"><title>아임웹 연동</title><p style="font-family:sans-serif;padding:40px">${message}</p>`, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** Redirect URI registered in the Imweb developer center. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const expected = request.cookies.get('imweb_oauth_state')?.value;
  if (params.get('errorCode')) return page('아임웹에서 연동을 거절했습니다. 개발자센터 설정을 확인해 주세요.', 400);
  const code = params.get('code');
  if (!code || !expected || params.get('state') !== expected) return page('연동 요청이 만료되었습니다. 아임웹에서 다시 시도해 주세요.', 400);

  try {
    await completeConnection(code);
  } catch (error) {
    console.error(JSON.stringify({ scope: 'imweb', event: 'connect_failed', error: String(error) }));
    return page('연동을 마치지 못했습니다. 잠시 후 다시 시도해 주세요.', 502);
  }
  const response = page('아임웹 연동이 완료되었습니다. 이 창을 닫아도 됩니다.', 200);
  response.cookies.delete({ name: 'imweb_oauth_state', path: '/api/imweb' });
  return response;
}
