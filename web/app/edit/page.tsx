import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { editEnabled, readFeedback, readGuide } from '@/lib/edit';
import { guideFiles } from '@/lib/guide-files';
import styles from '@/components/edit/edit.module.css';

export const metadata: Metadata = { title: '교안 편집', robots: { index: false } };
export const dynamic = 'force-dynamic';

const PARTS = [{ prefix: 'b', name: '2강 기본 영상 편집' }, { prefix: 'a', name: '3강 AI 영상 편집' }];

/** Local guide editor: every 2강·3강 guide (lib/edit.ts). */
export default function EditIndexPage() {
  if (!editEnabled()) notFound();
  const guides = guideFiles(process.cwd()).map(({ id }) => ({
    id,
    title: readGuide(id)?.markdown.match(/^# (.+)$/m)?.[1] ?? id,
    open: readFeedback(id).filter((item) => !item.done).length,
  }));
  return (
    <main className={styles.page}>
      <div className={styles.top}><strong>교안 편집</strong><span className={styles.grow} /><Link href="/my">강의실 →</Link></div>
      {PARTS.map((part) => (
        <section key={part.prefix} className={styles.block}>
          <h2 className={styles.label}>{part.name}</h2>
          <ul className={styles.list}>
            {guides.filter((guide) => guide.id.startsWith(part.prefix)).map((guide) => (
              <li key={guide.id}>
                <Link href={`/edit/${guide.id}`}>
                  <code className={styles.anchor}>{guide.id}</code>{guide.title}
                  {guide.open > 0 && <span className={styles.count}>피드백 {guide.open}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
