import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionEdit } from '@/components/edit/SectionEdit';
import { GuideBlocks } from '@/components/materials/Guide';
import { readingFont } from '@/components/materials/readingFont';
import { editEnabled, hashOf, readFeedback, readGuide } from '@/lib/edit';
import { parseGuide, splitSections } from '@/lib/guide';
import styles from '@/components/edit/edit.module.css';
import read from '@/components/materials/materials.module.css';

export const metadata: Metadata = { title: '교안 편집', robots: { index: false } };
export const dynamic = 'force-dynamic';

const FILES = '/basic/files';

/** One guide in the local editor, section by section (lib/edit.ts). */
export default async function EditGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = editEnabled() ? readGuide(id) : null;
  if (!guide) notFound();

  const sections = splitSections(guide.markdown);
  const feedback = readFeedback(id);
  const ids = new Set(sections.map((section) => section.id));
  const lost = feedback.filter((item) => !ids.has(item.anchor));

  return (
    <main className={`${styles.page} ${readingFont.variable}`}>
      <div className={styles.top}>
        <Link href="/edit">← 교안 편집</Link>
        <code className={styles.anchor}>{guide.file}</code>
      </div>

      <SectionEdit lessonId={id} base={guide.base} text={guide.markdown} feedback={[]} label="전체" />

      {lost.length > 0 && (
        <div className={styles.block} data-open>
          <div className={styles.bar}><span className={styles.label}>위치 사라짐</span></div>
          <ul>{lost.map((item) => <li key={item.id}>{item.quote} — {item.text}</li>)}</ul>
        </div>
      )}

      {sections.map((section) => {
        const parsed = parseGuide(section.text);
        return (
          <SectionEdit key={section.id} lessonId={id} section={section.id} base={hashOf(section.text)}
            text={section.text.replace(/\n+$/, '')} feedback={feedback.filter((item) => item.anchor === section.id)}>
            <div className={read.section}>
              {parsed.title && <h1 className={read.title}>{parsed.title}</h1>}
              <GuideBlocks blocks={parsed.blocks} lessonId={id} files={FILES} />
            </div>
          </SectionEdit>
        );
      })}
    </main>
  );
}
