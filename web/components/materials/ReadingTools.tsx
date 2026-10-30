'use client';

import { useEffect, useId, useState } from 'react';
import styles from './materials.module.css';

/** Readability round 3. Key of the saved text size; read before paint by SIZE_SCRIPT. */
const SIZE_KEY = 'gen5:read-size';
const SIZES = [{ id: 's', label: '작게' }, { id: 'm', label: '보통' }, { id: 'l', label: '크게' }] as const;

/**
 * Runs inside the reading container before React hydrates, so the saved size is
 * there on first paint (no jump). The container needs suppressHydrationWarning.
 */
export const SIZE_SCRIPT = `try{var s=localStorage.getItem('${SIZE_KEY}');if(s==='s'||s==='l')document.currentScript.parentElement.dataset.size=s}catch(e){}`;

/** 글자 크기 3단계, remembered on this device only. */
export function TextSize() {
  const [size, setSize] = useState('m');
  useEffect(() => {
    // The inline script only runs on a full page load; client-side moves apply it here.
    const host = document.querySelector<HTMLElement>('[data-reading]');
    let saved = 'm';
    try { saved = localStorage.getItem(SIZE_KEY) ?? 'm'; } catch { /* storage blocked */ }
    if (host && (saved === 's' || saved === 'l')) host.dataset.size = saved;
    setSize(host?.dataset.size ?? 'm');
  }, []);
  const choose = (id: string) => {
    setSize(id);
    const host = document.querySelector<HTMLElement>('[data-reading]');
    if (host) { if (id === 'm') delete host.dataset.size; else host.dataset.size = id; }
    try { localStorage.setItem(SIZE_KEY, id); } catch { /* not saved */ }
  };
  return (
    <div className={styles.size} role="group" aria-label="글자 크기">
      <span className={styles.sizeLabel} aria-hidden="true">글자</span>
      {SIZES.map((item) => (
        <button key={item.id} type="button" aria-pressed={size === item.id} aria-label={`글자 ${item.label}`} title={`글자 ${item.label}`} onClick={() => choose(item.id)}>가</button>
      ))}
    </div>
  );
}

export type TermInfo = { id: string; term: string; definition: string; caution?: string };

/** 용어 칩: the meaning opens right below the chips instead of jumping to the glossary. */
export function TermChips({ terms }: { terms: TermInfo[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const panelId = useId();
  const current = terms.find((term) => term.id === open);
  return (
    <div className={styles.termBox}>
      <p className={styles.terms}>
        <span>용어 <small>눌러서 뜻 보기</small></span> {terms.map((term) => (
          <button key={term.id} type="button" aria-expanded={open === term.id} aria-controls={panelId} onClick={() => setOpen(open === term.id ? null : term.id)}>{term.term}</button>
        ))}
      </p>
      <p id={panelId} className={styles.termOpen} role="note" aria-live="polite" aria-atomic="true" hidden={!current}>
        {current && <><b>{current.term}</b> {current.definition}{current.caution && <small>주의: {current.caution}</small>}</>}
      </p>
    </div>
  );
}

/** 실습 메모: a writing box per exercise item, saved on this device only. */
export function Note({ storageKey, label }: { storageKey: string; label: string }) {
  const [text, setText] = useState('');
  const [state, setState] = useState('');
  useEffect(() => {
    try { setText(localStorage.getItem(storageKey) ?? ''); } catch { /* storage blocked */ }
  }, [storageKey]);
  const change = (value: string) => {
    setText(value);
    try { localStorage.setItem(storageKey, value); setState('저장됨 · 이 기기'); } catch { setState('저장 안 됨'); }
  };
  return (
    <>
      <textarea className={styles.noteBox} data-note={label} aria-label={label} placeholder="여기에 적기" rows={2} value={text} onChange={(event) => change(event.target.value)} />
      <span className={styles.saved} aria-live="polite">{state}</span>
    </>
  );
}

/** 내 메모 복사: every note of this exercise as text, to move it to another device. */
export function CopyNotes() {
  const [done, setDone] = useState(false);
  const copy = async () => {
    const notes = [...document.querySelectorAll<HTMLTextAreaElement>('textarea[data-note]')]
      .filter((box) => box.value.trim())
      .map((box) => `${box.dataset.note?.replace(/ 적기$/, '')}: ${box.value.trim()}`);
    try { await navigator.clipboard.writeText(notes.join('\n')); setDone(true); } catch { setDone(false); }
  };
  return <button type="button" className={`${styles.pill} ${styles.copy}`} onClick={copy}>{done ? '복사했어요' : '내 메모 복사'}</button>;
}
