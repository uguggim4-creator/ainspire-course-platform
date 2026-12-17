import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { partStatuses } from '@/lib/access';import { classPath, course, isPreparing, SITE_LINKS, videoLessonIds, weekLabel, weekPath, weeks } from '@/lib/catalog';
import { latestNotices } from '@/lib/notices';
import { allProgress, latestResumable, partWatched } from '@/lib/progress';
import { clock } from '@/lib/video';
import { getSession } from '@/lib/session';
import styles from '@/components/dashboard/dashboard.module.css';
import { InlineIcon } from '@/components/frame/Icon';

export const metadata: Metadata = { title: '홈' };

const kst = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', ...options }).format(new Date(iso));

/** 홈 tab of the 2안 frame, the first screen after login: my parts, notices, shortcuts, viewing period. */
export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login'); // /my is the default after login, so no ?next
  const [statuses, notices] = await Promise.all([partStatuses(session.userId), latestNotices()]);
  const open = statuses.filter((status) => status.open && !isPreparing(status.part));
  // Paid but no week open yet (before 12.18): not a buyer prompt (사용자 지시 2026-12-15).
  const enrolled = statuses.some((status) => status.granted);
  const [recent, watched] = await Promise.all([latestResumable(session.userId, open.flatMap((status) => videoLessonIds(status.part))), allProgress(session.userId)]);
  const percentOf = (part: (typeof statuses)[number]['part']) => partWatched(videoLessonIds(part).map((id) => course.lessons.find((lesson) => lesson.id === id)).filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson)), watched);
  // Latest end over the open parts; one part without an end means no limit.
  const ends = open.map((status) => status.endsAt);
  const lastEnd = ends.includes(null) ? null : ends.reduce<string | null>((latest, end) => (!latest || (end && end > latest) ? end : latest), null);
  const recentLesson = recent && course.lessons.find((lesson) => lesson.id === recent.lesson_id);
  const recentPart = recent && open.find((status) => videoLessonIds(status.part).includes(recent.lesson_id))?.part;

  return (
    <div className={styles.dash}>
      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="hello">
        <h1 id="hello" className={styles.title}>{session.displayName}님, 반가워요</h1>
        {!open.length && !enrolled && <p className={styles.muted}>아직 열린 편이 없어요. 아임웹에서 결제하면 바로 열려요.</p>}
      </section>

      {recent && recentLesson && (
        <section className={`${styles.card} ${styles.span2} ${styles.resume}`} aria-labelledby="resume-title">
          <div className={styles.resumeBody}>
            <span className={styles.eyebrow}>이어서 보기</span>
            <h2 id="resume-title" className={styles.resumeTitle}>{recentPart?.name} · {recentLesson.title}</h2>
            <p className={styles.muted}>{clock(recent.position_seconds)} / {clock(recent.duration_seconds)}</p>
            <div className={styles.bar} aria-hidden="true"><span style={{ width: `${Math.min(100, (recent.position_seconds / recent.duration_seconds) * 100)}%` }} /></div>
          </div>
          <Link className={`${styles.pill} ${styles.primary}`} href={classPath(recentLesson.id)}>이어서 보기 →</Link>
        </section>
      )}

      <section className={`${styles.card} ${styles.span2}`} aria-labelledby="parts-title">
        <h2 id="parts-title">주차별 현황</h2>
        <div className={styles.parts}>
          {weeks.map((week) => {
            // 1~10주차 (사용자 지시 2026-12-07). 편이 없는 주차는 공개 예정, 영상 없이 교재만 있는 주차는 강의 자료로 들어간다.
            const inside = statuses.filter(({ part }) => week.partIds.includes(part.id));
            const isOpen = inside.some((status) => status.open);
            const lessonIds = inside.filter((status) => status.open).flatMap(({ part }) => videoLessonIds(part));
            const videos = inside.flatMap(({ part }) => videoLessonIds(part)).length;
            const soon = !inside.length || inside.every((status) => status.upcoming); // 공개일 전 (catalog opensAt)
            const shut = soon || !isOpen;
            const watchedParts = inside.filter((status) => status.open && !isPreparing(status.part)).map(({ part }) => percentOf(part)).filter((value): value is number => value !== null);
            const percent = watchedParts.length ? Math.round(watchedParts.reduce((sum, value) => sum + value, 0) / watchedParts.length) : null;
            return (
              <div key={week.n} className={`${styles.part} ${shut ? styles.locked : ''}`}>
                <strong>{shut && <InlineIcon name="lock" />}{weekLabel(week)} {week.title}{shut && <span className={styles.sr}> (잠김)</span>}</strong>
                <span className={styles.meta}>{soon ? `${week.date} 공개` : `${week.date} · ${videos ? `${videos}개 강의` : inside.map(({ part }) => (part.name === week.title ? '교재' : part.name)).join(' · ')}`}{isOpen && percent !== null && ` · ${percent}% 수강`}</span>
                {isOpen && percent !== null && <span className={styles.bar} aria-hidden="true"><span style={{ width: `${percent}%` }} /></span>}
                {soon ? <span className={`${styles.pill} ${styles.soon}`}>공개 예정</span>
                  : isOpen ? <Link className={styles.pill} href={lessonIds.length ? classPath(lessonIds[0]) : weekPath(week)}>들어가기 →</Link>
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
        {/* 상품을 편별로 나눌지 아직 정하지 않아 한 줄로 둔다(사용자 지시 2026-12-07): 열린 편 중 가장 늦은 끝날. */}
        {open.length || enrolled ? (
          <p className={styles.period}>
            {lastEnd ? <><strong>{kst(lastEnd, { year: 'numeric', month: 'long', day: 'numeric' })}</strong>까지 수강 가능</> : '평생 수강 가능'}
          </p>
        ) : <p className={styles.period}>열린 편이 없어요.</p>}
      </section>    </div>
  );
}
