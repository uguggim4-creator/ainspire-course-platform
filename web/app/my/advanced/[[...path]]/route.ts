import { NextResponse } from 'next/server';
import { ADVANCED_PART_ID, ADVANCED_PATH, LIBRARY_PATH, parts, weekLabel, weekOfPart, weekPath } from '@/lib/catalog';
import { serveMemberFile } from '@/lib/storage-file';

/** The pages carry one fixed "← 강의 자료" link to the whole list. */
const BACK = `href="${LIBRARY_PATH}">← 강의 자료`;

/** One step back instead (사용자 지시 2026-12-11): a chapter → the chapter list, the list → its week. */
function backLink(file: string) {
  if (file !== 'index.html') return `href="${ADVANCED_PATH}/index.html">← ${parts.find((part) => part.id === ADVANCED_PART_ID)?.name}`;
  const week = weekOfPart(ADVANCED_PART_ID);
  return week ? `href="${weekPath(week)}">← ${weekLabel(week)} ${week.title}` : BACK;
}

/**
 * 2강 기획 심화편: the finished HTML textbook (10장, pictures, clips) for members
 * with the part open. Files sit in the private bucket under advanced/, uploaded
 * by scripts/upload-advanced.mjs.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  // Relative links inside the pages need a file URL, not the bare folder.
  if (!path.length) return NextResponse.redirect(new URL(`${ADVANCED_PATH}/index.html`, request.url));
  const response = await serveMemberFile(request, 'advanced', path, { partId: ADVANCED_PART_ID });
  if (response.status !== 200 || !path[path.length - 1].endsWith('.html')) return response;
  // The stored file's etag no longer matches the text sent, so the page is asked for each time.
  const html = (await response.text()).replace(BACK, () => backLink(path.join('/')));
  return new NextResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-cache', 'x-robots-tag': 'noindex' } });
}
