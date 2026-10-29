import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { formatDate, myCourses, SOURCE_LABEL } from '@/lib/access';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: '내 강의' };

export default async function MyCoursesPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my');
  const owned = await myCourses(session.userId);

  return (
    <section className="section wrap">
      <h2>내 강의</h2>
      <p className="lead">{session.displayName}님이 지금 수강할 수 있는 강의입니다.</p>
      {owned.length === 0 ? (
        <div className="empty">
          <p>수강 중인 강의가 없습니다. 결제가 완료되면 이곳에 표시됩니다.</p>
          <Link href="/courses" className="btn">강의 둘러보기</Link>
        </div>
      ) : (
        <div className="grid">
          {owned.map(({ course, endsAt, sources }) => (
            <Link key={course.courseId} href={`/my/courses/${course.slug}`} className="card">
              <div className="meta">
                <span className="badge badge-purple">{course.cohort}</span>
                <span className="badge badge-ok">수강 중</span>
                {sources.map((source) => <span key={source} className="badge">{SOURCE_LABEL[source]}</span>)}
              </div>
              <h3>{course.title}</h3>
              <div className="foot">
                <span>{course.lessons.length}개 강의</span>
                <span>{formatDate(endsAt)}{endsAt ? '까지' : ''}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
