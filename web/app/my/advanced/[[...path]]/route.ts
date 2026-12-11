import { NextResponse } from 'next/server';
import { ADVANCED_PART_ID, LIBRARY_PATH, partBack, parts } from '@/lib/catalog';
import { serveMemberFile } from '@/lib/storage-file';

/** The pages carry one fixed "← 강의 자료" link to the whole list. */
const BACK = `href="${LIBRARY_PATH}">← 강의 자료`;

const NAME = parts.find((part) => part.id === ADVANCED_PART_ID)?.name ?? '';
/** The name written in the stored pages → the part's name now (사용자 지시 2026-12-11). */
const RENAMES: [string, string][] = [
  ['2강 기획 심화편', NAME],
  ['>1강 기획편', '>기획편'],
];

/** One step back instead (사용자 지시 2026-12-11): a chapter → the chapter cards. */
const CHAPTERS = partBack(ADVANCED_PART_ID);

/**
 * 3주차 영상제작 심화 이론: the finished HTML textbook (10장, pictures, clips) for members
 * with the part open. Files sit in the private bucket under advanced/, uploaded
 * by scripts/upload-advanced.mjs.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  // The chapter list is a page of the site, with the left menu (사용자 지시 2026-12-11).
  if (!path.length || path.join('/') === 'index.html') return NextResponse.redirect(new URL(CHAPTERS.href, request.url));
  const response = await serveMemberFile(request, 'advanced', path, { partId: ADVANCED_PART_ID });
  if (response.status !== 200 || !path[path.length - 1].endsWith('.html')) return response;
  // The stored file's etag no longer matches the text sent, so the page is asked for each time.
  const html = RENAMES.reduce((text, [from, to]) => text.replaceAll(from, to), await response.text()).replace(BACK, () => `href="${CHAPTERS.href}">${CHAPTERS.label}`);
  return new NextResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex' } });
}
