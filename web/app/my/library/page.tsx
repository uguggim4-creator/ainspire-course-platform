import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LibraryView, type LibraryCard, type LibraryPart } from '@/components/library/LibraryView';
import { partStatuses } from '@/lib/access';
import { course, materialPath, SITE_LINKS } from '@/lib/catalog';
import { guideSummary } from '@/lib/guide';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { bookChapterPath } from '@/lib/book';
import { textbookContents } from '@/lib/textbook';
import styles from '@/components/dashboard/dashboard.module.css';

export const metadata: Metadata = { title: '강의 자료' };

/**
 * 강의 자료 tab: materials grouped by part (chips) as cards. The textbook
 * belongs to 기획편. Parts the member has not bought are listed by title only;
 * no link or textbook URL is sent for them.
 */
export default async function LibraryPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my/library');
  const [statuses, book] = await Promise.all([partStatuses(session.userId), textbookContents()]);

  const parts: LibraryPart[] = statuses.map(({ part, open }) => {
    const hasBook = part.id === course.courseId && book;
    const chapters: LibraryCard[] = hasBook ? book.chapters.map((chapter) => ({
      key: `ch-${chapter.number}`, kind: '교재', title: chapter.title, blurb: chapter.intro,
      label: `${String(chapter.number).padStart(2, '0')}장`,
      href: open ? bookChapterPath(chapter.number) : undefined,
    })) : [];
    const lessons: LibraryCard[] = part.lessonIds.flatMap((lessonId) => {
      const lesson = course.lessons.find((item) => item.id === lessonId);
      const label = lesson?.title.replace(/\..*$/, '') ?? '';
      const content = getLessonContent(course.courseId, lessonId);
      // 영상 기본편: one 교안 per 회 instead of separate materials.
      if (content?.guide) {
        return [{
          key: `${lessonId}-guide`, kind: '교안', title: content.guide.title.replace(/^[^.]*\.\s*/, ''),
          blurb: guideSummary(content.guide)[0]?.replace(/^오늘 하는 것:\s*/, '') ?? '', label,
          href: open ? materialPath(lessonId) : undefined,
        }];
      }
      return (content?.materials ?? []).map((material) => ({
        key: `${lessonId}-${material.id}`, kind: material.kind, title: material.title, blurb: material.blurb, label,
        href: open ? materialPath(lessonId, material.id) : undefined,
      }));
    });
    return {
      id: part.id, name: part.name, open, chapters, lessons,
      book: hasBook ? { title: book.title, subtitle: book.subtitle, chapterCount: book.chapters.length, href: open ? bookChapterPath(1) : undefined } : null,
    };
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
