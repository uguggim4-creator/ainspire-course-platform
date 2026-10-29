import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="wrap">
      <div className="empty" style={{ margin: '64px 0' }}>
        <p>페이지를 찾을 수 없습니다.</p>
        <Link href="/my" className="btn">홈으로</Link>
      </div>
    </main>
  );
}
