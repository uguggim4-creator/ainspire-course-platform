'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { EditSection, EditTarget, ScreenNote } from '@/lib/edit';
import { formatStyle, parseStyle, stripStyle, TEXT_FONTS, type TextFont, type TextStyle } from '@/lib/text-style';
import styles from './edit.module.css';

const OWN = '[data-screen-notes]';
const API = '/api/edit/screen';
const EDIT_API = '/api/edit';
const ENTERED = 'gen5:edit';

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

/** The section of the page's source that holds the element, if the page has one. */
function sectionOf(element: Element, target: EditTarget | null): EditSection | null {
  if (!target || !element.closest('article')) return null;
  const byId = (id: string) => target.sections.find((item) => item.id === id) ?? null;
  const marked = element.closest('[data-edit]')?.getAttribute('data-edit');
  if (marked) return byId(marked);
  if (!element.closest('section')) return null;
  let found: EditSection | null = null;
  for (const heading of document.querySelectorAll('article h2[id], article h3[id]')) {
    if (heading.contains(element) || heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) found = byId(heading.id) ?? found;
  }
  return found ?? target.sections[0];
}

/** A source line: its markup around the words shown on the page. */
const LINE = /^(#{1,3} |\s*- \[ \] |\s*- |\d+\. |※\s*|(?:✅|⚠️?|💡)\s*|> [^|]*\| )?(.*?)(\s*\{#[a-z0-9-]+\})?$/u;
const plain = (text: string) => stripStyle(text).replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, '');

type Piece = { element: Element; key: string; line: number; before: string; style: TextStyle; words: string; after: string };

