import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LibraryIndex } from '@/components/library/LibraryIndex';
import { libraryPartPath, parts } from '@/lib/catalog';

export const metadata: Metadata = { title: '강의 자료' };

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  // Old filter address /my/library?part=<id> → /my/library/<slug>.
  const { part: id } = await searchParams;
  const slug = parts.find((part) => part.id === id)?.slug;
  if (slug) redirect(libraryPartPath(slug));
  return <LibraryIndex />;
}
