import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Checks } from '@/components/materials/Checks';
import { GuideView, guideToc } from '@/components/materials/Guide';
import { ReadingNav } from '@/components/materials/ReadingNav';
import { readingFont } from '@/components/materials/readingFont';
import { TextSize } from '@/components/materials/ReadingTools';
import { partStatuses } from '@/lib/access';
import { CLASSROOM_PATH, course, lessonLabel, lessonName, LIBRARY_PATH, materialPath } from '@/lib/catalog';
import { getLessonContent, isPractice, type Material } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = course.lessons.find((item) => item.id === lessonId);
  return { title: lesson ? `${lessonName(lesson)} · 강의 자료` : '강의 자료' };
}

/**
 * 자료만 따로 보기 (design/materials-layouts-20261030/combined.html ②): every
 * material of one lesson as a single reading page with a table of contents.
 * Only for members whose part holds the lesson.
 */
export default async function MaterialPage({ params }: Props) {
  const { lessonId } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(materialPath(lessonId))}`);
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const content = getLessonContent(course.courseId, lessonId);
  const materials = content?.materials ?? [];
  const guide = content?.guide;
  if (!lesson || (!materials.length && !guide)) notFound();

  const statuses = await partStatuses(session.userId);
  const part = statuses.find((status) => status.part.lessonIds.includes(lessonId));
  if (!part?.open) redirect('/my/library');

  // Prev/next among lessons of open parts that have materials.
  const withMaterials = statuses.filter((status) => status.open)
    .flatMap((status) => status.part.lessonIds)
    .filter((id) => { const other = getLessonContent(course.courseId, id); return other?.materials.length || other?.guide; });
  const at = withMaterials.indexOf(lessonId);
  const step = (id: string | undefined) => id && course.lessons.find((item) => item.id === id);
  const prev = step(withMaterials[at - 1]);
  const next = step(withMaterials[at + 1]);
  const where = `${part.part.name} · ${lessonLabel(lesson)}`;
  // Left TOC: the other 회 (or 강) of this part that have something to read.
  const siblings = part.part.lessonIds
    .filter((id) => { const other = getLessonContent(course.courseId, id); return other?.materials.length || other?.guide; })
    .map((id) => course.lessons.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className={`${styles.read} ${readingFont.variable}`}>
      <nav className={styles.toc} aria-label="자료 목차">
        <ReadingNav tocLabel="자료 목차" back={guide ? { href: LIBRARY_PATH, label: '← 강의 자료' } : { href: `${CLASSROOM_PATH}?lesson=${lessonId}`, label: '← 영상으로' }} unit={guide ? '단계' : '자료'} />
        {guide && guideToc(guide).map((group) => (
          <div key={group.id} className={styles.tocGroup}>
            {group.steps.length ? <span className={styles.tocLabel}>{group.label}</span> : <a href={`#${group.id}`} data-step>{group.label}</a>}
            {group.steps.map((step) => <a key={step.id} href={`#${step.id}`} data-step>{step.text}</a>)}
          </div>
        ))}
        {materials.map((material) => (
          <div key={material.id} className={styles.tocGroup}>
            <span className={styles.tocLabel}>{material.kind}</span>
            <a href={`#${material.id}`} data-step>{material.title}</a>
            {!isPractice(material) && <a href={`#${material.id}-observe`}>{material.observe.heading}</a>}
            {isPractice(material) && <a href={`#${material.id}-check`}>확인할 것</a>}
          </div>
        ))}
        {siblings.length > 1 && (
          <details className={`${styles.tocGroup} ${styles.others} ${styles.wideOnly}`} open={Boolean(guide)}>
            <summary className={styles.tocLabel}>{guide ? '다른 회 보기' : '다른 자료 보기'}</summary>
            {siblings.map((item) => (
              <Link key={item.id} href={materialPath(item.id)} aria-current={item.id === lessonId ? 'page' : undefined}>{item.title}</Link>
            ))}
          </details>
        )}
      </nav>

      <article className={styles.article}>
        <div className={styles.tools}><TextSize /></div>
        {guide && <GuideView guide={guide} where={part.part.name} lessonId={lessonId} />}
        {materials.map((material, index) => (
          <MaterialSection key={material.id} material={material} where={where} first={index === 0} lessonId={lessonId} />
        ))}
        <div className={styles.foot}>
          {prev ? <Link className={styles.pill} href={materialPath(prev.id)}>← {lessonLabel(prev)} 자료</Link> : <span />}
          {next && <Link className={`${styles.pill} ${styles.primary}`} href={materialPath(next.id)}>{lessonLabel(next)} 자료 →</Link>}
        </div>
      </article>
    </div>
  );
}

function MaterialSection({ material, where, first, lessonId }: { material: Material; where: string; first: boolean; lessonId: string }) {
  const practice = isPractice(material);
  // One h1 per page: the first material's inner headings are h2, later materials (h2) get h3.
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

      {/* Skip a heading that only repeats the title (example materials do). */}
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
