import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { courseAccess, formatDate } from '@/lib/access';
import { courses, findCourse, priceLabel } from '@/lib/catalog';
import { getSession } from '@/lib/session';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourse((await params).slug);
  return { title: course?.title ?? '강의' };
}

export default async function CourseDetailPage({ params }: Props) {
  const course = findCourse((await params).slug);
  if (!course) notFound();
  const session = await getSession();
  const access = await courseAccess(session?.userId ?? null, course);

  return (
    <div className="wrap detail">
      <article>
        <span className="badge badge-purple">{course.cohort}</span>
        <h1>{course.title}</h1>
        <p className="tagline">{course.tagline}</p>
        <p className="desc">{course.description}</p>
        <ol className="lessons">
          {course.lessons.map((lesson) => (
            <li key={lesson.id}>
              <strong>{lesson.title}</strong>
              {lesson.question && <span>{lesson.question}</span>}
            </li>
          ))}
        </ol>
      </article>

      <aside className="panel">
        <div className="price">{priceLabel(course)}</div>
        {access.allowed ? (
          <>
            {!course.free && <span className="badge badge-ok">수강 중 · {formatDate(access.endsAt)}까지</span>}
            <Link href={`/my/courses/${course.slug}`} className="btn btn-primary">강의실 입장</Link>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-primary" disabled>결제 준비 중</button>
            {!session && <Link href={`/login?next=/courses/${course.slug}`} className="btn">이미 구매했다면 로그인</Link>}
            <p className="note">이 사이트의 결제는 아직 연결되지 않았습니다. 아임웹에서 구매한 경우에도 같은 회원으로 로그인하면 수강할 수 있도록 연동할 예정입니다.</p>
          </>
        )}
      </aside>
    </div>
  );
}
