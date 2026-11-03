import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LibraryView, type LibraryPart } from '@/components/library/LibraryView';
import { partStatuses } from '@/lib/access';
import { course, materialPath, SITE_LINKS } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { bookChapterPath } from '@/lib/book';
import { textbookContents } from '@/lib/textbook';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '강의 자료' };

/**
 * 강의 자료 tab: one card per part that has something to read (기획편 교재,
 * 영상 기본편 교안). The card opens the first page; chapters and 회 are in the
 * reading page's left table of contents. Locked parts get no link.
 */
export default async function LibraryPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my/library');
  const [statuses, book] = await Promise.all([partStatuses(session.userId), textbookContents()]);

  const parts: LibraryPart[] = statuses.flatMap(({ part, open }): LibraryPart[] => {
    const lessons = part.lessonIds.map((id) => ({ id, lesson: course.lessons.find((item) => item.id === id), content: getLessonContent(course.courseId, id) }));
    const guides = lessons.filter((item) => item.content?.guide);
    const materials = lessons.filter((item) => item.content?.materials.length);
    const hasBook = part.id === course.courseId && book;

    if (hasBook) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${book.chapters.length}장`, title: book.title, subtitle: book.subtitle,
        href: open ? bookChapterPath(1) : undefined, resume: true,
        // 강별 자료 (only a few 강 have them) stay reachable from the same card.
        extras: materials.map((item) => ({ label: `${item.lesson?.title.replace(/\..*$/, '') ?? ''} 자료`, href: open ? materialPath(item.id) : undefined })),
      }];
    }
    if (guides.length) {
      const rounds = guides.filter((item) => item.id !== 'bc').length;
      return [{
        id: part.id, name: part.name, open, kind: `교안 · ${rounds}회${guides.length > rounds ? ' + 부록' : ''}`,
        title: 'Premiere Pro 15초 세로 쇼츠', subtitle: '편집 기술 → 좋은 편집 → 화면 디자인 → AI',
        href: open ? materialPath(guides[0].id) : undefined, resume: false, extras: [],
      }];
    }
    return [];
  });

  return (
    <div className={styles.dash}>
      <section className={`${styles.card} ${styles.span2}`}>
        <h1 className={styles.title}>강의 자료</h1>
        <p className={styles.muted}>필요할 때 꺼내 쓰는 자료예요.</p>
      </section>
      <div className={styles.span2} style={{ display: 'grid', gap: 14 }}>
        {statuses.some((status) => status.open)
          ? <LibraryView parts={parts} imwebHref={SITE_LINKS.imweb} />
          : <p className={styles.muted}>열린 편이 없어 볼 수 있는 자료가 없어요.</p>}
      </div>
    </div>
  );
}
