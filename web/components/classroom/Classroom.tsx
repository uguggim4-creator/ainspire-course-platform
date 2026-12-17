'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { classPath, lessonLabel, lessonName, type Lesson } from '@/lib/catalog';
import type { LessonContent } from '@/lib/lesson-content';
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
  /** 영상 아래 본문 링크 (catalog Lesson.links). */
  links?: { label: string; href: string }[];
  tab: Tab;
  imwebHref: string;
  /** 이어서 보기: seconds to start from, or null to start at the beginning. */
  resumeAt: number | null;
  /** No lesson open yet (before 12.18, 사용자 지시 2026-12-15): the next week in the video spot, the list as usual. */
  upcoming?: { week: string; title: string; date: string } | null;
};

const short = (title: string) => lessonName({ title } as Lesson);
const label = lessonLabel;
const num = (lesson: Lesson, position: number) => {
  const prefix = label(lesson);
  if (/^\d/.test(prefix)) return prefix.replace(/\D.*$/, '').padStart(2, '0');
  return prefix === '특강' ? 'SP' : prefix === '과제' ? 'EX' : prefix === '부록' ? '부록' : String(position + 1).padStart(2, '0');
};

/** 2안 classroom: lesson card, video with this lesson's materials beside it, prev/next across open parts, lesson list by part. */
export function Classroom({ cohort, parts, weeks, currentId, videoEmbed, links = [], imwebHref, resumeAt, upcoming }: Props) {
  const href = (id: string) => classPath(id);
  const sequence = parts.filter((part) => part.open).flatMap((part) => part.lessons.map((lesson, position) => ({ part, lesson, position })));
  const at = sequence.findIndex((entry) => entry.lesson.id === currentId);
  const current = at >= 0 ? sequence[at] : null;
  const weekWord = current ? weeks.find((week) => week.partIds.includes(current.part.id))?.name.split(' ')[0] : undefined;
  const prev = sequence[at - 1];
  const next = sequence[at + 1];

  const [listOpen, setListOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setListOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const step = (entry: typeof prev, word: 'prev' | 'next') => entry
    ? <Link className={styles.pill} href={href(entry.lesson.id)}><span>{word === 'prev' && '← '}{entry.part.name} {label(entry.lesson)} · {short(entry.lesson.title)}{word === 'next' && ' →'}</span></Link>
    : <span />;

  return (
    <div className={`${styles.root} ${listOpen ? styles.listOpen : ''}`}>
      <section className={styles.center}>
        {current ? (
        <div className={styles.stage}>
          <div className={styles.watch}>
            {videoEmbed && resumeAt && <p className={styles.resume}>지난 시청 : {clock(resumeAt)}</p>}
            <section className={styles.player} aria-label="강의 영상">
              {videoEmbed ? (
                <VimeoPlayer src={videoEmbed} title={current.lesson.title} lessonId={current.lesson.id} resumeAt={resumeAt} />
              ) : (
                <>
                  <ScenePlaceholder className={styles.scene} />
                  <div className={styles.sceneLabel}>
                    <span>{num(current.lesson, current.position)} · {cohort}</span>
                    <strong>{short(current.lesson.title)}</strong>
                  </div>
                  <span className={styles.sampleLabel}>영상 준비 중</span>
                </>
              )}
            </section>
          </div>

          {/* Title only under the video; the 교안 link box was dropped (사용자 지시 2026-12-15 "아래 교안을 빼고"). */}
          <header className={styles.lessonHead}>
            <span className={styles.eyebrow}>{[weekWord, current.part.name, label(current.lesson)].filter(Boolean).join(' · ')}</span>
            <h1>{short(current.lesson.title)}</h1>
            {links.length > 0 && (
              <ul className={styles.lessonLinks}>
                {links.map((link) => (
                  <li key={link.href}>{link.label} : <a href={link.href} target="_blank" rel="noopener noreferrer">{link.href.replace(/^https?:\/\/(www\.)?/, '')}</a></li>
                ))}
              </ul>
            )}
          </header>
        </div>

        ) : upcoming ? (
          <div className={styles.stage}>
            <section className={styles.player} aria-label="공개 예정">
              <ScenePlaceholder className={styles.scene} />
              <div className={styles.sceneLabel}>
                <span>{upcoming.week} · {cohort}</span>
                <strong>{upcoming.title}</strong>
              </div>
              <span className={styles.sampleLabel}>공개 예정 · {upcoming.date}</span>
            </section>
            <header className={styles.lessonHead}>
              <span className={styles.eyebrow}>{upcoming.week} · 공개 : {upcoming.date}</span>
              <h1>{upcoming.title}</h1>
            </header>
          </div>
        ) : null}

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
