'use client';

import { useEffect, useId, useState } from 'react';
import { SIZE_KEY } from '@/lib/read-size';
import styles from './materials.module.css';
import { InlineIcon } from '@/components/frame/Icon';

const SIZES = [{ id: 's', label: '작게' }, { id: 'm', label: '보통' }, { id: 'l', label: '크게' }] as const;

/** 글자 크기 3단계, remembered on this device only. */
export function TextSize() {
  const [size, setSize] = useState('m');
  useEffect(() => {
    setSize(document.documentElement.dataset.readSize ?? 'm');
  }, []);
  const choose = (id: string) => {
    setSize(id);
    const root = document.documentElement;
    if (id === 'm') delete root.dataset.readSize; else root.dataset.readSize = id;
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
  // Closed until asked for (typing on a phone in transit is a burden); open if something is saved.
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey) ?? '';
      setText(saved);
      if (saved) setOpen(true);
    } catch { /* storage blocked */ }
  }, [storageKey]);
  const change = (value: string) => {
    setText(value);
    try { localStorage.setItem(storageKey, value); setState('저장됨 · 이 기기'); } catch { setState('저장 안 됨'); }
  };
  if (!open) return <button type="button" className={styles.noteOpen} onClick={() => { setOpen(true); setAsked(true); }}><InlineIcon name="edit" /> 적어 보기</button>;
  return (
    <>
      <textarea autoFocus={asked} className={styles.noteBox} data-note={label} aria-label={label} placeholder="여기에 적기" rows={2} value={text} onChange={(event) => change(event.target.value)} />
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
