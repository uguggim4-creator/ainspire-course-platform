import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';
import { CLASSROOM_PATH, course } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { TEXTBOOK_PATH, textbookContents } from '@/lib/textbook';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '강의 자료' };

/** 강의 자료 tab: the 5기 textbook (opens in its own design) and any per-lesson materials. */
export default async function LibraryPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my/library');
  const statuses = await partStatuses(session.userId);
  const planningOpen = statuses.some((status) => status.open && status.part.id === course.courseId);
  const book = planningOpen ? await textbookContents() : null;
  const rows = statuses.filter((status) => status.open).flatMap(({ part }) => part.lessonIds.flatMap((lessonId) => {
    const lesson = course.lessons.find((item) => item.id === lessonId);
    return (getLessonContent(course.courseId, lessonId)?.materials ?? []).map((material) => ({ part, lesson, material }));
  }));
  const parts = book ? [...new Set(book.chapters.map((chapter) => chapter.part))] : [];

  return (
    <div className={styles.dash}>
      <section className={`${styles.card} ${styles.span2}`}>
        <h1 className={styles.title}>강의 자료</h1>
        <p className={styles.muted}>필요할 때 꺼내 쓰는 자료예요.</p>
      </section>

      {book ? (
        <section className={`${styles.card} ${styles.span2} ${styles.resume}`} aria-labelledby="book-title">
          <div className={styles.resumeBody}>
            <span className={styles.eyebrow}>교재 · {book.chapters.length}장</span>
            <h2 id="book-title" className={styles.resumeTitle}>{book.title}</h2>
            {book.subtitle && <p className={styles.muted}>{book.subtitle}</p>}
          </div>
          <a className={`${styles.pill} ${styles.primary}`} href={`${TEXTBOOK_PATH}/index.html`} target="_blank" rel="noopener">처음부터 읽기 ↗<span className={styles.sr}> (새 창)</span></a>
        </section>
      ) : planningOpen && (
        <section className={`${styles.card} ${styles.span2}`}><p className={styles.muted}>교재를 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p></section>
      )}

      {book && parts.map((part) => (
        <section key={part || 'all'} className={`${styles.card} ${styles.span2}`} aria-label={part || '교재 목차'}>
          {part && <h2>{part}</h2>}
          <ul className={styles.notices}>
            {book.chapters.filter((chapter) => chapter.part === part).map((chapter) => (
              <li key={chapter.number}>
                <span className={styles.date}>{String(chapter.number).padStart(2, '0')}장</span>
                <a href={`${TEXTBOOK_PATH}/${chapter.file}`} target="_blank" rel="noopener">
                  {chapter.title}<span className={styles.sr}> (새 창)</span>
                  {chapter.intro && <span className={styles.body}>{chapter.intro}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {rows.length > 0 && (
        <section className={`${styles.card} ${styles.span2}`} aria-labelledby="lesson-materials">
          <h2 id="lesson-materials">강별 자료</h2>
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
        </section>
      )}

      {!planningOpen && <section className={`${styles.card} ${styles.span2}`}><p className={styles.muted}>열린 편이 없어 볼 수 있는 자료가 없어요.</p></section>}
    </div>
  );
}
