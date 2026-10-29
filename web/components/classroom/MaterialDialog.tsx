'use client';

import { useEffect, useRef, useState } from 'react';
import type { Material } from '@/lib/lesson-content';
import { readLocal, writeLocal } from '@/lib/local-store';
import styles from './classroom.module.css';

type Props = { material: Material; storageKey: string; onClose: () => void };

/** A안 학습자료: 핵심 개념과 적용 예시를 나란히 두고, 아래에서 직접 써본다. */
export function MaterialDialog({ material, storageKey, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState('이 브라우저에만 저장됩니다.');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // showModal() traps focus, handles Esc and restores focus to the opener on close.
    // No close() in cleanup: it would fire onClose and unmount the dialog when
    // React re-runs effects; removing the element takes it out of the top layer.
    if (!dialog.open) dialog.showModal();
    setAnswer(readLocal(`${storageKey}:answer`));
    setChecked(readLocal(`${storageKey}:check`) === 'yes');
  }, [storageKey]);

  const anchor = (id: string) => `material-${material.id}-${id}`;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={anchor('title')}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}
    >
      <div className={styles.dialogTop}>
        <button type="button" className={styles.ghost} onClick={() => dialogRef.current?.close()}>닫기 ×</button>
      </div>
      <span className={styles.eyebrow}>LEARNING KIT / {material.kind}</span>
      <h2 id={anchor('title')} className={styles.dialogTitle}>{material.title}</h2>
      <p className={styles.dialogNote}>{material.blurb}</p>

      <nav className={styles.materialToc} aria-label="자료 목차">
        <a href={`#${anchor('read')}`}>핵심 개념</a>
        <a href={`#${anchor('observe')}`}>적용 예시</a>
        <a href={`#${anchor('practice')}`}>직접 써보기</a>
      </nav>

      <div className={styles.article}>
        <section id={anchor('read')}>
          <span className={styles.chapter}>01 / READ</span>
          <h3>{material.read.heading}</h3>
          {material.read.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {material.read.quote && <blockquote>{material.read.quote}</blockquote>}
        </section>

        <section id={anchor('observe')}>
          <span className={styles.chapter}>02 / OBSERVE</span>
          <h3>{material.observe.heading}</h3>
          <div className={styles.pair}>
            {material.observe.pair.map((item) => (
              <div key={item.label}><b>{item.label}</b><p>{item.detail}</p></div>
            ))}
          </div>
          <p>{material.observe.note}</p>
        </section>

        <section id={anchor('practice')} className={styles.practice}>
          <span className={styles.chapter}>03 / MAKE IT YOURS</span>
          <h3>나의 장면 설계</h3>
          <ul className={styles.tasks}>
            {material.practice.tasks.map((task) => <li key={task}>{task}</li>)}
          </ul>
          <label htmlFor={anchor('answer')}>{material.practice.question}</label>
          <textarea
            id={anchor('answer')}
            value={answer}
            placeholder={material.practice.placeholder}
            onChange={(event) => {
              setAnswer(event.target.value);
              writeLocal(`${storageKey}:answer`, event.target.value);
              setStatus('실습 메모가 저장되었습니다.');
            }}
          />
          <p className={styles.helper}>{material.practice.helper}</p>
          <label className={styles.checkline}>
            <input
              type="checkbox"
              checked={checked}
              onChange={(event) => {
                setChecked(event.target.checked);
                writeLocal(`${storageKey}:check`, event.target.checked ? 'yes' : '');
              }}
            />
            {material.practice.check}
          </label>
          <span className={styles.status} role="status">{status}</span>
        </section>
      </div>
    </dialog>
  );
}
