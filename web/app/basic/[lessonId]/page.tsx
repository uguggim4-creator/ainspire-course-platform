import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideView } from '@/components/materials/Guide';
import { ReadingLayout } from '@/components/materials/ReadingLayout';
import { BASIC_IDS, basicPath, course, lessonLabel, lessonName } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { buildGuideOutline, buildLessonDocGroups } from '@/lib/reading-toc';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = course.lessons.find((item) => item.id === lessonId);
  return { title: lesson ? `${lessonName(lesson)} · 기본 영상 편집` : '기본 영상 편집', robots: { index: false } };
}

export default async function BasicGuidePage({ params }: Props) {
  const { lessonId } = await params;
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const guide = getLessonContent(course.courseId, lessonId)?.guide;
  if (!lesson || !guide || !BASIC_IDS.includes(lessonId)) notFound();

  const rounds = BASIC_IDS.map((id) => course.lessons.find((item) => item.id === id)!).filter(Boolean);
  const at = BASIC_IDS.indexOf(lessonId);
  const prev = rounds[at - 1];
  const next = rounds[at + 1];
  const label = lessonLabel(lesson).replace(/\.$/, '');
  const where = label ? `2강 기본 영상 편집 · ${label}` : '2강 기본 영상 편집';

  return (
    <ReadingLayout
      back={{ href: '/basic', label: '← 기본 영상 편집' }}
      partTitle="2강 기본 영상 편집"
      groups={buildLessonDocGroups(rounds, lessonId, basicPath, '교안')}
      outline={buildGuideOutline(guide)}
    >
      <GuideView guide={guide} where={where} lessonId={lessonId} files="/basic/files" />
      <div className={styles.foot}>
        {prev ? <Link className={styles.pill} href={basicPath(prev.id)}>← {lessonLabel(prev).replace(/\.$/, '')} {lessonName(prev)}</Link> : <span />}
        {next && <Link className={`${styles.pill} ${styles.primary}`} href={basicPath(next.id)}>{lessonLabel(next).replace(/\.$/, '')} {lessonName(next)} →</Link>}
      </div>
    </ReadingLayout>
  );
}
