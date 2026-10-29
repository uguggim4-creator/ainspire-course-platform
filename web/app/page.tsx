import Link from 'next/link';
import { CourseCard } from '@/components/CourseCard';
import { courses } from '@/lib/catalog';

export default function HomePage() {
  return (
    <>
      <section className="hero wrap">
        <span className="badge badge-purple">AI 영상 연출 · 기획</span>
        <h1>도구를 다루는 사람에서<br /><em>비전을 연출하는 사람</em>으로</h1>
        <p>누구나 AI로 영상을 만드는 시대입니다. 왜 내 영상을 봐야 하는지, 감정 설계부터 렌즈·빛·편집까지 연출의 언어로 답하는 법을 배웁니다.</p>
        <div className="actions">
          <Link href="/courses" className="btn btn-primary">강의 둘러보기</Link>
          <Link href="/my" className="btn">내 강의실</Link>
        </div>
      </section>

      <section className="section wrap">
        <div className="features">
          <div className="feature">
            <h3>질문으로 시작하는 강의</h3>
            <p>매 강의는 하나의 질문으로 열고, 개념·명작 예시·AI 프롬프트·과제로 닫습니다.</p>
          </div>
          <div className="feature">
            <h3>어디서 구매해도 같은 강의실</h3>
            <p>아임웹에서 구매했든 이 사이트에서 구매했든, 같은 회원이면 양쪽에서 수강할 수 있습니다.</p>
          </div>
          <div className="feature">
            <h3>바로 쓰는 자료</h3>
            <p>교안과 연출 가이드를 강의실 안에서 바로 열어 봅니다.</p>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <h2>강의</h2>
        <p className="lead">지금 열려 있거나 준비 중인 강의입니다.</p>
        <div className="grid">
          {courses.map((course) => <CourseCard key={course.courseId} course={course} />)}
        </div>
      </section>
    </>
  );
}
