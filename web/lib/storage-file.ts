import 'server-only';
import { NextResponse } from 'next/server';
import { partStatuses } from '@/lib/access';
import { course } from '@/lib/catalog';
import { getSession } from '@/lib/session';
import { signMedia } from '@/lib/signed-media';

/**
 * Streams one file from the private Supabase Storage bucket to members with
 * 기획편 open (the textbook and its site images). The bucket is never public.
 */
const BUCKET = 'gen5-materials';
// Storage serves HTML as text/plain for safety, so the type comes from the extension here.
const PASS_HEADERS = ['content-range', 'accept-ranges', 'etag', 'last-modified'];
const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif',
  mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf', ttf: 'font/ttf', woff: 'font/woff', woff2: 'font/woff2',
};

// 권한 확인 결과를 잠시 기억한다. 교안 한 장을 넘길 때마다 DB를 6번 묻던 것이 그림이 늦게 뜬 원인이었다(2026-12-17).
// 환불·그룹 제외는 길어도 이 시간 뒤에 막힌다.
const ACCESS_MS = 5 * 60 * 1000;
const accessSeen = new Map<string, { open: boolean; at: number }>();

async function canRead(userId: string, partId: string): Promise<boolean> {
  const key = `${userId}|${partId}`;
  const hit = accessSeen.get(key);
  if (hit && Date.now() - hit.at < ACCESS_MS) return hit.open;
  const open = (await partStatuses(userId)).some((status) => status.read && (partId === 'any' || status.part.id === partId));
  if (accessSeen.size > 5000) accessSeen.clear();
  accessSeen.set(key, { open, at: Date.now() });
  return open;
}

const MEDIA = /\.(png|jpe?g|webp|gif|svg|mp4|webm)$/i;

export async function serveMemberFile(request: Request, prefix: string, path: string[], { members = true, partId = course.courseId, redirect = false }: { members?: boolean; /** 'any': 편 하나라도 열려 있으면 볼 수 있다. */ partId?: string; /** 그림·영상은 서버를 거치지 않고 서명 주소(Storage CDN)로 보낸다. */ redirect?: boolean } = {}): Promise<NextResponse> {
  const type = TYPES[path[path.length - 1]?.split('.').pop()?.toLowerCase() ?? ''];
  if (!type || path.some((part) => part === '..' || part.startsWith('.') || part.includes('\\'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  // members: false is only for files the operator made public (영상 기본편, app/basic).
  if (members) {
    const session = await getSession();
    if (!session) return NextResponse.redirect(new URL('/login', request.url));
    if (!(await canRead(session.userId, partId))) return new NextResponse('수강생만 볼 수 있습니다.', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return new NextResponse('Storage is not configured.', { status: 503 });

  // 그림·영상: 서명 주소로 넘긴다. 서명에 실패하면 아래처럼 서버가 직접 전달한다.
  if (redirect && MEDIA.test(path[path.length - 1] ?? '')) {
    const objectPath = `${prefix}/${path.join('/')}`;
    const url = (await signMedia([objectPath]))[objectPath];
    if (url) return new NextResponse(null, { status: 302, headers: { location: url, 'cache-control': 'private, max-age=3600', 'x-robots-tag': 'noindex' } });
  }

  const range = request.headers.get('range');
  const upstream = await fetch(`${base}/storage/v1/object/${BUCKET}/${prefix}/${path.map(encodeURIComponent).join('/')}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, ...(range ? { Range: range } : {}) },
    cache: 'no-store',
  });
  if (!upstream.ok || !upstream.body) return new NextResponse('Not found', { status: upstream.status === 416 ? 416 : 404 });

  // A day in the browser: going back to a 교안 shows its pictures at once and skips the access check.
  // A file replaced under the same name reaches someone who already saw it within a day.
  const headers = new Headers({ 'content-type': type, 'cache-control': 'private, max-age=86400', 'x-robots-tag': 'noindex' });
  for (const name of PASS_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new NextResponse(upstream.body, { status: upstream.status, headers });
}
