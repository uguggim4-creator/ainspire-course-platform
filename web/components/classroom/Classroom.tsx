'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lesson } from '@/lib/catalog';
import type { LessonContent } from '@/lib/lesson-content';
import { MaterialDialog } from './MaterialDialog';
import { ScenePlaceholder } from './ScenePlaceholder';
import styles from './classroom.module.css';

type Tab = 'lecture' | 'materials';

type Props = {
  courseSlug: string;
  courseTitle: string;
  cohort: string;
  lessons: Lesson[];
  currentId: string;
  content: LessonContent | null;
  /** Vimeo player URL for this lesson, or null while no video is attached. */
  videoEmbed: string | null;
  tab: Tab;
};

function lessonNumber(index: number, lesson: Lesson): string {
  return lesson.id === 'sp' ? 'SP' : String(index + 1).padStart(2, '0');
}

export function Classroom({ courseSlug, courseTitle, cohort, lessons, currentId, content, videoEmbed, tab }: Props) {
  const index = lessons.findIndex((lesson) => lesson.id === currentId);
  const lesson = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const href = (id: string, to: Tab = 'lecture') =>
    `/my/courses/${courseSlug}?lesson=${id}${to === 'materials' ? '&tab=materials' : ''}`;

  const [menuOpen, setMenuOpen] = useState(false);
  const [openMaterial, setOpenMaterial] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const materials = content?.materials ?? [];

  return (
    <div className={`${styles.root} ${menuOpen ? styles.menuOpen : ''}`}>
      <div className={styles.toolbar}>
        <span className={styles.crumb}>{courseTitle}</span>
        <button type="button" className={`${styles.ghost} ${styles.menuButton}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          목차 ☰
        </button>
      </div>

      <div className={styles.workspace}>
        <main className={styles.main}>
          <div className={styles.lessonTitle}>
            <span className={styles.eyebrow}>{lessonNumber(index, lesson)} / LESSON · AINSPIRE {cohort.replace('기', '')}</span>
            <h1>{lesson.title.replace(/^\S+\.\s*/, '')}</h1>
            {lesson.question && <p>{lesson.question}</p>}
          </div>

          <nav className={styles.tabs} aria-label="강의와 강의 자료">
            <Link href={href(currentId)} scroll={false} aria-current={tab === 'lecture' ? 'page' : undefined}>
              강의
            </Link>
            <Link href={href(currentId, 'materials')} scroll={false} aria-current={tab === 'materials' ? 'page' : undefined}>
              강의 자료 <span className={styles.count}>{materials.length}</span>
            </Link>
          </nav>

          {tab === 'lecture' ? (
            <>
              <section className={styles.player} aria-label="강의 영상">
                {videoEmbed ? (
                  <iframe
                    src={videoEmbed}
                    title={lesson.title}
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <>
                    <ScenePlaceholder className={styles.scene} />
                    <div className={styles.sceneLabel}>
                      <span>{lessonNumber(index, lesson)} · {cohort}</span>
                      <strong>{lesson.title.replace(/^\S+\.\s*/, '')}</strong>
                    </div>
                    <span className={styles.sampleLabel}>영상 준비 중</span>
                  </>
                )}
              </section>

              <nav className={styles.lessonNav} aria-label="강의 이동">
                {prev ? <Link href={href(prev.id)}>← {prev.title}</Link> : <span />}
                {next ? <Link href={href(next.id)} className={styles.next}>{next.title} →</Link> : <span />}
              </nav>
            </>
          ) : materials.length > 0 ? (
            <section className={styles.kit}>
              <div className={styles.resources}>
                {materials.map((material, position) => (
                  <button key={material.id} type="button" className={styles.resource} onClick={() => setOpenMaterial(position)}>
                    <span className={styles.resourceNo}>{String(position + 1).padStart(2, '0')}</span>
                    <span className={styles.resourceCopy}>
                      <small>{material.kind}</small>
                      <strong>{material.title}</strong>
                      <span>{material.blurb}</span>
                    </span>
                    <span className={styles.arrow} aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className={styles.pending}>
              <p>이 강의의 자료는 아직 올라오지 않았습니다.</p>
            </section>
          )}
        </main>

        <aside className={styles.curriculum} aria-label="강의 목차">
          <div className={styles.railHead}>
            <span className={styles.eyebrow}>COURSE MAP</span>
            <h2>{courseTitle.replace(/^.*—\s*/, '')}</h2>
          </div>
          <ol className={styles.lessonList}>
            {lessons.map((item, position) => (
              <li key={item.id}>
                <Link
                  href={href(item.id, tab)}
                  className={item.id === currentId ? styles.selected : undefined}
                  aria-current={item.id === currentId ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={styles.num}>{lessonNumber(position, item)}</span>
                  <span>{item.title.replace(/^\S+\.\s*/, '')}</span>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <button type="button" className={styles.scrim} aria-label="목차 닫기" tabIndex={-1} onClick={() => setMenuOpen(false)} />

      {openMaterial !== null && materials[openMaterial] && (
        <MaterialDialog material={materials[openMaterial]} onClose={() => setOpenMaterial(null)} />
      )}
    </div>
  );
}
