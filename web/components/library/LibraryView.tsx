'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LAST_READ_KEY } from '@/components/materials/ReadingNav';
import { Icon, InlineIcon } from '@/components/frame/Icon';
import styles from './library.module.css';

/**
 * 강의 자료 tab: one card per part (user request 2026-11-03: 기획편 and 영상
 * 기본편 only, no card per chapter), laid out like the reference the user gave
 * (cosmos.so 1821845841 for the page, the "Fluent Dark UI" projects dashboard for
 * the card's proportions and type sizes): part list on the left; each card has an
 * icon, a title, two short lines, a progress bar when there is one and a footer.
 * The card opens the reading page, whose table of contents stays on the left.
 * Locked parts arrive without any href.
 */
export type LibraryPart = {
  id: string; name: string; open: boolean;
  kind: string; title: string; subtitle: string; href?: string;
  resume: boolean; tone: 'violet' | 'teal';
  /** Two short lines under the title. */
  points: string[];
  /** Chapters in the book, for the reading progress bar (기획편). */
  total?: number;
};

type Props = { parts: LibraryPart[]; imwebHref: string };

export function LibraryView({ parts, imwebHref }: Props) {
  const [filter, setFilter] = useState('all');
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
  const visible = filter === 'all' ? parts : parts.filter((part) => part.id === filter);

  return (
    <div className={styles.layout}>
      <nav className={styles.topics} aria-label="편">
        <span className={styles.topicsLabel}>편</span>
        {[{ id: 'all', name: '전체' }, ...parts].map((item) => (
          <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.name}</button>
        ))}
      </nav>

      <div className={styles.grid}>
        {visible.map((part) => {
          // 기획편: the card goes back to the last place read on this device, if any.
          const resume = part.open && part.resume ? lastRead : null;
          const href = resume?.href ?? part.href;
          // Progress = the chapter last read on this device out of all chapters.
          const chapter = resume ? Number(resume.href.match(/\/book\/(\d+)/)?.[1] ?? 0) : 0;
          const percent = part.total && chapter ? Math.round((chapter / part.total) * 100) : null;
          const body = (
            <>
              <span className={styles.cardTop} aria-hidden="true">
                <span className={`${styles.ic} ${styles[part.tone]}`}><Icon name={part.open ? 'read' : 'lock'} /></span>
                <span className={styles.more}>···</span>
              </span>
              <strong className={styles.title}>{part.title}</strong>
              <span className={styles.points}>{part.points.map((point) => <span key={point}>{point}</span>)}</span>
              {percent !== null && (
                <span className={styles.progress}>
                  <span className={styles.percent}>{percent}%</span>
                  <span className={styles.track}><span style={{ width: `${percent}%` }} /></span>
                </span>
              )}
              <span className={styles.foot}>
                <span className={`${styles.tag} ${styles[part.tone]}`}>{part.name}</span>
                <span className={styles.footText}>{resume ? `이어 읽기 · ${resume.label.split(' · ')[0]}` : part.kind}</span>
              </span>
            </>
          );
          return part.open && href
            ? <Link key={part.id} className={styles.card} href={href} title={part.subtitle}>{body}</Link>
            : <button key={part.id} type="button" className={`${styles.card} ${styles.locked}`} onClick={() => setLocked(part.name)}>{body}<span className={styles.sr}> (잠김)</span></button>;
        })}
      </div>

      {locked && (
        <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="locked-title"
          onClick={(event) => { if (event.target === event.currentTarget) setLocked(null); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setLocked(null); }}>
          <div className={styles.box}>
            <h3 id="locked-title"><InlineIcon name="lock" /> {locked}은 잠겨 있어요</h3>
            <p>아임웹에서 신청하면 바로 열려요.</p>
            <div className={styles.actions}>
              <button type="button" className={styles.ghost} autoFocus onClick={() => setLocked(null)}>닫기</button>
              <a className={styles.primary} href={imwebHref} target="_blank" rel="noopener">아임웹에서 신청</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
