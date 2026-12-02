import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { bookChapterPath } from '@/lib/book';
import { LibraryIndex } from '@/components/library/LibraryIndex';
import { Checks } from '@/components/materials/Checks';
import { GuideView } from '@/components/materials/Guide';
import { ReadingLayout, type OutlineItem } from '@/components/materials/ReadingLayout';
import { partStatuses } from '@/lib/access';
import { chatSlot } from '@/lib/chat/slot';
import { course, DIRECTING_PART_ID, lessonLabel, lessonName, LIBRARY_PATH, materialPath, partBySlug } from '@/lib/catalog';
import { getLessonContent, isPractice, type Material } from '@/lib/lesson-content';
import { buildGuideOutline, buildLessonDocGroups, loadPlanningDocGroups } from '@/lib/reading-toc';
import { getSession } from '@/lib/session';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const part = partBySlug(lessonId);
  if (part) return { title: `${part.name} · 강의 자료` };
  const lesson = course.lessons.find((item) => item.id === lessonId);
  return { title: lesson ? `${lessonName(lesson)} · 강의 자료` : '강의 자료' };
}

export default async function MaterialPage({ params }: Props) {
  const { lessonId } = await params;
  // /my/library/<part slug>: the 강의 자료 cards of that part only.
  const partOnly = partBySlug(lessonId);
  const session = await getSession();
  if (!session) redirect('/login');
  if (partOnly) {
    // Open part: straight to its first page (menu → reading in one press, 2026-11-16). Locked part: its card.
    const open = (await partStatuses(session.userId)).find(({ part }) => part.id === partOnly.id)?.open;
    const first = partOnly.id === course.courseId ? bookChapterPath(1) : partOnly.id === DIRECTING_PART_ID ? bookChapterPath(1, undefined, 'direct') : partOnly.lessonIds[0] && materialPath(partOnly.lessonIds[0]);
    if (open && first) redirect(first);
    return <LibraryIndex only={partOnly.id} />;
  }
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const content = getLessonContent(course.courseId, lessonId);
  const materials = content?.materials ?? [];
  const guide = content?.guide;
  if (!lesson || (!materials.length && !guide)) notFound();

  const statuses = await partStatuses(session.userId);
  const part = statuses.find((status) => status.part.lessonIds.includes(lessonId));
  if (!part?.open) redirect('/my/library');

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
      back={{ href: LIBRARY_PATH, label: '← 강의 자료' }}
      partTitle={part.part.name}
      groups={docGroups}
      outline={outline}
      slides={Boolean(guide)}
      chat={guide ? chatSlot(`guide:${lessonId}`) : undefined}
    >
      {guide && <GuideView guide={guide} where={where} lessonId={lessonId} />}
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
