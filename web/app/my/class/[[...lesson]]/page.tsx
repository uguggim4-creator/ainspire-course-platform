import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Classroom } from '@/components/classroom/Classroom';
import { partStatuses } from '@/lib/access';
import { bookChapterPath, loadChapter } from '@/lib/book';
import { course, SITE_LINKS, videoLessonIds, weekLabel, weekPath, weeks } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { lessonProgress, resumeAt } from '@/lib/progress';
import { getSession } from '@/lib/session';
import { vimeoEmbedUrl } from '@/lib/video';
import styles from '@/components/dashboard/dashboard.module.css';

/** 강의실: /my/class (first open lesson) or /my/class/<lesson id>. */
type Props = { params: Promise<{ lesson?: string[] }> };

export const metadata: Metadata = { title: '강의실' };

export default async function ClassroomPage({ params }: Props) {
  const { lesson: path } = await params;
  if (path && path.length > 1) notFound();
  const session = await getSession();
  if (!session) redirect('/login');

  const statuses = await partStatuses(session.userId);
  const parts = statuses.map(({ part, open, upcoming }) => ({
    id: part.id, name: part.name, open,
    // The list goes to the browser: titles only. A video link leaves the server only as this lesson's embed below.
    // A week before its opening day lists no lessons, so the list shows it as 공개 예정.
    lessons: (upcoming ? [] : videoLessonIds(part)).map((id) => course.lessons.find((lesson) => lesson.id === id)!).filter(Boolean)
      .map(({ id, title, question }) => ({ id, title, question })),
  }));
  const videoOf = (id: string) => course.lessons.find((lesson) => lesson.id === id)?.video;
  const openLessons = parts.filter((part) => part.open).flatMap((part) => part.lessons);
  const weekList = weeks.map((week) => ({
    id: `w${week.n}`, name: `${weekLabel(week)} ${week.title}`, partIds: week.partIds,
    // A week with no open videos points to 강의 자료 when its materials can be read (3주차 교재, 공개 전 1주차).
    libraryHref: statuses.some(({ part, read }) => read && week.partIds.includes(part.id)) ? weekPath(week) : undefined,
  }));

  if (!openLessons.length && statuses.some((status) => status.granted)) {
    // A buyer before the first week opens (사용자 지시 2026-12-15 "목록 보이게"): the classroom as usual, the next week in the video spot.
    const next = weeks.find((week) => week.opensAt && Date.parse(week.opensAt) > Date.now());
    return (
      <Classroom courseSlug={course.slug} cohort={course.cohort} parts={parts} weeks={weekList} currentId="" content={null}
        videoEmbed={null} tab="lecture" imwebHref={SITE_LINKS.imweb} resumeAt={null}
        upcoming={next ? { week: weekLabel(next), title: next.title, date: next.date } : null} />
    );
  }

  if (!openLessons.length) {
    return (
      <div className={styles.dash}>
        <section className={`${styles.card} ${styles.span2}`}>
          <h1 className={styles.title}>아직 열린 편이 없어요</h1>
          <p className={styles.muted}>결제는 <a href={SITE_LINKS.imweb} style={{ textDecoration: 'underline' }}>ainspire.co.kr</a>에서 진행됩니다. 결제를 마쳤는데 열리지 않으면 아임웹에 가입한 휴대폰 번호로 로그인했는지 확인해 주세요.</p>
        </section>
      </div>
    );
  }

  // Only lessons of open parts can be shown; anything else falls back to the first open lesson.
  const lessonId = path?.[0];
  const current = openLessons.find((lesson) => lesson.id === lessonId) ?? openLessons[0];
  const videoEmbed = vimeoEmbedUrl(videoOf(current.id));
  const resume = videoEmbed ? resumeAt(await lessonProgress(session.userId, current.id)) : null;

  // 1강 기획편: the lesson's own book chapter (same number) is its material.
  const planning = statuses.find(({ part }) => part.id === course.courseId)?.part.lessonIds ?? [];
  const chapterNumber = planning.indexOf(current.id) + 1;
  const chapter = chapterNumber ? await loadChapter(chapterNumber) : null;
  const book = chapter ? { href: bookChapterPath(chapterNumber), sections: chapter.sections.map((section) => section.title) } : null;

  return (
    <Classroom
      key={current.id}
      courseSlug={course.slug}
      cohort={course.cohort}
      parts={parts}
      weeks={weekList}
      currentId={current.id}
      content={getLessonContent(course.courseId, current.id)}
      book={book}
      videoEmbed={videoEmbed}
      links={course.lessons.find((lesson) => lesson.id === current.id)?.links ?? []}
      tab="lecture"
      imwebHref={SITE_LINKS.imweb}
      resumeAt={resume}
    />
  );
}
