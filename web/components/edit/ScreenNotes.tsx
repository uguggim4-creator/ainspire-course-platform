'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import type { ScreenNote } from '@/lib/edit';
import styles from './edit.module.css';

const OWN = '[data-screen-notes]';
const API = '/api/edit/screen';

/** A path to the element that survives a reload: from the nearest id, then position among same tags. */
function selectorOf(element: Element): string {
  const parts: string[] = [];
  for (let at: Element | null = element; at && at !== document.body; at = at.parentElement) {
    if (at.id) { parts.unshift(`#${CSS.escape(at.id)}`); break; }
    const tag = at.tagName.toLowerCase();
    const same = at.parentElement ? [...at.parentElement.children].filter((item) => item.tagName === at!.tagName) : [];
    parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(at) + 1})` : tag);
  }
  return parts.join(' > ');
}

function quoteOf(element: Element): string {
  const text = element.getAttribute('alt') ?? element.getAttribute('aria-label') ?? (element as HTMLElement).innerText ?? '';
  return text.replace(/\s+/g, ' ').trim().slice(0, 80) || element.tagName.toLowerCase();
}

function find(selector: string) {
  try { return selector ? document.querySelector(selector) : null; } catch { return null; }
}

const Box = ({ element, number }: { element: Element; number?: number }) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return (
    <div className={styles.markBox} style={{ left, top, width, height }}>
      {number !== undefined && <b>{number}</b>}
    </div>
  );
};

/**
 * Local-only review of the phone layout (user request 2026-11-04): EDIT turns
 * tapping into picking, and a note is saved with the page and the element.
 * Rendered by the root layout only when lib/edit.ts editEnabled(); shown at phone width.
 */
export function ScreenNotes() {
  const path = usePathname();
  const [on, setOn] = useState(false);
  const [notes, setNotes] = useState<ScreenNote[]>([]);
  const [picked, setPicked] = useState<Element | null>(null);
  const [text, setText] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const [, redraw] = useState(0);

  const load = useCallback(async () => {
    const response = await fetch(`${API}?path=${encodeURIComponent(path)}`, { cache: 'no-store' });
    if (response.ok) setNotes(await response.json());
  }, [path]);

  useEffect(() => { if (on) void load(); }, [on, load]);

  useEffect(() => {
    if (!on) return;
    // Tapping picks an element instead of following a link or opening a fold.
    const pick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest(OWN)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setPicked(target);
      setListOpen(false);
    };
    const move = () => redraw((tick) => tick + 1);
    document.addEventListener('click', pick, true);
    window.addEventListener('scroll', move, true);
    window.addEventListener('resize', move);
    return () => {
      document.removeEventListener('click', pick, true);
      window.removeEventListener('scroll', move, true);
      window.removeEventListener('resize', move);
    };
  }, [on]);

  async function send(body: object) {
    await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    await load();
  }

  async function save() {
    if (!picked || !text.trim()) return;
    await send({ action: 'add', path, selector: selectorOf(picked), quote: quoteOf(picked), width: window.innerWidth, text });
    setPicked(null);
    setText('');
  }

  const open = notes.filter((note) => !note.done);

  return (
    <div data-screen-notes className={styles.screenNotes}>
      {on && <style>{'iframe { pointer-events: none; }'}</style>}
      {on && open.map((note, at) => {
        const element = find(note.selector);
        return element ? <Box key={note.id} element={element} number={at + 1} /> : null;
      })}
      {on && picked && <Box element={picked} />}

      {on && picked && (
        <form className={styles.sheet} onSubmit={(event) => { event.preventDefault(); void save(); }}>
          <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="메모" rows={3} autoFocus />
          <div className={styles.bar}>
            <span className={styles.grow} />
            <button type="button" onClick={() => { setPicked(null); setText(''); }}>취소</button>
            <button type="submit" className={styles.primary} disabled={!text.trim()}>저장</button>
          </div>
        </form>
      )}

      {on && listOpen && !picked && (
        <div className={styles.sheet}>
          {notes.length === 0 && <p className={styles.empty}>메모 없음</p>}
          {notes.map((note) => {
            const element = find(note.selector);
            return (
              <div key={note.id} className={styles.sheetNote} data-done={note.done || undefined}>
                <button type="button" className={styles.sheetText} onClick={() => element?.scrollIntoView({ block: 'center' })}>
                  {!note.done && <b>{open.indexOf(note) + 1}</b>} {note.text}
                  {!element && <small>위치 사라짐</small>}
                </button>
                <button type="button" onClick={() => void send({ action: 'done', id: note.id, done: !note.done })}>{note.done ? '다시 열기' : '완료'}</button>
              </div>
            );
          })}
        </div>
      )}

      <div className={styles.dock}>
        {on && <button type="button" onClick={() => { setPicked(null); setText(''); setListOpen(!listOpen); }}>메모 {open.length}</button>}
        <button type="button" className={on ? styles.primary : undefined} aria-pressed={on} onClick={() => { setOn(!on); setPicked(null); setText(''); setListOpen(false); }}>EDIT</button>
      </div>
    </div>
  );
}
