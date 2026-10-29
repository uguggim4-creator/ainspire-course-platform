'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lesson } from '@/lib/catalog';
import type { LessonContent } from '@/lib/lesson-content';
import { readLocal, writeLocal } from '@/lib/local-store';
import { MaterialDialog } from './MaterialDialog';
import { ScenePlaceholder } from './ScenePlaceholder';
import styles from './classroom.module.css';

type Props = {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  cohort: string;
  lessons: Lesson[];
  currentId: string;
  content: LessonContent | null;
  accessLabel: string;
  storageScope: string;
};

function lessonNumber(index: number, lesson: Lesson): string {
  return lesson.id === 'sp' ? 'SP' : String(index + 1).padStart(2, '0');
}

export function Classroom({
  courseSlug, courseTitle, cohort, lessons, currentId, content, accessLabel, storageScope,
}: Props) {
  const index = lessons.findIndex((lesson) => lesson.id === currentId);
  const lesson = lessons[index];
  const prev = lessons[index - 1];
  const next = lessons[index + 1];
  const href = (id: string) => `/my/courses/${courseSlug}?lesson=${id}`;
  const key = (name: string) => `${storageScope}:${name}`;

  const [focus, setFocus] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [note, setNote] = useState('');
  const [noteStatus, setNoteStatus] = useState('');
  const [query, setQuery] = useState('');
  const [openMaterial, setOpenMaterial] = useState<number | null>(null);
  const [toast, setToast] = useState('');

  // Local study state is read after mount so server and client HTML match.
  useEffect(() => {
    setDone(new Set(lessons.filter((item) => readLocal(key(`done:${item.id}`))).map((item) => item.id)));
    const saved = readLocal(key(`note:${currentId}`));
    setNote(saved);
    setNoteStatus(saved ? '저장된 메모를 불러왔습니다.' : '아직 작성한 메모가 없습니다.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageScope, currentId]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      if (openMaterial === null) setFocus(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openMaterial]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const isDone = done.has(currentId);
  const toggleDone = () => {
    const nextDone = new Set(done);
    if (isDone) nextDone.delete(currentId); else nextDone.add(currentId);
    writeLocal(key(`done:${currentId}`), isDone ? '' : 'yes');
    setDone(nextDone);
  };

  const materials = content?.materials ?? [];
  const term = query.trim();
  const visible = materials
    .map((material, position) => ({ material, position }))
    .filter(({ material }) => !term || [material.kind, material.title, material.blurb].join(' ').includes(term));

  return (
    <div className={`${styles.root} ${focus ? styles.focus : ''} ${menuOpen ? styles.menuOpen : ''}`}>
      <div className={styles.toolbar}>
        <span className={styles.crumb}>{cohort} · {courseTitle}</span>
        <div className={styles.toolbarActions}>
          <span className={styles.progress}>{done.size}/{lessons.length} 완료</span>
          {focus ? (
            <button type="button" className={styles.ghost} onClick={() => setFocus(false)}>집중 모드 끄기</button>
          ) : (
            <button type="button" className={`${styles.ghost} ${styles.menuButton}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              전체 목차 ☰
            </button>
          )}
        </div>
      </div>

      <div className={styles.workspace}>
        <main className={styles.main}>
          <div className={styles.lessonTitle}>
            <div>
              <span className={styles.eyebrow}>{lessonNumber(index, lesson)} / LESSON · AINSPIRE {cohort.replace('기', '')}</span>
              <h1>{lesson.title.replace(/^\S+\.\s*/, '')}</h1>
              {lesson.question && <p>{lesson.question}</p>}
            </div>
            <button type="button" className={`${styles.done} ${isDone ? styles.checked : ''}`} aria-pressed={isDone} onClick={toggleDone}>
              {isDone ? '✓ 학습 완료' : '학습 완료 표시'}
            </button>
          </div>

          <section className={styles.player} aria-label="강의 영상">
            <ScenePlaceholder className={styles.scene} />
            <div className={styles.sceneLabel}>
              <span>{lessonNumber(index, lesson)} · {cohort}</span>
              <strong>{content ? '빛이 바뀌면,\n이야기도 바뀐다.' : lesson.title}</strong>
            </div>
            <span className={styles.sampleLabel}>영상 연결 전</span>
            <button type="button" className={styles.play} aria-label="재생" onClick={() => setToast('영상 서비스가 연결되면 이곳에서 재생됩니다.')}>▶</button>
            <div className={styles.controls}>
              <span>00:00</span>
              <div className={styles.track}><i /></div>
              <span>{accessLabel}</span>
              <button type="button" className={styles.expand} aria-pressed={focus} aria-label={focus ? '집중 모드 끄기' : '집중 모드'} onClick={() => setFocus(!focus)}>⛶</button>
            </div>
          </section>

          <nav className={styles.lessonNav} aria-label="강의 이동">
            {prev ? <Link href={href(prev.id)}>← {prev.title}</Link> : <span />}
            {next ? <Link href={href(next.id)} className={styles.next}>{next.title} →</Link> : <span />}
          </nav>

          {content ? (
            <>
              <section className={styles.summary}>
                <span className={styles.eyebrow}>TODAY&apos;S QUESTION</span>
                <h2>{content.question.heading}</h2>
                <p>{content.question.body}</p>
                <div className={styles.concepts}>
                  {content.concepts.map((concept) => (
                    <div key={concept.label}><b>{concept.label}</b><span>{concept.detail}</span></div>
                  ))}
                </div>
              </section>

              <section className={styles.kit} id="learning-kit">
                <div className={styles.kitHead}>
                  <div>
                    <span className={styles.eyebrow}>LEARNING KIT</span>
                    <h2>오늘의 학습자료</h2>
                    <p>개념을 읽고, 직접 써보고, 내 장면으로 남겨보세요.</p>
                  </div>
                  <label className={styles.search}>
                    자료 검색
                    <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="예: 빛, 실습" />
                  </label>
                </div>
                <div className={styles.resources}>
                  {visible.map(({ material, position }) => (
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
                {visible.length === 0 && <p className={styles.empty}>검색 결과가 없습니다. 다른 단어로 찾아보세요.</p>}
              </section>
            </>
          ) : (
            <section className={styles.pending}>
              <span className={styles.eyebrow}>LEARNING KIT</span>
              <h2>이 강의의 학습자료를 준비하고 있습니다</h2>
              <p>교안과 실습 자료가 올라오면 이곳에 표시됩니다.</p>
            </section>
          )}

          <section className={styles.notes}>
            <h2>나의 연출 노트</h2>
            <p>지금 떠오른 생각을 적어두세요. 이 브라우저에만 저장됩니다.</p>
            <label htmlFor="lesson-note">장면을 보며 발견한 것</label>
            <textarea
              id="lesson-note"
              value={note}
              placeholder="예: 창문 쪽 빛은 얼굴의 절반만 드러낸다."
              onChange={(event) => {
                setNote(event.target.value);
                writeLocal(key(`note:${currentId}`), event.target.value);
                setNoteStatus('메모가 저장되었습니다.');
              }}
            />
            <span className={styles.status} role="status">{noteStatus}</span>
          </section>
        </main>

        <aside className={styles.curriculum} aria-label="강의 목차">
          <div className={styles.railHead}>
            <span className={styles.eyebrow}>COURSE MAP</span>
            <h2>{courseTitle.replace(/^.*—\s*/, '')}</h2>
            <p>{cohort} · 총 {lessons.length}개 주제</p>
          </div>
          <ol className={styles.lessonList}>
            {lessons.map((item, position) => (
              <li key={item.id}>
                <Link
                  href={href(item.id)}
                  className={item.id === currentId ? styles.selected : undefined}
                  aria-current={item.id === currentId ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={styles.num}>{lessonNumber(position, item)}</span>
                  <span>{item.title.replace(/^\S+\.\s*/, '')}</span>
                  {done.has(item.id) && <span className={styles.tick} aria-label="완료">✓</span>}
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <button type="button" className={styles.scrim} aria-label="목차 닫기" tabIndex={-1} onClick={() => setMenuOpen(false)} />

      {openMaterial !== null && materials[openMaterial] && (
        <MaterialDialog
          material={materials[openMaterial]}
          storageKey={key(`practice:${currentId}:${materials[openMaterial].id}`)}
          onClose={() => setOpenMaterial(null)}
        />
      )}
      {toast && <div className={styles.toast} role="status">{toast}</div>}
    </div>
  );
}
