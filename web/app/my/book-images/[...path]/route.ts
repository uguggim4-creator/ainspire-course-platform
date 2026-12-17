import { serveMemberFile } from '@/lib/storage-file';

/** Site-only textbook images (이미지_계획.md), uploaded by tools/textbook/sync-data.mjs to book/images. */
export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path;
  // basic/: 2·3·4강 교안과 1주차 교안 그림. 기획편이 아직 안 열렸어도 열린(자료) 편이 있으면 본다.
  return serveMemberFile(request, 'book/images', path, { ...(path[0] === 'basic' ? { partId: 'any' } : {}), redirect: true });
}
