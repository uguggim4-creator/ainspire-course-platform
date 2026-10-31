import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideView, guideToc } from '@/components/materials/Guide';
import { ReadingNav } from '@/components/materials/ReadingNav';
import { readingFont } from '@/components/materials/readingFont';
import { TextSize } from '@/components/materials/ReadingTools';
import { BASIC_IDS, basicPath, course, lessonLabel, lessonName } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import styles from '@/components/materials/materials.module.css';

/**
 * 영상 기본편, open to anyone without login (operator's decision 2026-10-31).
 * The member copy stays at /my/library/<id>; this one only reads the guides and
 * their files from /basic/files.
 */
type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = course.lessons.find((item) => item.id === lessonId);
  return { title: lesson ? `${lessonName(lesson)} · 영상 기본편` : '영상 기본편', robots: { index: false } };
}

export default async function BasicGuidePage({ params }: Props) {
  const { lessonId } = await params;
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const guide = getLessonContent(course.courseId, lessonId)?.guide;
  if (!lesson || !guide || !BASIC_IDS.includes(lessonId)) notFound();

  const at = BASIC_IDS.indexOf(lessonId);
  const step = (id: string | undefined) => id && course.lessons.find((item) => item.id === id);
  const prev = step(BASIC_IDS[at - 1]);
  const next = step(BASIC_IDS[at + 1]);

  return (
    <div className={`${styles.read} ${readingFont.variable}`} style={{ padding: '16px' }}>
      <nav className={styles.toc} aria-label="자료 목차">
        <ReadingNav tocLabel="자료 목차" back={{ href: '/basic', label: '← 영상 기본편' }} unit="단계" />
        {guideToc(guide).map((group) => (
          <div key={group.id} className={styles.tocGroup}>
            {group.steps.length ? <span className={styles.tocLabel}>{group.label}</span> : <a href={`#${group.id}`} data-step>{group.label}</a>}
            {group.steps.map((item) => <a key={item.id} href={`#${item.id}`} data-step>{item.text}</a>)}
          </div>
        ))}
      </nav>

      <article className={styles.article}>
        <div className={styles.tools}><TextSize /></div>
        <GuideView guide={guide} where={`2강 영상 기본편 · ${lessonLabel(lesson)}`} lessonId={lessonId} files="/basic/files" />
        <div className={styles.foot}>
          {prev ? <Link className={styles.pill} href={basicPath(prev.id)}>← {lessonLabel(prev)}</Link> : <span />}
          {next && <Link className={`${styles.pill} ${styles.primary}`} href={basicPath(next.id)}>{lessonLabel(next)} →</Link>}
        </div>
      </article>
    </div>
  );
}
