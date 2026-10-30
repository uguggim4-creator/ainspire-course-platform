import { NextResponse } from 'next/server';
import { serveMemberFile } from '@/lib/storage-file';

/**
 * The 5기 textbook (built HTML + assets) for members with 기획편 open.
 * Files are uploaded with tools/textbook/sync.mjs.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  // Relative links inside the textbook need a file URL, not the bare folder.
  if (!path.length) return NextResponse.redirect(new URL('/my/textbook/index.html', request.url));
  return serveMemberFile(request, 'textbook', path);
}
