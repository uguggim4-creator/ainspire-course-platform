import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Classroom } from '@/components/classroom/Classroom';
import { partStatuses } from '@/lib/access';
import { findCourse, SITE_LINKS } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { lessonProgress, resumeAt } from '@/lib/progress';
import { getSession } from '@/lib/session';
import { vimeoEmbedUrl } from '@/lib/video';
import styles from '@/components/dashboard/dashboard.module.css';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string; tab?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourse((await params).slug);
  return { title: course ? '강의실' : '없는 강의' };
}

export default async function ClassroomPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const course = findCourse(slug);
  if (!course) notFound();
  const session = await getSession();
  if (!session) redirect(`/login?next=/my/courses/${slug}`);

  const statuses = await partStatuses(session.userId);
  const parts = statuses.map(({ part, open }) => ({
    id: part.id, name: part.name, open,
    lessons: part.lessonIds.map((id) => course.lessons.find((lesson) => lesson.id === id)!).filter(Boolean),
  }));
  const openLessons = parts.filter((part) => part.open).flatMap((part) => part.lessons);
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
  const { lesson: lessonId, tab } = await searchParams;
  const current = openLessons.find((lesson) => lesson.id === lessonId) ?? openLessons[0];
  const videoEmbed = vimeoEmbedUrl(current.video);
  const resume = videoEmbed ? resumeAt(await lessonProgress(session.userId, current.id)) : null;

  return (
    <Classroom
      key={current.id}
      courseSlug={course.slug}
      cohort={course.cohort}
      parts={parts}
      currentId={current.id}
      content={getLessonContent(course.courseId, current.id)}
      videoEmbed={videoEmbed}
      tab={tab === 'materials' ? 'materials' : 'lecture'}
      imwebHref={SITE_LINKS.imweb}
      resumeAt={resume}
    />
  );
}
