import 'server-only';
import { NextResponse } from 'next/server';
import { partStatuses } from '@/lib/access';
import { course } from '@/lib/catalog';
import { getSession } from '@/lib/session';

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

export async function serveMemberFile(request: Request, prefix: string, path: string[], { members = true, partId = course.courseId }: { members?: boolean; /** 'any': 편 하나라도 열려 있으면 볼 수 있다. */ partId?: string } = {}): Promise<NextResponse> {
  const type = TYPES[path[path.length - 1]?.split('.').pop()?.toLowerCase() ?? ''];
  if (!type || path.some((part) => part === '..' || part.startsWith('.') || part.includes('\\'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  // members: false is only for files the operator made public (영상 기본편, app/basic).
  if (members) {
    const session = await getSession();
    if (!session) return NextResponse.redirect(new URL('/login', request.url));
    const open = (await partStatuses(session.userId)).some((status) => status.read && (partId === 'any' || status.part.id === partId));
    if (!open) return new NextResponse('수강생만 볼 수 있습니다.', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return new NextResponse('Storage is not configured.', { status: 503 });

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
