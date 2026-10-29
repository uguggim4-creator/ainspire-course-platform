import Link from 'next/link';
import { CLASSROOM_PATH } from '@/lib/catalog';

export default function NotFound() {
  return (
    <section className="wrap">
      <div className="empty" style={{ margin: '64px 0' }}>
        <p>페이지를 찾을 수 없습니다.</p>
        <Link href={CLASSROOM_PATH} className="btn">강의실로</Link>
      </div>
    </section>
  );
}
