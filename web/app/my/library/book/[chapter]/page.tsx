import type { Metadata } from 'next';
import { bookChapterMetadata, renderBookChapter } from '../book-chapter';

type Props = { params: Promise<{ chapter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return bookChapterMetadata((await params).chapter, 'plan');
}

export default async function BookChapterPage({ params }: Props) {
  return renderBookChapter((await params).chapter, 'plan');
}
