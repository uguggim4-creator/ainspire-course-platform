import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ChapterIndex, WeekChapterIndex } from '@/components/library/ChapterIndex';
import { Checks } from '@/components/materials/Checks';
import { GuideView, guideMedia } from '@/components/materials/Guide';
import { ReadingLayout, type OutlineItem } from '@/components/materials/ReadingLayout';
import { partStatuses } from '@/lib/access';
import { course, lessonLabel, lessonName, LIBRARY_PATH, materialPath, MERGED_LESSONS, partBack, partBySlug, weekBySlug, weekLabel, weekPath } from '@/lib/catalog';
import { getLessonContent, isPractice, type Material } from '@/lib/lesson-content';
import { buildGuideOutline, buildLessonDocGroups, loadPlanningDocGroups } from '@/lib/reading-toc';
import { getSession } from '@/lib/session';
import { signMedia } from '@/lib/signed-media';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const part = partBySlug(lessonId);
  if (part) return { title: `${part.name} · 강의 자료` };
  const week = weekBySlug(lessonId);
  if (week) return { title: `${weekLabel(week)} ${week.title} · 강의 자료` };
  const lesson = course.lessons.find((item) => item.id === lessonId);
  return { title: lesson ? `${lessonName(lesson)} · 강의 자료` : '강의 자료' };
}

export default async function MaterialPage({ params }: Props) {
  const { lessonId } = await params;
  if (Object.hasOwn(MERGED_LESSONS, lessonId)) redirect(`${LIBRARY_PATH}/${MERGED_LESSONS[lessonId]}`);
  // /my/library/<part slug>: that part's chapters as cards (사용자 지시 2026-12-04, 심화 이론 교재처럼).
  const partOnly = partBySlug(lessonId);
  if (partOnly) return <ChapterIndex part={partOnly} />;
  // /my/library/wN: every chapter card of that week's parts (사용자 지시 2026-12-14). One part → its chapter cards.
  const week = weekBySlug(lessonId);
  if (week) {
    if (week.partIds.length < 2) redirect(week.partIds.length ? weekPath(week) : LIBRARY_PATH);
    return <WeekChapterIndex week={week} />;
  }
  const session = await getSession();
  if (!session) redirect('/login');
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const content = getLessonContent(course.courseId, lessonId);
  const materials = content?.materials ?? [];
  const guide = content?.guide;
  if (!lesson || (!materials.length && !guide)) notFound();

  const statuses = await partStatuses(session.userId);
  const part = statuses.find((status) => status.part.lessonIds.includes(lessonId));
  if (!part?.read) redirect('/my/library');

  // Prev/next within the same part so navigation stays coherent.
  const siblings = part.part.lessonIds
    .filter((id) => {
      const other = getLessonContent(course.courseId, id);
      return Boolean(other?.materials.length || other?.guide);
    })
    .map((id) => course.lessons.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const at = siblings.findIndex((item) => item.id === lessonId);
  const prev = siblings[at - 1];
  const next = siblings[at + 1];
  const label = lessonLabel(lesson).replace(/\.$/, '');
  const where = label ? `${part.part.name} · ${label}` : part.part.name;

  const docGroups = part.part.id === course.courseId
    ? await loadPlanningDocGroups({ lessonId })
    : buildLessonDocGroups(siblings, lessonId, materialPath, guide ? '교안' : '자료');

  // 권한은 위에서 한 번 확인했다. 그림·영상은 서명 주소로 Storage에서 바로 받는다(2026-12-17).
  const media = guide ? await signMedia(guideMedia(guide, lessonId)) : undefined;

  const outline: OutlineItem[] = guide
    ? buildGuideOutline(guide)
    : materials.map((material, idx) => ({
        id: material.id,
        badge: String(idx + 1).padStart(2, '0'),
        label: material.title,
        sub: isPractice(material)
          ? [{ id: `${material.id}-check`, label: '확인할 것' }]
          : [{ id: `${material.id}-observe`, label: material.observe.heading }],
      }));

  return (
    <ReadingLayout
      back={partBack(part.part.id)}
      partTitle={part.part.name}
      groups={docGroups}
      outline={outline}
      slides={Boolean(guide)}
    >
      {guide && <GuideView guide={guide} where={where} lessonId={lessonId} media={media} />}
      {materials.map((material, index) => (
        <MaterialSection key={material.id} material={material} where={where} first={index === 0} lessonId={lessonId} />
      ))}
      <div className={styles.foot}>
        {prev ? <Link className={styles.pill} href={materialPath(prev.id)}>← {lessonLabel(prev).replace(/\.$/, '')} {lessonName(prev)}</Link> : <span />}
        {next && <Link className={`${styles.pill} ${styles.primary}`} href={materialPath(next.id)}>{lessonLabel(next).replace(/\.$/, '')} {lessonName(next)} →</Link>}
      </div>
    </ReadingLayout>
  );
}

function MaterialSection({ material, where, first, lessonId }: { material: Material; where: string; first: boolean; lessonId: string }) {
  const practice = isPractice(material);
  const Sub = first ? 'h2' : 'h3';
  return (
    <section className={first ? styles.section : `${styles.section} ${styles.next}`} aria-labelledby={material.id}>
      <header className={styles.head}>
        <span className={styles.eyebrow}>{where} · {material.kind}</span>
        {first
          ? <h1 id={material.id} className={styles.title}>{material.title}</h1>
          : <h2 id={material.id} className={styles.titleSmall}>{material.title}</h2>}
        <p className={styles.lead}>{material.blurb}</p>
      </header>

      {(practice || material.read.heading !== material.title.replace(/\s*\(예시\)$/, '')) && (
        <Sub className={styles.subhead}>{practice ? '순서' : material.read.heading}</Sub>
      )}
      {practice ? (
        <ol className={styles.steps}>{material.read.body.map((text, index) => <li key={index}>{text}</li>)}</ol>
      ) : (
        material.read.body.map((text, index) => <p key={index}>{text}</p>)
      )}
      {material.read.quote && <div className={styles.key}>{material.read.quote}</div>}

      {practice ? (<>
        <Sub id={`${material.id}-check`} className={styles.subhead}>확인할 것</Sub>
        <Checks storageKey={`gen5:check:${lessonId}:${material.id}`} items={material.observe.pair.map((item) => `${item.label} — ${item.detail}`)} />
      </>) : (<>
        <Sub id={`${material.id}-observe`} className={styles.subhead}>{material.observe.heading}</Sub>
        <div className={styles.cmp}>
          {material.observe.pair.map((item) => <div key={item.label}><b>{item.label}</b>{item.detail}</div>)}
        </div>
      </>)}
      <p className={styles.note}>{material.observe.note}</p>
    </section>
  );
}