/** The one source line the clicked text comes from, to edit it where it stands. */
function pieceOf(start: Element, section: EditSection): Piece | null {
  if (start.closest('img, video, svg')) return null;
  for (let element: Element | null = start; element && !element.matches('article, section, header'); element = element.parentElement) {
    // The block around the words: its box and its size, not those of the saved style.
    if (element.matches('[data-styled]')) continue;
    const shown = plain((element as HTMLElement).innerText ?? '');
    if (!shown) continue;
    let best: Piece | null = null;
    let length = 0;
    for (const field of section.fields) {
      field.value.split('\n').forEach((line, at) => {
        const [, before = '', source = '', after = ''] = line.match(LINE) ?? [];
        const { style, text: words } = parseStyle(source);
        const size = plain(words).length;
        // A little more on the page than in the line: a hidden label or the AI image mark.
        if (size > length && size >= shown.length * 0.7 && shown.includes(plain(words))) {
          best = { element: element as Element, key: field.key, line: at, before, style, words, after };
          length = size;
        }
      });
    }
    if (best) return best;
  }
  return null;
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
 * Local-only editing on the real page (user requests 2026-11-04, 2026-11-05): with
 * EDIT on, a click still does what it does. A double click picks: 교안 or 교재 text is
 * edited where it stands, words, font and size;
 * what is not one source line (an image, a table) opens its section's source, as
 * does 전체. 저장 writes the file, commits it and refreshes the page. Anything else,
 * or 메모, leaves a note with the page and the element.
 * Rendered by the root layout only when lib/edit-enabled.ts editEnabled().
 */
export function ScreenNotes() {
  const path = usePathname();
  const router = useRouter();
  // Only a tab that came through the /edit address shows EDIT, and it starts on.
  const [entered, setEntered] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (path.startsWith('/edit')) sessionStorage.setItem(ENTERED, '1');
    if (!entered && sessionStorage.getItem(ENTERED)) { setEntered(true); setOn(true); }
    if (path === '/edit') router.replace('/my');
  }, [path, entered, router]);
  const [notes, setNotes] = useState<ScreenNote[]>([]);
  const [picked, setPicked] = useState<Element | null>(null);
  const [text, setText] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const [, redraw] = useState(0);
  const [target, setTarget] = useState<EditTarget | null>(null);
  const [section, setSection] = useState<EditSection | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [piece, setPiece] = useState<Piece | null>(null);
  const [words, setWords] = useState('');
  const [look, setLook] = useState<TextStyle>({});
  // The click listener below stays put while the source reloads.
  const sourceRef = useRef(target);
  useEffect(() => { sourceRef.current = target; }, [target]);
  // A click elsewhere must not throw away what is being typed.
  const changed = piece ? words !== piece.words || look.font !== piece.style.font || look.size !== piece.style.size : Boolean(section?.fields.some((field) => draft[field.key] !== field.value)) || Boolean(text.trim());
  const changedRef = useRef(changed);
  useEffect(() => { changedRef.current = changed; }, [changed]);

  const load = useCallback(async () => {
    const response = await fetch(`${API}?path=${encodeURIComponent(path)}`, { cache: 'no-store' });
    if (response.ok) setNotes(await response.json());
  }, [path]);

  const loadTarget = useCallback(async () => {
    const response = await fetch(`${EDIT_API}?path=${encodeURIComponent(path)}`, { cache: 'no-store' });
    if (response.ok) setTarget(await response.json());
  }, [path]);

  useEffect(() => { if (on) { void load(); void loadTarget(); } }, [on, load, loadTarget]);

  const openSection = (next: EditSection | null) => {
    setSection(next);
    setDraft(Object.fromEntries((next?.fields ?? []).map((field) => [field.key, field.value])));
    setPiece(null);
    setErrors([]);
    setSaved(false);
  };
  const close = () => { setPicked(null); setText(''); openSection(null); };

  useEffect(() => {
    if (!on) return;
    // A click waits to see if it is half of a double click, then goes through as usual.
    let waiting: ReturnType<typeof setTimeout> | undefined;
    let passing = false;
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      if (passing || target.closest(OWN)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      clearTimeout(waiting);
      if (event.detail > 1 || changedRef.current) return;
      waiting = setTimeout(() => {
        passing = true;
        target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        passing = false;
      }, 250);
    };
    const pick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest(OWN)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      clearTimeout(waiting);
      if (changedRef.current) return;
      window.getSelection()?.removeAllRanges();
      setPicked(target);
      setText('');
      setListOpen(false);
      const found = sectionOf(target, sourceRef.current);
      openSection(found);
      const line = found && pieceOf(target, found);
      if (line) { setPiece(line); setWords(line.words); setLook(line.style); }
    };
    const move = () => redraw((tick) => tick + 1);
    document.addEventListener('click', click, true);
    document.addEventListener('dblclick', pick, true);
    window.addEventListener('scroll', move, true);
    window.addEventListener('resize', move);
    return () => {
      clearTimeout(waiting);
      document.removeEventListener('click', click, true);
      document.removeEventListener('dblclick', pick, true);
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

  async function saveSource() {
    if (!target || !section) return;
    setBusy(true);
    const values = { ...draft };
    if (piece) {
      const lines = values[piece.key].split('\n');
      lines[piece.line] = `${piece.before}${formatStyle(look)}${words}${piece.after}`;
      values[piece.key] = lines.join('\n');
    }
    const body = target.kind === 'book'
      ? { action: 'saveBook', id: target.id, section: section.id, base: section.base, values }
      : { action: 'save', id: target.id, section: section.id, base: section.base, text: values.text };
    const result = await fetch(EDIT_API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then((response) => response.json() as Promise<{ ok: boolean; errors?: string[] }>)
      .catch(() => ({ ok: false, errors: ['서버 응답 없음'] }));
    setBusy(false);
    if (!result.ok) { setErrors(result.errors ?? ['저장 실패']); return; }
    await loadTarget();
    close();
    setSaved(true);
    router.refresh();
  }

  if (!entered) return null;

  const open = notes.filter((note) => !note.done);

  return (
    <div data-screen-notes className={styles.screenNotes}>
      {on && <style>{'iframe { pointer-events: none; }'}</style>}
      {on && open.map((note, at) => {
        const element = find(note.selector);
        return element ? <Box key={note.id} element={element} number={at + 1} /> : null;
      })}
      {on && picked && !piece && <Box element={picked} />}

      {on && piece && (() => {
        const { left, top, width, height } = piece.element.getBoundingClientRect();
        const shown = getComputedStyle(piece.element);
        const base = parseFloat(shown.fontSize);
        // The fonts' variables are set on the reading page, not on this form.
        const family = look.font ? `${shown.getPropertyValue(look.font === 'read' ? '--font-read' : '--font-site')}, sans-serif` : shown.fontFamily;
        return (
          <form className={styles.inline} style={{ left, top, width }} onSubmit={(event) => { event.preventDefault(); void saveSource(); }}>
            <textarea value={words} onChange={(event) => setWords(event.target.value)} autoFocus
              onFocus={(event) => event.target.setSelectionRange(words.length, words.length)}
              style={{ minHeight: height, fontFamily: family, fontSize: base * (look.size ?? 1), fontWeight: shown.fontWeight, lineHeight: parseFloat(shown.lineHeight) / base || undefined, letterSpacing: shown.letterSpacing, color: shown.color }} />
            {errors.length > 0 && <ul className={styles.errors}>{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
            <div className={styles.bar}>
              <button type="button" onClick={() => setPiece(null)}>전체</button>
              <button type="button" onClick={() => openSection(null)}>메모</button>
              <label>글꼴 <select value={look.font ?? ''} onChange={(event) => setLook({ ...look, font: (event.target.value || undefined) as TextFont | undefined })}>
                <option value="">기본</option>
                {Object.entries(TEXT_FONTS).map(([id, font]) => <option key={id} value={id}>{font.label}</option>)}
              </select></label>
              <label>크기 <input type="number" min={8} max={80} value={Math.round(base * (look.size ?? 1))}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (next >= 8 && next <= 80) setLook({ ...look, size: next === Math.round(base) ? undefined : Math.round(next / base * 1000) / 1000 });
                }} /></label>
              <span className={styles.grow} />
              <button type="button" onClick={close} disabled={busy}>취소</button>
              <button type="submit" className={styles.primary} disabled={busy || !changed}>{busy ? '저장 중' : '저장'}</button>
            </div>
          </form>
        );
      })()}

      {on && picked && section && !piece && (
        <form className={styles.sheet} onSubmit={(event) => { event.preventDefault(); void saveSource(); }}>
          {section.fields.map((field) => (
            <label key={field.key} className={styles.field}>
              {field.label && <span>{field.label}</span>}
              <textarea value={draft[field.key] ?? ''} onChange={(event) => setDraft({ ...draft, [field.key]: event.target.value })}
                rows={Math.max(field.label ? 1 : 6, Math.min(24, (draft[field.key] ?? '').split('\n').length + Math.floor((draft[field.key] ?? '').length / 45)))} />
            </label>
          ))}
          {errors.length > 0 && <ul className={styles.errors}>{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
          <div className={styles.bar}>
            <button type="button" onClick={() => openSection(null)}>메모</button>
            <span className={styles.grow} />
            <button type="button" onClick={close} disabled={busy}>취소</button>
            <button type="submit" className={styles.primary} disabled={busy || !changed}>{busy ? '저장 중' : '저장'}</button>
          </div>
        </form>
      )}

      {on && picked && !section && !piece && (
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
        {saved && <span className={styles.saved}>저장됨</span>}
        {on && <button type="button" onClick={() => { close(); setListOpen(!listOpen); }}>메모 {open.length}</button>}
        <button type="button" className={on ? styles.primary : undefined} aria-pressed={on} onClick={() => { setOn(!on); close(); setListOpen(false); }}>EDIT</button>
      </div>
    </div>
  );
}
