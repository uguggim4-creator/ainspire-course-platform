'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { UI_STYLES } from '@/components/app/UiStyles';
import type { EditSection, EditTarget, ScreenNote } from '@/lib/edit';
import { formatStyle, parseStyle, stripStyle, TEXT_COLORS, TEXT_FONTS, type TextFont, type TextStyle } from '@/lib/text-style';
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

/** The text node exactly under the pointer, or null over empty space. */
function textAt(x: number, y: number): Text | null {
  const node = document.caretPositionFromPoint?.(x, y)?.offsetNode;
  if (!node || node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return null;
  const range = document.createRange();
  range.selectNodeContents(node);
  const over = [...range.getClientRects()].some((rect) => x >= rect.left - 2 && x <= rect.right + 2 && y >= rect.top - 2 && y <= rect.bottom + 2);
  return over ? node as Text : null;
}

function boxOf(node: Text) {
  const range = document.createRange();
  range.selectNodeContents(node);
  return range.getBoundingClientRect();
}

/** The picture or video under the pointer. An embedded player takes no pointer events while EDIT is on. */
function mediaAt(target: Element, x: number, y: number): Element | null {
  const own = target.closest('img, video, svg');
  if (own) return own;
  return [...document.querySelectorAll('iframe')].find((frame) => {
    const box = frame.getBoundingClientRect();
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
  }) ?? null;
}

/** rgb(1, 2, 3) as #010203, for the colour palette. */
const hexOf = (color: string) => `#${(color.match(/\d+/g) ?? []).slice(0, 3).map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`;

function backgroundOf(start: Element) {
  for (let at: Element | null = start; at; at = at.parentElement) {
    const color = getComputedStyle(at).backgroundColor;
    if (color && color !== 'transparent' && !/,\s*0\)$/.test(color)) return color;
  }
  return 'var(--card)';
}

/** Text outside the 교안·교재 body: the words in the code and the style of their element. */
type UiPiece = { element: Element; node: Text; from: string; path: string; selector: string; style: TextStyle; box: boolean; count: number | null };

/** The page's zoom (site text size): boxes on screen are in zoomed pixels, fixed positions are not. */
const zoomOf = () => parseFloat(getComputedStyle(document.documentElement).zoom) || 1;

const Box = ({ element, number }: { element: Element; number?: number }) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  const zoom = zoomOf();
  return (
    <div className={styles.markBox} style={{ left: left / zoom, top: top / zoom, width: width / zoom, height: height / zoom }}>
      {number !== undefined && <b>{number}</b>}
    </div>
  );
};

