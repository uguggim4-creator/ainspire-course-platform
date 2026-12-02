import type { Metadata } from 'next';
import { bookChapterMetadata, renderBookChapter } from '../../book/book-chapter';

/** 연출편 교재 (content/book-directing), same reading screen as 1강 기획편 (2026-12-02). */
type Props = { params: Promise<{ chapter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return bookChapterMetadata((await params).chapter, 'direct');
}

export default async function DirectingChapterPage({ params }: Props) {
  return renderBookChapter((await params).chapter, 'direct');
}
