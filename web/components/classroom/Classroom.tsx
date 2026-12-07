'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { classPath, lessonLabel, lessonName, materialPath, type Lesson } from '@/lib/catalog';
import { guideSummary } from '@/lib/guide';
import { summaryLines, type LessonContent } from '@/lib/lesson-content';
import { clock } from '@/lib/video';
import { ScenePlaceholder } from './ScenePlaceholder';
import { VimeoPlayer } from './VimeoPlayer';
import styles from './classroom.module.css';
import { InlineIcon } from '@/components/frame/Icon';

type Tab = 'lecture' | 'materials';

export type ClassroomPart = { id: string; name: string; open: boolean; lessons: Lesson[] };
/** One week of the lesson list (1~10주차, 사용자 지시 2026-12-07): its parts in order, and where its 교재 is when it has no videos. */
export type ClassroomWeek = { id: string; name: string; partIds: string[]; libraryHref?: string };

type Props = {
  courseSlug: string;
  cohort: string;
  parts: ClassroomPart[];
  weeks: ClassroomWeek[];
  currentId: string;
  content: LessonContent | null;
  /** 1강: this lesson's book chapter (section titles and its address). */
  book?: { href: string; sections: string[] } | null;
  /** Vimeo player URL for this lesson, or null while no video is attached. */
  videoEmbed: string | null;
  tab: Tab;
  imwebHref: string;
  /** 이어서 보기: seconds to start from, or null to start at the beginning. */
  resumeAt: number | null;
};

const short = (title: string) => lessonName({ title } as Lesson);
const label = lessonLabel;
const num = (lesson: Lesson, position: number) => {
  const prefix = label(lesson);
  if (/^\d/.test(prefix)) return prefix.replace(/\D.*$/, '').padStart(2, '0');
  return prefix === '특강' ? 'SP' : prefix === '과제' ? 'EX' : prefix === '부록' ? '부록' : String(position + 1).padStart(2, '0');
};

/** 2안 classroom: lesson card, video with this lesson's materials beside it, prev/next across open parts, lesson list by part. */
export function Classroom({ courseSlug, cohort, parts, weeks, currentId, content, book, videoEmbed, tab, imwebHref, resumeAt }: Props) {
  const href = (id: string) => classPath(id);
  const sequence = parts.filter((part) => part.open).flatMap((part) => part.lessons.map((lesson, position) => ({ part, lesson, position })));
  const at = sequence.findIndex((entry) => entry.lesson.id === currentId);
  const { part, lesson, position } = sequence[at];
  const weekWord = weeks.find((week) => week.partIds.includes(part.id))?.name.split(' ')[0];
  const prev = sequence[at - 1];
  const next = sequence[at + 1];

  const [listOpen, setListOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setListOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const materials = content?.materials ?? [];
  const guide = content?.guide;
  const step = (entry: typeof prev, word: 'prev' | 'next') => entry
    ? <Link className={styles.pill} href={href(entry.lesson.id)}><span>{word === 'prev' && '← '}{entry.part.name} {label(entry.lesson)} · {short(entry.lesson.title)}{word === 'next' && ' →'}</span></Link>
    : <span />;

  return (
    <div className={`${styles.root} ${listOpen ? styles.listOpen : ''}`}>
      <section className={styles.center}>
        <div className={styles.stage}>
          <div className={styles.watch}>
            {videoEmbed && resumeAt && <p className={styles.resume}>지난 시청 : {clock(resumeAt)}</p>}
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
          </div>

          {/* 영상 보면서: each material as three summary lines; 크게 보기 opens the reading page. */}
          <aside id="materials" className={styles.mats} aria-label="이 강의 자료">
            {/* The lesson's name sits here, small, instead of a title card above the video (user 2026-11-03). */}
            <header className={styles.matsHead}>
              <span className={styles.eyebrow}>{weekWord && `${weekWord} · `}{part.name} · {label(lesson)}</span>
              <h1>{short(lesson.title)}</h1>
              {lesson.question && <p className={styles.q}>{lesson.question}</p>}
            </header>
            {guide && (
              <details className={styles.mat} open>
                <summary><span className={styles.tag}>교안</span><b>{lessonName(lesson)}</b></summary>
                <ul className={styles.sum}>{guideSummary(guide).map((line, at) => <li key={at}>{line}</li>)}</ul>
                <Link className={styles.more} href={materialPath(lesson.id)}>교안 페이지에서 읽기 →</Link>
              </details>
            )}
            {book && (
              <details className={styles.mat} open>
                <summary><span className={styles.tag}>교재</span><b>{lessonName(lesson)}</b></summary>
                <ul className={styles.sum}>{book.sections.map((title) => <li key={title}>{title}</li>)}</ul>
                <Link className={styles.more} href={book.href}>교재에서 읽기 →</Link>
              </details>
            )}
            {guide || book ? null : materials.length ? materials.map((material, index) => (
              <details key={material.id} className={styles.mat} open={index === 0 || tab === 'materials'}>
                <summary><span className={styles.tag}>{material.kind}</span><b>{material.title}</b></summary>
                <ul className={styles.sum}>{summaryLines(material).slice(0, 2).map((line, at) => <li key={at}>{line}</li>)}</ul>
                <Link className={styles.more} href={materialPath(lesson.id, material.id)}>자료 페이지에서 읽기 →</Link>
              </details>
            )) : <p className={styles.empty}>이 강의 자료는 아직 없어요.</p>}
          </aside>
        </div>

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
          {weeks.map((week) => {
            // Each 주차 folds; only the one holding the current lesson starts open (user request 2026-11-03, 주차 2026-12-07).
            const inside = week.partIds.flatMap((id) => parts.filter((item) => item.id === id && item.lessons.length));
            if (!inside.length) {
              return (
                <section key={week.id} className={`${styles.part} ${styles.locked}`}>
                  <h3>{week.name} {week.libraryHref
                    ? <Link className={styles.badge} href={week.libraryHref} onClick={() => setListOpen(false)}>강의 자료</Link>
                    : <span className={`${styles.badge} ${styles.soon}`}><InlineIcon name="lock" /> 공개 예정</span>}</h3>
                </section>
              );
            }
            const count = inside.reduce((sum, item) => sum + item.lessons.length, 0);
            const open = inside.some((item) => item.open);
            return (
              <details key={week.id} className={`${styles.part} ${open ? '' : styles.locked}`} open={inside.some((item) => item.lessons.some((entry) => entry.id === currentId))}>
                <summary>
                  <h3>{week.name} <span className={styles.n}>· {count}개</span>
                    {!open && <a className={styles.badge} href={imwebHref} target="_blank" rel="noopener"><InlineIcon name="lock" /> 미포함 · 신청</a>}</h3>
                </summary>
                {inside.map((item) => (
                  <div key={item.id}>
                    {inside.length > 1 && <h4 className={styles.sub}>{item.name}</h4>}
                    <ol>
                      {item.lessons.map((entry, index) => (
                        <li key={entry.id}>
                          {item.open ? (
                            <Link href={href(entry.id)} aria-current={entry.id === currentId ? 'true' : undefined} onClick={() => setListOpen(false)}>
                              <span className={styles.num}>{num(entry, index)}</span><span>{short(entry.title)}</span>
                            </Link>
                          ) : (
                            <span><span className={styles.num}>{num(entry, index)}</span><span>{short(entry.title)}</span><span className={styles.sr}> (잠김)</span></span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </details>
            );
          })}
        </div>
      </aside>

      <button type="button" className={styles.scrim} aria-label="강의 목록 닫기" tabIndex={-1} onClick={() => setListOpen(false)} />

    </div>
  );
}
