'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LAST_READ_KEY } from '@/components/materials/ReadingNav';
import styles from './library.module.css';

/**
 * 강의 자료 tab: one card per part (user request 2026-11-03: 기획편 and 영상
 * 기본편 only, no card per chapter). The card opens the reading page, where the
 * table of contents stays on the left. Locked parts arrive without any href.
 */
export type LibraryLink = { label: string; href?: string };
export type LibraryPart = {
  id: string; name: string; open: boolean;
  kind: string; title: string; subtitle: string; href?: string;
  resume: boolean; extras: LibraryLink[];
};

type Props = { parts: LibraryPart[]; imwebHref: string };

export function LibraryView({ parts, imwebHref }: Props) {
  const [locked, setLocked] = useState<string | null>(null);
  // 이어 읽기: the last textbook place read on this device (saved by ReadingNav).
  const [lastRead, setLastRead] = useState<{ href: string; label: string } | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_READ_KEY) ?? 'null');
      if (saved && typeof saved.href === 'string' && saved.href.startsWith('/my/library/book/')) setLastRead(saved);
    } catch { /* storage blocked or bad value */ }
  }, []);

  if (!parts.length) return <p className={styles.empty}>열린 편이 없어 볼 수 있는 자료가 없어요.</p>;

  return (
    <>
      {parts.map((part) => {
        const resume = part.open && part.resume ? lastRead : null;
        return (
          <section key={part.id} className={`${styles.book} ${part.open ? '' : styles.locked}`} aria-label={part.name}>
            <div>
              <span className={styles.kind}>{part.name} · {part.kind}</span>
              <strong className={styles.bookTitle}>{part.title}</strong>
              {part.subtitle && <span className={styles.blurb}>{part.subtitle}</span>}
              {part.open && part.extras.length > 0 && (
                <span className={styles.extras}>
                  {part.extras.map((extra) => extra.href && <Link key={extra.href} href={extra.href}>{extra.label} →</Link>)}
                </span>
              )}
            </div>
            {part.open && part.href
              ? <div className={styles.bookActions}>
                  {resume && (
                    <Link className={`${styles.primary} ${styles.resume}`} href={resume.href}>
                      <span>이어 읽기 · {resume.label.split(' · ')[0]} →</span>
                      <small>{resume.label.split(' · ').slice(1).join(' · ')}</small>
                    </Link>
                  )}
                  <Link className={resume ? styles.ghost : styles.primary} href={part.href}>처음부터 읽기{resume ? '' : ' →'}</Link>
                </div>
              : <button type="button" className={styles.primary} onClick={() => setLocked(part.name)}>🔒 잠겨 있어요</button>}
          </section>
        );
      })}

      {locked && (
        <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="locked-title"
          onClick={(event) => { if (event.target === event.currentTarget) setLocked(null); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setLocked(null); }}>
          <div className={styles.box}>
            <h3 id="locked-title">🔒 {locked}은 잠겨 있어요</h3>
            <p>아임웹에서 신청하면 바로 열려요.</p>
            <div className={styles.actions}>
              <button type="button" className={styles.ghost} autoFocus onClick={() => setLocked(null)}>닫기</button>
              <a className={styles.primary} href={imwebHref} target="_blank" rel="noopener">아임웹에서 신청</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
