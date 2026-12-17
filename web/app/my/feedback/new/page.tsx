import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { NewFeedbackForm } from '@/components/feedback/NewFeedbackForm';
import styles from '@/components/feedback/feedback.module.css';
import { partStatuses } from '@/lib/access';
import { FEEDBACK_PATH } from '@/lib/catalog';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: '피드백 요청 · 피드백' };

export default async function NewFeedbackPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!(await partStatuses(session.userId)).some((status) => status.read)) redirect('/my');
  return (
    <div className={`${styles.page} ${styles.narrow}`}>
      <header className={styles.head}>
        <div>
          <Link href={FEEDBACK_PATH} className={styles.back}>← 피드백</Link>
          <h1>피드백 요청</h1>
        </div>
      </header>
      <NewFeedbackForm />
    </div>
  );
}
