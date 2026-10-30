'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LAST_READ_KEY } from '@/components/materials/ReadingNav';
import { Icon } from '@/components/frame/Icon';
import styles from './library.module.css';

/**
 * 강의 자료 tab (spec from the interpreter session, 2026-10-29): part chips and
 * a card list. Locked parts arrive without any href, only titles and blurbs.
 */
export type LibraryCard = { key: string; kind: string; title: string; blurb: string; label: string; href?: string; external?: boolean };
export type LibraryBook = { title: string; subtitle: string; chapterCount: number; href?: string };
export type LibraryPart = { id: string; name: string; open: boolean; book: LibraryBook | null; chapters: LibraryCard[]; lessons: LibraryCard[] };

type Props = { parts: LibraryPart[]; imwebHref: string };

export function LibraryView({ parts, imwebHref }: Props) {
  // Parts with no material get no chip; a new part's chip appears once it has some.
  const shown = parts.filter((part) => part.book || part.chapters.length || part.lessons.length);
  const [filter, setFilter] = useState<string>('all');
  const [locked, setLocked] = useState<string | null>(null);
  // 이어 읽기: the last textbook place read on this device (saved by ReadingNav).
  const [lastRead, setLastRead] = useState<{ href: string; label: string } | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LAST_READ_KEY) ?? 'null');
      if (saved && typeof saved.href === 'string' && saved.href.startsWith('/my/library/book/')) setLastRead(saved);
    } catch { /* storage blocked or bad value */ }
  }, []);
  const visible = filter === 'all' ? shown : shown.filter((part) => part.id === filter);

  const card = (item: LibraryCard, part: LibraryPart) => {
    const body = (
      <>
        <span className={styles.ic} aria-hidden="true"><Icon name={part.open ? 'read' : 'lock'} /></span>
        <span className={styles.kind}>{item.kind}</span>
        <strong className={styles.title}>{item.title}</strong>
        <span className={styles.blurb}>{item.blurb}</span>
        <span className={styles.label}>{item.label}</span>
        <span className={styles.arrow} aria-hidden="true">{item.external ? '↗' : '→'}</span>
      </>
    );
    if (!part.open || !item.href) {
      return <button key={item.key} type="button" className={`${styles.card} ${styles.locked}`} onClick={() => setLocked(part.name)}>{body}<span className={styles.sr}> (잠김)</span></button>;
    }
    return item.external
      ? <a key={item.key} className={styles.card} href={item.href} target="_blank" rel="noopener">{body}<span className={styles.sr}> (새 창)</span></a>
      : <Link key={item.key} className={styles.card} href={item.href}>{body}</Link>;
  };

  if (!shown.length) return <p className={styles.empty}>열린 편이 없어 볼 수 있는 자료가 없어요.</p>;

  return (
    <>
      <div className={styles.chips} role="group" aria-label="편">
        <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>전체</button>
        {shown.map((part) => (
          <button key={part.id} type="button" aria-pressed={filter === part.id} onClick={() => setFilter(part.id)}>
            {!part.open && <span aria-hidden="true">🔒 </span>}{part.name}{!part.open && <span className={styles.sr}> (잠김)</span>}
          </button>
        ))}
      </div>

      {visible.map((part) => (
        <section key={part.id} className={styles.part} aria-label={part.name}>
          {filter === 'all' && shown.length > 1 && <h2 className={styles.partName}>{part.name}</h2>}
          {part.book && (
            <div className={`${styles.book} ${part.open ? '' : styles.locked}`}>
              <div>
                <span className={styles.kind}>교재 · {part.book.chapterCount}장</span>
                <strong className={styles.bookTitle}>{part.book.title}</strong>
                {part.book.subtitle && <span className={styles.blurb}>{part.book.subtitle}</span>}
              </div>
              {part.open && part.book.href
                ? <div className={styles.bookActions}>
                    {lastRead && (
                      <Link className={`${styles.primary} ${styles.resume}`} href={lastRead.href}>
                        <span>이어 읽기 · {lastRead.label.split(' · ')[0]} →</span>
                        <small>{lastRead.label.split(' · ').slice(1).join(' · ')}</small>
                      </Link>
                    )}
                    <Link className={lastRead ? styles.ghost : styles.primary} href={part.book.href}>처음부터 읽기{lastRead ? '' : ' →'}</Link>
                  </div>
                : <button type="button" className={styles.primary} onClick={() => setLocked(part.name)}>🔒 잠겨 있어요</button>}
            </div>
          )}
          {part.chapters.length > 0 && <><h3 className={styles.sub}>교재</h3><div className={styles.grid}>{part.chapters.map((item) => card(item, part))}</div></>}
          {part.lessons.length > 0 && <><h3 className={styles.sub}>강별 자료</h3><div className={styles.grid}>{part.lessons.map((item) => card(item, part))}</div></>}
        </section>
      ))}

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
