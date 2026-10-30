'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lesson } from '@/lib/catalog';
import type { LessonContent } from '@/lib/lesson-content';
import { clock } from '@/lib/video';
import { Icon } from '@/components/frame/Icon';
import { MaterialDialog } from './MaterialDialog';
import { ScenePlaceholder } from './ScenePlaceholder';
import { VimeoPlayer } from './VimeoPlayer';
import styles from './classroom.module.css';

type Tab = 'lecture' | 'materials';

export type ClassroomPart = { id: string; name: string; open: boolean; lessons: Lesson[] };

type Props = {
  courseSlug: string;
  cohort: string;
  parts: ClassroomPart[];
  currentId: string;
  content: LessonContent | null;
  /** Vimeo player URL for this lesson, or null while no video is attached. */
  videoEmbed: string | null;
  tab: Tab;
  imwebHref: string;
  /** 이어서 보기: seconds to start from, or null to start at the beginning. */
  resumeAt: number | null;
};

const short = (title: string) => title.replace(/^\S+\.\s*/, '');
// The title prefix ("1강", "01회", "특강", "과제") is the lesson's own label.
const label = (lesson: Lesson) => lesson.title.match(/^(\S+)\./)?.[1] ?? '';
const num = (lesson: Lesson, position: number) => {
  const prefix = label(lesson);
  if (/^\d/.test(prefix)) return prefix.replace(/\D.*$/, '').padStart(2, '0');
  return prefix === '특강' ? 'SP' : prefix === '과제' ? 'EX' : String(position + 1).padStart(2, '0');
};

/** 2안 classroom: lesson card, 강의/강의 자료 tabs, prev/next across open parts, lesson list by part. */
export function Classroom({ courseSlug, cohort, parts, currentId, content, videoEmbed, tab, imwebHref, resumeAt }: Props) {
  const href = (id: string, to: Tab = 'lecture') => `/my/courses/${courseSlug}?lesson=${id}${to === 'materials' ? '&tab=materials' : ''}`;
  const sequence = parts.filter((part) => part.open).flatMap((part) => part.lessons.map((lesson, position) => ({ part, lesson, position })));
  const at = sequence.findIndex((entry) => entry.lesson.id === currentId);
  const { part, lesson, position } = sequence[at];
  const prev = sequence[at - 1];
  const next = sequence[at + 1];

  const [listOpen, setListOpen] = useState(false);
  const [openMaterial, setOpenMaterial] = useState<number | null>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setListOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const materials = content?.materials ?? [];
  const step = (entry: typeof prev, word: 'prev' | 'next') => entry
    ? <Link className={styles.pill} href={href(entry.lesson.id)}><span>{word === 'prev' && '← '}{entry.part.name} {label(entry.lesson)} · {short(entry.lesson.title)}{word === 'next' && ' →'}</span></Link>
    : <span className={`${styles.pill} ${styles.disabled}`}><span>{word === 'prev' ? '← 이전 강의 없음' : '다음 강의 없음 →'}</span></span>;

  return (
    <div className={`${styles.root} ${listOpen ? styles.listOpen : ''}`}>
      <section className={styles.center}>
        <div className={styles.card}>
          <span className={styles.eyebrow}>{part.name} · {label(lesson)} · {cohort}</span>
          <h1>{short(lesson.title)}</h1>
          {lesson.question && <p className={styles.q}>{lesson.question}</p>}
        </div>

        <nav className={styles.pills} aria-label="강의와 강의 자료">
          <Link href={href(currentId)} scroll={false} aria-current={tab === 'lecture' ? 'page' : undefined}>강의</Link>
          <Link href={href(currentId, 'materials')} scroll={false} aria-current={tab === 'materials' ? 'page' : undefined}>
            강의 자료 <span className={styles.count}>{materials.length}</span>
          </Link>
        </nav>

        {tab === 'lecture' ? (<>
          {videoEmbed && resumeAt && <p className={styles.resume}>지난번 {clock(resumeAt)}까지 봤어요. 그 자리부터 이어서 재생해요.</p>}
          <section className={styles.player} aria-label="강의 영상">
            {videoEmbed ? (
              <VimeoPlayer src={videoEmbed} title={lesson.title} lessonId={lesson.id} resumeAt={resumeAt} />
            ) : (
              <>
                <ScenePlaceholder className={styles.scene} />
                <div className={styles.sceneLabel}>
                  <span>{num(lesson, position)} · {cohort}</span>
                  <strong>{short(lesson.title)}</strong>
                </div>
                <span className={styles.sampleLabel}>영상 준비 중</span>
              </>
            )}
          </section>
        </>) : (
          <section className={styles.card} aria-label="강의 자료">
            {materials.length ? materials.map((material, index) => (
              <div key={material.id} className={styles.mat}>
                <span className={styles.ic}><Icon name="read" /></span>
                <span className={styles.body}>
                  <strong><span className={styles.tag}>{material.kind}</span>{material.title}</strong>
                  <span className={styles.desc}>{material.blurb}</span>
                </span>
                <button type="button" className={styles.go} aria-label={`${material.title} 열기`} onClick={() => setOpenMaterial(index)}><Icon name="arrow" /></button>
              </div>
            )) : <p className={styles.empty}>이 강의 자료는 아직 없어요.</p>}
          </section>
        )}

        <nav className={styles.navRow} aria-label="강의 이동">
          {step(prev, 'prev')}
          <button type="button" className={`${styles.pill} ${styles.listButton}`} aria-expanded={listOpen} onClick={() => setListOpen(true)}>강의 목록</button>
          {step(next, 'next')}
        </nav>
      </section>

      <aside className={styles.toc} aria-label="강의 목록">
        <span className={styles.grip} aria-hidden="true" />
        <div className={styles.tocInner}>
          <h2 className={styles.t}>강의 목록</h2>
          {parts.map((item) => (
            <section key={item.id} className={`${styles.part} ${item.open && item.lessons.length ? '' : styles.locked}`}>
              {item.lessons.length ? (
                <h3>{item.name} <span className={styles.n}>· {item.lessons.length}개</span>
                  {!item.open && <a className={styles.badge} href={imwebHref} target="_blank" rel="noopener">🔒 미포함 · 신청</a>}</h3>
              ) : (
                <h3>{item.name} <span className={`${styles.badge} ${styles.soon}`}>🔒 준비 중</span></h3>
              )}
              <ol>
                {item.lessons.map((entry, index) => (
                  <li key={entry.id}>
                    {item.open ? (
                      <Link href={href(entry.id, tab)} aria-current={entry.id === currentId ? 'true' : undefined} onClick={() => setListOpen(false)}>
                        <span className={styles.num}>{num(entry, index)}</span><span>{short(entry.title)}</span>
                      </Link>
                    ) : (
                      <span><span className={styles.num}>{num(entry, index)}</span><span>{short(entry.title)}</span><span className={styles.sr}> (잠김)</span></span>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </aside>

      <button type="button" className={styles.scrim} aria-label="강의 목록 닫기" tabIndex={-1} onClick={() => setListOpen(false)} />

      {openMaterial !== null && materials[openMaterial] && (
        <MaterialDialog material={materials[openMaterial]} onClose={() => setOpenMaterial(null)} />
      )}
    </div>
  );
}
