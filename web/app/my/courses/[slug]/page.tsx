import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Classroom } from '@/components/classroom/Classroom';
import { hasAccess } from '@/lib/access';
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
  if (!session) redirect(`/login?next=/my/courses/${slug}`);

  if (!(await hasAccess(session.userId, course))) {
    return (
      <section className="wrap">
        <div className="empty" style={{ margin: '64px 0' }}>
          <p>5기 결제 내역이 확인되지 않았습니다.</p>
          <p>결제는 <a href="https://www.ainspire.co.kr/" style={{ textDecoration: 'underline' }}>ainspire.co.kr</a>에서 진행됩니다. 결제를 마쳤다면 가입한 휴대폰 번호나 이메일로 다시 로그인해 주세요.</p>
        </div>
      </section>
    );
  }

  const { lesson: lessonId, tab } = await searchParams;
  const current = course.lessons.find((lesson) => lesson.id === lessonId) ?? course.lessons[0];

  return (
    <Classroom
      key={`${course.courseId}/${current.id}`}
      courseSlug={course.slug}
      courseTitle={course.title}
      cohort={course.cohort}
      lessons={course.lessons}
      currentId={current.id}
      content={getLessonContent(course.courseId, current.id)}
      videoEmbed={vimeoEmbedUrl(current.video)}
      tab={tab === 'materials' ? 'materials' : 'lecture'}
    />
  );
}