/**
 * Local-only editing on the real page (user requests 2026-11-04, 2026-11-05): with
 * EDIT on, a click still does what it does. A double click on any text edits exactly
 * that text where it stands, its words and look: 교안·교재 text in its source, other
 * text in the code and content/ui-styles.json. Tables of the body open their section's
 * source, as does 전체. 저장 writes the files, commits them and refreshes the page.
 * A double click on a picture or video, or the 피드백 button, leaves a note at that
 * spot (content/feedback/screen.json). Empty space does nothing.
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
  const [ui, setUi] = useState<UiPiece | null>(null);
  // The click listener below stays put while the source reloads.
  const sourceRef = useRef(target);
  useEffect(() => { sourceRef.current = target; }, [target]);
  // A click elsewhere must not throw away what is being typed.
  const changed = ui ? words !== ui.from || formatStyle(look) !== formatStyle(ui.style) : piece ? words !== piece.words || formatStyle(look) !== formatStyle(piece.style) : Boolean(section?.fields.some((field) => draft[field.key] !== field.value)) || Boolean(text.trim());
  const changedRef = useRef(changed);
  useEffect(() => { changedRef.current = changed; }, [changed]);

  // 여백 moves the text around the one being edited, so it shows on the page at once.
  const spot = ui?.element ?? piece?.element;
  const shownBefore = ui ? undefined : piece?.style;
  useEffect(() => {
    const element = spot as HTMLElement | undefined;
    if (!element) return;
    const look0 = getComputedStyle(element);
    const place = (name: 'margin-top' | 'margin-bottom', value: number | undefined, saved: number | undefined) => {
      if (value === undefined && saved === undefined) return;
      // Body text keeps its margin on the words inside this block, so only the change is shown here.
      const px = shownBefore ? parseFloat(look0.getPropertyValue(name)) + (value ?? 0) - (saved ?? 0) : value;
      if (px !== undefined) element.style.setProperty(name, `${px}px`, 'important');
    };
    place('margin-top', look.top, shownBefore?.top);
    place('margin-bottom', look.bottom, shownBefore?.bottom);
    redraw((tick) => tick + 1);
    return () => { element.style.removeProperty('margin-top'); element.style.removeProperty('margin-bottom'); };
  }, [spot, shownBefore, look.top, look.bottom]);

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
    setUi(null);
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
      const node = textAt(event.clientX, event.clientY);
      const media = mediaAt(target, event.clientX, event.clientY);
      if (!node && !media) return;
      const found = sectionOf(target, sourceRef.current);
      const line = found && node && !media ? pieceOf(target, found) : null;
      setText('');
      setListOpen(false);
      setPicked(media ?? node?.parentElement ?? target);
      if (media) {
        openSection(null);
      } else if (line) {
        openSection(found);
        setPiece(line); setWords(line.words); setLook(line.style);
      } else if (found && target.closest('table')) {
        openSection(found);
      } else if (node?.parentElement) {
        openSection(null);
        const element = node.parentElement;
        const from = (node.textContent ?? '').trim();
        const selector = selectorOf(element);
        // The page's own div has no fixed number among body's children: the framework adds others.
        const full = selector.startsWith('#') ? selector : `body > ${selector}`.replace(/^body > div:nth-of-type\(\d+\)/, 'body > div');
        const scope = element.closest('nav') ? '*' : location.pathname;
        const rule = UI_STYLES.find((item) => item.selector === full && item.path === scope);
        const style: TextStyle = rule ? { font: rule.font, size: rule.size, line: rule.line, space: rule.space, top: rule.top, bottom: rule.bottom, color: rule.color } : {};
        setUi({ element, node, from, path: scope, selector: full, style, box: Boolean(rule?.box) || getComputedStyle(element).display === 'inline', count: null });
        setWords(from);
        setLook(style);
        void fetch(`${EDIT_API}?literal=${encodeURIComponent(from)}`, { cache: 'no-store' }).then((response) => response.json()).then(({ count }) => {
          setUi((now) => (now?.node === node ? { ...now, count } : now));
        });
      }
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

  async function finish(body: object) {
    setBusy(true);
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

  async function saveSource() {
    if (ui) {
      await finish({ action: 'saveUi', from: ui.from, to: words.trim(), path: ui.path, selector: ui.selector, style: look, box: ui.box && (look.line !== undefined || look.top !== undefined || look.bottom !== undefined) });
      return;
    }
    if (!target || !section) return;
    const values = { ...draft };
    if (piece) {
      const lines = values[piece.key].split('\n');
      lines[piece.line] = `${piece.before}${formatStyle(look)}${words}${piece.after}`;
      values[piece.key] = lines.join('\n');
    }
    const body = target.kind === 'book'
      ? { action: 'saveBook', id: target.id, section: section.id, base: section.base, values }
      : { action: 'save', id: target.id, section: section.id, base: section.base, text: values.text };
    await finish(body);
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
      {on && picked && !piece && !ui && <Box element={picked} />}

      {on && (piece || ui) && (() => {
        const element = (ui ?? piece as Piece).element;
        const { left, top, width, height, bottom } = ui ? boxOf(ui.node) : element.getBoundingClientRect();
        const shown = getComputedStyle(element);
        const base = parseFloat(shown.fontSize);
        // Body text keeps a size relative to its block, so 글자 크기 still applies; other text a fixed one.
        const px = ui ? look.size ?? base : base * (look.size ?? 1);
        const zoom = zoomOf();
        const toolsLeft = -Math.max(0, left + 640 * zoom - window.innerWidth) / zoom;
        const toolsPlace = bottom + 120 * zoom > window.innerHeight ? { bottom: 'calc(100% + 8px)' } : { top: 'calc(100% + 8px)' };
        // The fonts' variables are set on the page, not on this form.
        const lineRatio = Math.round(parseFloat(shown.lineHeight) / base * 100) / 100 || 1.2;
        const spacing = parseFloat(shown.letterSpacing) || 0;
        const field = (label: string, name: 'line' | 'space' | 'top' | 'bottom', value: number, step: number) => (
          <label>{label} <input type="number" step={step} value={value}
            onChange={(event) => setLook({ ...look, [name]: event.target.value === '' ? undefined : Number(event.target.value) })} /></label>
        );
        const family = look.font ? `${shown.getPropertyValue(TEXT_FONTS[look.font].variable)}, sans-serif` : shown.fontFamily;
        return (
          <form className={styles.inline} style={ui ? { left: left / zoom, top: top / zoom } : { left: left / zoom, top: top / zoom, width: width / zoom }} onSubmit={(event) => { event.preventDefault(); void saveSource(); }}>
            <textarea value={words} onChange={(event) => setWords(event.target.value)} autoFocus readOnly={ui?.count === 0}
              onFocus={(event) => event.target.setSelectionRange(words.length, words.length)}
              style={{
                minHeight: height / zoom, fontFamily: family, fontSize: px, fontWeight: shown.fontWeight, lineHeight: look.line ?? lineRatio,
                letterSpacing: look.space !== undefined ? look.space : shown.letterSpacing, color: look.color ?? shown.color, background: backgroundOf(element),
                ...(ui ? { width: 'auto', minWidth: width / zoom + 6, maxWidth: (window.innerWidth - left - 16) / zoom } : {}),
              }} />
            <div className={styles.tools} style={{ left: toolsLeft, ...toolsPlace }}>
            {errors.length > 0 && <ul className={styles.errors}>{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
            <div className={styles.bar}>
              {piece && <button type="button" onClick={() => setPiece(null)}>전체</button>}
              {ui?.count === 0 && <span>데이터 값</span>}
              {ui && (ui.count ?? 0) > 1 && <span>{ui.count}곳</span>}
              <button type="button" onClick={() => openSection(null)}>피드백</button>
              <label>글꼴 <select value={look.font ?? ''} onChange={(event) => setLook({ ...look, font: (event.target.value || undefined) as TextFont | undefined })}>
                <option value="">기본</option>
                {Object.entries(TEXT_FONTS).map(([id, font]) => <option key={id} value={id}>{font.label}</option>)}
              </select></label>
              <label>크기 <input type="number" min={8} max={80} value={Math.round(px)}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (next < 8 || next > 80) return;
                  if (ui) setLook({ ...look, size: next });
                  else setLook({ ...look, size: next === Math.round(base) ? undefined : Math.round(next / base * 1000) / 1000 });
                }} /></label>
              {field('행간', 'line', look.line ?? lineRatio, 0.1)}
              {field('자간', 'space', look.space ?? spacing, 0.1)}
              {field('여백 위', 'top', look.top ?? 0, 1)}
              {field('아래', 'bottom', look.bottom ?? 0, 1)}
              <span className={styles.colors}>색
                <button type="button" className={styles.swatch} aria-label="기본 색" aria-pressed={!look.color} data-none onClick={() => setLook({ ...look, color: undefined })} />
                {TEXT_COLORS.map((color) => (
                  <button key={color.value} type="button" className={styles.swatch} aria-label={color.label} title={color.label} aria-pressed={look.color === color.value}
                    style={{ background: color.value }} onClick={() => setLook({ ...look, color: color.value })} />
                ))}
                <input type="color" aria-label="팔레트" title="팔레트" value={look.color ?? hexOf(shown.color)} onChange={(event) => setLook({ ...look, color: event.target.value })} />
              </span>
              <span className={styles.grow} />
              <button type="button" onClick={close} disabled={busy}>취소</button>
              <button type="submit" className={styles.primary} disabled={busy || !changed}>{busy ? '저장 중' : '저장'}</button>
            </div>
            </div>
          </form>
        );
      })()}

      {on && picked && section && !piece && !ui && (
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
            <button type="button" onClick={() => openSection(null)}>피드백</button>
            <span className={styles.grow} />
            <button type="button" onClick={close} disabled={busy}>취소</button>
            <button type="submit" className={styles.primary} disabled={busy || !changed}>{busy ? '저장 중' : '저장'}</button>
          </div>
        </form>
      )}

      {on && picked && !section && !piece && !ui && (() => {
        const box = picked.getBoundingClientRect();
        const zoom = zoomOf();
        // Under the picture, or over its top when there is no room below.
        const top = box.bottom + 150 * zoom > window.innerHeight ? Math.max(box.top, 0) + 8 * zoom : box.bottom + 8 * zoom;
        const left = Math.min(Math.max(box.left, 8), window.innerWidth - 400 * zoom);
        return (
          <form className={styles.noteForm} style={{ left: left / zoom, top: top / zoom }} onSubmit={(event) => { event.preventDefault(); void save(); }}>
            <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="피드백" rows={3} autoFocus />
            <div className={styles.bar}>
              <span className={styles.grow} />
              <button type="button" onClick={() => { setPicked(null); setText(''); }}>취소</button>
              <button type="submit" className={styles.primary} disabled={!text.trim()}>저장</button>
            </div>
          </form>
        );
      })()}

      {on && listOpen && !picked && (
        <div className={styles.sheet}>
          {notes.length === 0 && <p className={styles.empty}>피드백 없음</p>}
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
        {on && <button type="button" onClick={() => { close(); setListOpen(!listOpen); }}>피드백 {open.length}</button>}
        <button type="button" className={on ? styles.primary : undefined} aria-pressed={on} onClick={() => { setOn(!on); close(); setListOpen(false); }}>EDIT</button>
      </div>
    </div>
  );
}
