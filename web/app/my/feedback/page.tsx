import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import styles from '@/components/feedback/feedback.module.css';
import { partStatuses } from '@/lib/access';
import { FEEDBACK_PATH } from '@/lib/catalog';
import { listPosts } from '@/lib/feedback';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: '피드백' };

const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'wait', label: '피드백 기다리는 중' },
  { key: 'done', label: '피드백 받음' },
  { key: 'mine', label: '내 글' },
] as const;

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!(await partStatuses(session.userId)).some((status) => status.read)) redirect('/my');
  const { f = 'all' } = await searchParams;
  const all = await listPosts().catch((error) => {
    console.error(JSON.stringify({ scope: 'feedback', event: 'list_failed', error: String(error) }));
    return null;
  });
  const posts = (all ?? []).filter((post) => f === 'wait' ? !post.staffReplied : f === 'done' ? post.staffReplied : f === 'mine' ? post.user_id === session.userId : true);

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h1>피드백</h1>
        <Link href={`${FEEDBACK_PATH}/new`} className={styles.primary}>피드백 요청하기</Link>
      </header>
      <nav className={styles.filters} aria-label="보기">
        {FILTERS.map((item) => (
          <Link key={item.key} href={item.key === 'all' ? FEEDBACK_PATH : `${FEEDBACK_PATH}?f=${item.key}`} aria-current={f === item.key ? 'page' : undefined}>{item.label}</Link>
        ))}
      </nav>
      {all === null && <p className={styles.empty}>목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>}
      {all !== null && !posts.length && <p className={styles.empty}>아직 올라온 영상이 없습니다.</p>}
      <ul className={styles.grid}>
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`${FEEDBACK_PATH}/${post.id}`} className={styles.card}>
              <span className={styles.thumb}>
                {/* eslint-disable-next-line @next/next/no-img-element -- outside thumbnail (YouTube/Vimeo) */}
                {post.thumb ? <img src={post.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}
                <span className={styles.badge} data-done={post.staffReplied ? '' : undefined}>{post.staffReplied ? '피드백 받음' : '기다리는 중'}</span>
              </span>
              <strong>{post.title}</strong>
              <span className={styles.meta}>{post.author_name} · {new Date(post.created_at).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' })}</span>
              <span className={styles.meta}>시점 {post.asks.length}개 · 댓글 {post.comments}개</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
