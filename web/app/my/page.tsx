import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';
import { CLASSROOM_PATH, course, isPreparing, SITE_LINKS, VIEW_DAYS } from '@/lib/catalog';
import { latestNotices } from '@/lib/notices';
import { latestResumable } from '@/lib/progress';
import { clock } from '@/lib/video';
import { getSession } from '@/lib/session';
import styles from '@/components/dashboard/dashboard.module.css';
import { InlineIcon } from '@/components/frame/Icon';

export const metadata: Metadata = { title: '홈' };

const kst = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', ...options }).format(new Date(iso));

/** 홈 tab of the 2안 frame, the first screen after login: my parts, notices, shortcuts, viewing period. */
export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/my');
  const [statuses, notices] = await Promise.all([partStatuses(session.userId), latestNotices()]);
  const open = statuses.filter((status) => status.open && !isPreparing(status.part));
  const recent = await latestResumable(session.userId, open.flatMap((status) => status.part.lessonIds));
  const recentLesson = recent && course.lessons.find((lesson) => lesson.id === recent.lesson_id);
  const recentPart = recent && open.find((status) => status.part.lessonIds.includes(recent.lesson_id))?.part;

  return (
    <div className={styles.dash}>
      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="hello">
        <h1 id="hello" className={styles.title}>{session.displayName}님, 반가워요</h1>
        {!open.length && <p className={styles.muted}>아직 열린 편이 없어요. 아임웹에서 결제하면 바로 열려요.</p>}
      </section>

      {recent && recentLesson && (
        <section className={`${styles.card} ${styles.span2} ${styles.resume}`} aria-labelledby="resume-title">
          <div className={styles.resumeBody}>
            <span className={styles.eyebrow}>이어서 보기</span>
            <h2 id="resume-title" className={styles.resumeTitle}>{recentPart?.name} · {recentLesson.title}</h2>
            <p className={styles.muted}>{clock(recent.position_seconds)} / {clock(recent.duration_seconds)} 지점부터 이어서 볼 수 있어요.</p>
            <div className={styles.bar} aria-hidden="true"><span style={{ width: `${Math.min(100, (recent.position_seconds / recent.duration_seconds) * 100)}%` }} /></div>
          </div>
          <Link className={`${styles.pill} ${styles.primary}`} href={`${CLASSROOM_PATH}?lesson=${recentLesson.id}`}>이어서 보기 →</Link>
        </section>
      )}

      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="parts-title">
        <h2 id="parts-title">내 편 현황</h2>
        <div className={styles.parts}>
          {statuses.map(({ part, open: isOpen }) => {
            const preparing = isPreparing(part);
            const shut = !isOpen || preparing;
            return (
              <div key={part.id} className={`${styles.part} ${shut ? styles.locked : ''}`}>
                <strong>{shut && <InlineIcon name="lock" />}{part.name}{shut && <span className={styles.sr}> (잠김)</span>}</strong>
                {!preparing && <span className={styles.meta}>{part.lessonIds.length}개 강의</span>}
                {preparing ? <span className={`${styles.pill} ${styles.soon}`}>공개 예정</span>
                  : isOpen ? <Link className={styles.pill} href={CLASSROOM_PATH}>들어가기 →</Link>
                  : <a className={styles.pill} href={SITE_LINKS.imweb} target="_blank" rel="noopener">아임웹에서 신청</a>}
              </div>
            );
          })}
        </div>
      </section>

      {notices.length > 0 && (
      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="notice-title">
        <h2 id="notice-title">공지</h2>
        {(
          <ul className={styles.notices}>
            {notices.map((notice) => (
              <li key={notice.id}>
                <span className={styles.date}>{kst(notice.published_at, { month: '2-digit', day: '2-digit' })}</span>
                <span>{notice.title}{notice.body && <span className={styles.body}>{notice.body}</span>}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="period-title">
        <h2 id="period-title">수강 기간</h2>
        {open.length ? open.map(({ part, endsAt }) => (
          <p key={part.id} className={styles.period}>
            {`${part.name} · `}
            {endsAt ? <><strong>{kst(endsAt, { year: 'numeric', month: 'long', day: 'numeric' })}</strong>까지 수강 가능</> : '기간 제한 없이 수강 가능'}
          </p>
        )) : <p className={styles.period}>열린 편이 없어요.</p>}
        <p className={`${styles.muted} ${styles.small}`}>아임웹 결제일부터 {VIEW_DAYS}일이에요.</p>
      </section>
    </div>
  );
}
