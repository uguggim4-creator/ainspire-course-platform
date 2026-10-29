import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Classroom } from '@/components/classroom/Classroom';
import { courseAccess, formatDate } from '@/lib/access';
import { findCourse } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { vimeoEmbedUrl } from '@/lib/video';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string; tab?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourse((await params).slug);
  return { title: course ? `강의실 · ${course.title}` : '강의실' };
}

export default async function ClassroomPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const course = findCourse(slug);
  if (!course) notFound();
  const session = await getSession();
  if (!session && !course.free) redirect(`/login?next=/my/courses/${slug}`);

  const access = await courseAccess(session?.userId ?? null, course);
  if (!access.allowed) redirect(`/courses/${slug}`);

  const { lesson: lessonId, tab } = await searchParams;
  const current = course.lessons.find((lesson) => lesson.id === lessonId) ?? course.lessons[0];

  return (
    <Classroom
      key={`${course.courseId}/${current.id}`}
      courseId={course.courseId}
      courseSlug={course.slug}
      courseTitle={course.title}
      cohort={course.cohort}
      lessons={course.lessons}
      currentId={current.id}
      content={getLessonContent(course.courseId, current.id)}
      videoEmbed={vimeoEmbedUrl(current.video)}
      tab={tab === 'materials' ? 'materials' : 'lecture'}
      accessLabel={course.free ? '공개 강의' : `${formatDate(access.endsAt)}${access.endsAt ? '까지 수강' : ' 수강'}`}
      storageScope={`${session?.userId ?? 'guest'}:${course.courseId}`}
    />
  );
}
