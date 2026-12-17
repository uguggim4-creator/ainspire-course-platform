import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { FeedbackDetail } from '@/components/feedback/FeedbackDetail';
import styles from '@/components/feedback/feedback.module.css';
import { partStatuses } from '@/lib/access';
import { FEEDBACK_PATH } from '@/lib/catalog';
import { getPost } from '@/lib/feedback';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: '피드백' };

export default async function FeedbackPostPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!(await partStatuses(session.userId)).some((status) => status.read)) redirect('/my');
  const { id } = await params;
  const found = await getPost(Number(id));
  if (!found) notFound();
  return (
    <div className={`${styles.page} ${styles.narrow}`}>
      <Link href={FEEDBACK_PATH} className={styles.back}>← 피드백</Link>
      <FeedbackDetail post={found.post} comments={found.comments} me={{ userId: session.userId, staff: session.userId.startsWith('allow:') }} />
    </div>
  );
}
