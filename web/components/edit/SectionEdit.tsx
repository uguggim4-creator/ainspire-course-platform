'use client';

import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import type { Feedback } from '@/lib/edit';
import styles from './edit.module.css';

async function post(body: object) {
  const response = await fetch('/api/edit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return response.json() as Promise<{ ok: boolean; errors?: string[]; lost?: Feedback[] }>;
}

/**
 * One section of a guide in the local editor: the preview, 수정 (the section's
 * markdown), and 피드백 notes left on it. section omitted = the whole guide.
 */
export function SectionEdit({ lessonId, section, base, text, feedback, label, children }: {
  lessonId: string; section?: string; base: string; text: string; feedback: Feedback[]; label?: string; children?: ReactNode;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [errors, setErrors] = useState<string[]>([]);
  const [lost, setLost] = useState<Feedback[]>([]);
  const [busy, setBusy] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [note, setNote] = useState('');
  const open = feedback.filter((item) => !item.done).length;

  const run = async (body: object) => {
    setBusy(true);
    const result = await post({ id: lessonId, ...body }).catch(() => ({ ok: false, errors: ['서버 응답 없음'] }));
    setBusy(false);
    if (result.ok) router.refresh();
    return result;
  };

  const save = async (force = false) => {
    const result = await run({ action: 'save', section, base, text: draft, force });
    setErrors(result.ok ? [] : result.errors ?? ['저장 실패']);
    setLost(result.ok ? [] : 'lost' in result ? result.lost ?? [] : []);
    if (result.ok) setEditing(false);
  };

  const start = () => { setDraft(text); setErrors([]); setLost([]); setEditing(true); };

  return (
    <div className={styles.block} data-open={open > 0 || undefined}>
      <div className={styles.bar}>
        {label && <span className={styles.label}>{label}</span>}
        {section && <code className={styles.anchor}>#{section}</code>}
        <span className={styles.grow} />
        {!editing && <button type="button" onClick={start}>수정</button>}
        {section !== undefined && (
          <button type="button" onClick={() => setNotesOpen(!notesOpen)} aria-expanded={notesOpen}>
            피드백{feedback.length > 0 && ` ${open}/${feedback.length}`}
          </button>
        )}
      </div>

      {editing ? (
        <div className={styles.editor}>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={Math.min(40, Math.max(6, draft.split('\n').length + 1))} spellCheck={false} />
          {errors.length > 0 && <ul className={styles.errors}>{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
          {lost.length > 0 && (
            <ul className={styles.errors}>
              {lost.map((item) => <li key={item.id}>{item.text}</li>)}
              <li><button type="button" disabled={busy} onClick={() => save(true)}>그래도 저장</button></li>
            </ul>
          )}
          <div className={styles.bar}>
            <span className={styles.grow} />
            <button type="button" onClick={() => setEditing(false)} disabled={busy}>취소</button>
            <button type="button" className={styles.primary} onClick={() => save()} disabled={busy || draft === text}>{busy ? '저장 중' : '저장'}</button>
          </div>
        </div>
      ) : children}

      {notesOpen && section !== undefined && (
        <div className={styles.notes}>
          {feedback.map((item) => (
            <label key={item.id} className={styles.note} data-done={item.done || undefined}>
              <input type="checkbox" checked={item.done} disabled={busy} onChange={() => run({ action: 'done', feedback: item.id, done: !item.done })} />
              <span>{item.text}</span>
              <time>{item.at.slice(5, 10).replace('-', '.')}</time>
            </label>
          ))}
          <form className={styles.bar} onSubmit={async (event) => {
            event.preventDefault();
            if ((await run({ action: 'feedback', anchor: section, text: note })).ok) setNote('');
          }}>
            <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="피드백" />
            <button type="submit" disabled={busy || !note.trim()}>추가</button>
          </form>
        </div>
      )}
    </div>
  );
}
