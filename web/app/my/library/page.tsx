import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';
import { CLASSROOM_PATH, course } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '강의 자료' };

/** 강의 자료 tab (자료실 B): every material of the open parts, linking to its lesson. */
export default async function LibraryPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my/library');
  const statuses = await partStatuses(session.userId);
  const rows = statuses.filter((status) => status.open).flatMap(({ part }) => part.lessonIds.flatMap((lessonId) => {
    const lesson = course.lessons.find((item) => item.id === lessonId);
    return (getLessonContent(course.courseId, lessonId)?.materials ?? []).map((material) => ({ part, lesson, material }));
  }));

  return (
    <div className={styles.dash}>
      <section className={`${styles.card} ${styles.span2}`}>
        <h1 className={styles.title}>강의 자료</h1>
        <p className={styles.muted}>필요할 때 꺼내 쓰는 자료예요.</p>
      </section>
      <section className={`${styles.card} ${styles.span2}`} aria-label="자료 목록">
        {rows.length ? (
          <ul className={styles.notices}>
            {rows.map(({ part, lesson, material }) => (
              <li key={`${lesson?.id}/${material.id}`}>
                <span className={styles.date}>{part.name} · {lesson?.title.replace(/\..*$/, '')}</span>
                <Link href={`${CLASSROOM_PATH}?lesson=${lesson?.id}&tab=materials`}>
                  {material.title}<span className={styles.body}>{material.kind} · {material.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className={styles.muted}>아직 올라온 자료가 없어요.</p>}
      </section>
    </div>
  );
}
