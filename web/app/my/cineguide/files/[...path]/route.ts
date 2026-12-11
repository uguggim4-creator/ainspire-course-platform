import { serveMemberFile } from '@/lib/storage-file';

/** CineGuide의 HTML·사진·영상. 비공개 버킷 cineguide/에 있고 scripts/upload-advanced.mjs --prefix=cineguide로 올린다. */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return serveMemberFile(request, 'cineguide', (await params).path, { partId: 'any' });
}
