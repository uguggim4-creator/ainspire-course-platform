import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';
import { CINEGUIDE_PATH } from '@/lib/catalog';
import { getSession } from '@/lib/session';
import styles from './cineguide.module.css';

export const metadata: Metadata = { title: 'CineGuide' };

/** 4기 CineGuide를 왼쪽 메뉴가 있는 사이트 틀 안에 그대로 보여 준다. */
export default async function CineGuidePage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (!(await partStatuses(session.userId)).some((status) => status.read)) redirect('/my');
  return <iframe className={styles.frame} src={`${CINEGUIDE_PATH}/files/index.html`} title="CineGuide" allow="clipboard-write; fullscreen" />;
}
