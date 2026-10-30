import { serveMemberFile } from '@/lib/storage-file';

/** Site-only textbook images (이미지_계획.md), uploaded by tools/textbook/sync-data.mjs to book/images. */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return serveMemberFile(request, 'book/images', (await params).path);
}
