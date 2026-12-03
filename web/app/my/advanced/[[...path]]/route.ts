import { NextResponse } from 'next/server';
import { ADVANCED_PART_ID, ADVANCED_PATH } from '@/lib/catalog';
import { serveMemberFile } from '@/lib/storage-file';

/**
 * 2강 기획 심화편: the finished HTML textbook (10장, pictures, clips) for members
 * with the part open. Files sit in the private bucket under advanced/, uploaded
 * by scripts/upload-advanced.mjs.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  // Relative links inside the pages need a file URL, not the bare folder.
  if (!path.length) return NextResponse.redirect(new URL(`${ADVANCED_PATH}/index.html`, request.url));
  return serveMemberFile(request, 'advanced', path, { partId: ADVANCED_PART_ID });
}
