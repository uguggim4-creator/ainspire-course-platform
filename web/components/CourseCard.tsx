import Link from 'next/link';
import { priceLabel, type Course } from '@/lib/catalog';

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.slug}`} className="card">
      <div className="meta">
        <span className="badge badge-purple">{course.cohort}</span>
        {course.free && <span className="badge badge-ok">무료</span>}
        {course.draft && <span className="badge">준비중</span>}
      </div>
      <h3>{course.title}</h3>
      <p>{course.tagline}</p>
      <div className="foot">
        <span>{course.lessons.length}개 강의</span>
        <span>{priceLabel(course)}</span>
      </div>
    </Link>
  );
}
