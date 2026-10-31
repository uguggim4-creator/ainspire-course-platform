import { NextResponse } from 'next/server';
import { serveMemberFile } from '@/lib/storage-file';

/**
 * 영상 기본편 captures and clips (storage book/images/basic), open to anyone:
 * the operator made 영상 기본편 public on 2026-10-31. Nothing outside basic/.
 */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path;
  if (path[0] !== 'basic' || path.length !== 2) return new NextResponse('Not found', { status: 404 });
  return serveMemberFile(request, 'book/images', path, { members: false });
}
