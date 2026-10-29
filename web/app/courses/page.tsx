import type { Metadata } from 'next';
import { CourseCard } from '@/components/CourseCard';
import { courses } from '@/lib/catalog';

export const metadata: Metadata = { title: '강의 목록' };

export default function CoursesPage() {
  return (
    <section className="section wrap">
      <h2>강의 목록</h2>
      <p className="lead">가격과 수강 기간은 확정되는 대로 표시됩니다.</p>
      <div className="grid">
        {courses.map((course) => <CourseCard key={course.courseId} course={course} />)}
      </div>
    </section>
  );
}
