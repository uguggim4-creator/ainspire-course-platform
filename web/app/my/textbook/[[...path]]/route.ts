import { NextResponse } from 'next/server';
import { partStatuses } from '@/lib/access';
import { course } from '@/lib/catalog';
import { getSession } from '@/lib/session';

/**
 * The 5기 textbook (built HTML + assets) from the private Supabase Storage
 * bucket, only for members with 기획편 open. Files are uploaded with
 * tools/textbook/sync.mjs; the bucket itself is never public.
 */
const BUCKET = 'gen5-materials';
const PREFIX = 'textbook';
// Storage serves HTML as text/plain for safety, so the type comes from the extension here.
const PASS_HEADERS = ['content-range', 'accept-ranges', 'etag', 'last-modified'];
const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', gif: 'image/gif',
  mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf', ttf: 'font/ttf', woff: 'font/woff', woff2: 'font/woff2',
};

export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  // Relative links inside the textbook need a file URL, not the bare folder.
  if (!path.length) return NextResponse.redirect(new URL('/my/textbook/index.html', request.url));
  const type = TYPES[path[path.length - 1].split('.').pop()?.toLowerCase() ?? ''];
  if (!type || path.some((part) => part === '..' || part.startsWith('.') || part.includes('\\'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(new URL(request.url).pathname)}`, request.url));
  const open = (await partStatuses(session.userId)).some((status) => status.open && status.part.id === course.courseId);
  if (!open) return new NextResponse('5기 기획편 수강생만 볼 수 있어요.', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });

  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return new NextResponse('Storage is not configured.', { status: 503 });

  const range = request.headers.get('range');
  const upstream = await fetch(`${base}/storage/v1/object/${BUCKET}/${PREFIX}/${path.map(encodeURIComponent).join('/')}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, ...(range ? { Range: range } : {}) },
    cache: 'no-store',
  });
  if (!upstream.ok || !upstream.body) return new NextResponse('Not found', { status: upstream.status === 416 ? 416 : 404 });

  const headers = new Headers({ 'content-type': type, 'cache-control': 'private, max-age=300', 'x-robots-tag': 'noindex' });
  for (const name of PASS_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new NextResponse(upstream.body, { status: upstream.status, headers });
}
