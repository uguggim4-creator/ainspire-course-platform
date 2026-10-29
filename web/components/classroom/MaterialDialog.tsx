'use client';

import { useEffect, useRef } from 'react';
import type { Material } from '@/lib/lesson-content';
import styles from './classroom.module.css';

type Props = { material: Material; onClose: () => void };

/** A안 학습자료: 핵심 개념과 적용 예시를 나란히 비교한다. */
export function MaterialDialog({ material, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // showModal() traps focus, handles Esc and restores focus to the opener on close.
    // No close() in cleanup: it would fire onClose and unmount the dialog when
    // React re-runs effects; removing the element takes it out of the top layer.
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const titleId = `material-${material.id}-title`;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}
    >
      <div className={styles.dialogTop}>
        <button type="button" className={styles.ghost} onClick={() => dialogRef.current?.close()}>닫기 ×</button>
      </div>
      <span className={styles.eyebrow}>{material.kind}</span>
      <h2 id={titleId} className={styles.dialogTitle}>{material.title}</h2>
      <p className={styles.dialogNote}>{material.blurb}</p>

      <div className={styles.article}>
        <section>
          <span className={styles.chapter}>01 / 핵심 개념</span>
          <h3>{material.read.heading}</h3>
          {material.read.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {material.read.quote && <blockquote>{material.read.quote}</blockquote>}
        </section>

        <section>
          <span className={styles.chapter}>02 / 적용 예시</span>
          <h3>{material.observe.heading}</h3>
          <div className={styles.pair}>
            {material.observe.pair.map((item) => (
              <div key={item.label}><b>{item.label}</b><p>{item.detail}</p></div>
            ))}
          </div>
          <p>{material.observe.note}</p>
        </section>
      </div>
    </dialog>
  );
}
