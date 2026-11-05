import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bookChapterPath, loadBook, loadChapter } from '@/lib/book';
import { materialPath } from '@/lib/catalog';
import { editEnabled, readFeedback, readGuide } from '@/lib/edit';
import { guideFiles } from '@/lib/guide-files';
import { stripStyle } from '@/lib/text-style';
import styles from '@/components/edit/edit.module.css';

export const metadata: Metadata = { title: 'EDIT', robots: { index: false } };
export const dynamic = 'force-dynamic';

const PARTS = [{ prefix: 'b', name: '2강 기본 영상 편집' }, { prefix: 'a', name: '3강 AI 영상 편집' }];

/**
 * The way into EDIT on this PC (user request 2026-11-05). Opening this address
 * turns EDIT on for the tab (components/edit/ScreenNotes.tsx); every link goes
 * to the real page. Other local tabs show the site without it.
 */
export default async function EditIndexPage() {
  if (!editEnabled()) notFound();
  const book = await loadBook();
  const numbers = Array.from({ length: book?.chapters.length ?? 0 }, (_, at) => at + 1);
  const chapters = await Promise.all(numbers.map(async (number) => ({ number, title: stripStyle((await loadChapter(number))?.title ?? '') })));
  const guides = guideFiles(process.cwd()).map(({ id }) => ({
    id,
    title: stripStyle(readGuide(id)?.markdown.match(/^# (.+)$/m)?.[1] ?? id),
    open: readFeedback(id).filter((item) => !item.done).length,
  }));
  return (
    <main className={styles.page}>
      <div className={styles.top}><strong>EDIT</strong></div>
      <section className={styles.block}>
        <h2 className={styles.label}>1강 기획편</h2>
        <ul className={styles.list}>
          {chapters.map((chapter) => (
            <li key={chapter.number}><Link href={bookChapterPath(chapter.number)}>{chapter.number}장 {chapter.title}</Link></li>
          ))}
        </ul>
      </section>
      {PARTS.map((part) => (
        <section key={part.prefix} className={styles.block}>
          <h2 className={styles.label}>{part.name}</h2>
          <ul className={styles.list}>
            {guides.filter((guide) => guide.id.startsWith(part.prefix)).map((guide) => (
              <li key={guide.id} className={styles.row}>
                <Link href={materialPath(guide.id)}>{guide.title}</Link>
                <Link href={`/edit/${guide.id}`}>원문{guide.open > 0 && ` · 피드백 ${guide.open}`}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
