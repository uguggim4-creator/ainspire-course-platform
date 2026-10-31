import type { Metadata } from 'next';
import Link from 'next/link';
import { BASIC_IDS, basicPath, course } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { guideSummary } from '@/lib/guide';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '영상 기본편', robots: { index: false } };

/** Public table of contents for 영상 기본편 (see app/basic/[lessonId]). */
export default function BasicIndexPage() {
  return (
    <div className={styles.dash} style={{ padding: '16px', maxWidth: 880, margin: '0 auto' }}>
      <section className={`${styles.card} ${styles.span2}`}>
        <h1 className={styles.title}>2강 영상 기본편</h1>
        <p className={styles.muted}>Premiere Pro로 15초 세로 쇼츠를 만들고, 좋은 편집·화면 디자인·AI 기능까지.</p>
      </section>
      {BASIC_IDS.map((id) => {
        const lesson = course.lessons.find((item) => item.id === id);
        const guide = getLessonContent(course.courseId, id)?.guide;
        if (!lesson || !guide) return null;
        return (
          <Link key={id} href={basicPath(id)} className={`${styles.card} ${styles.span2}`} style={{ display: 'block' }}>
            <strong>{lesson.title}</strong>
            <p className={styles.muted}>{guideSummary(guide)[0]?.replace(/^오늘 하는 것:\s*/, '')}</p>
          </Link>
        );
      })}
    </div>
  );
}
