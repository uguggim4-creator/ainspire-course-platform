import 'server-only';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkGuide, headingIds, splitSections } from './guide';
import { guideFiles } from './guide-files';
import { isStyled, stripStyle, type TextStyle, type UiStyle } from './text-style';

/**
 * Local guide editor (user request 2026-11-03): edit 2강·3강 guides and leave
 * feedback on a section, on this PC only. Every save rewrites the .md under
 * content/, rebuilds lib/basic-guides.ts and makes a git commit; the operator
 * deploys as usual. Off in any production build and unless CONTENT_EDIT=1.
 */
export { editEnabled } from './edit-enabled';

const web = process.cwd();

export type Feedback = { id: string; anchor: string; quote: string; text: string; at: string; done: boolean };

export const hashOf = (text: string) => createHash('sha256').update(text).digest('hex').slice(0, 16);

export function guideFile(id: string) {
  return guideFiles(web).find((guide) => guide.id === id)?.file ?? null;
}

export function readGuide(id: string) {
  const file = guideFile(id);
  if (!file) return null;
  const markdown = readFileSync(join(web, file), 'utf8').replace(/\r\n/g, '\n');
  return { file, markdown, base: hashOf(markdown) };
}

const feedbackFile = (id: string) => `content/feedback/${id}.json`;

export function readFeedback(id: string): Feedback[] {
  const path = join(web, feedbackFile(id));
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
}

function commit(paths: string[], message: string) {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: web, stdio: 'pipe' });
  git('add', '--', ...paths);
  // Only these paths: other work in progress in the folder stays out of the commit.
  try { git('commit', '-m', message, '--', ...paths); } catch { /* nothing changed */ }
}

export type SaveResult = { ok: true } | { ok: false; errors: string[]; lost?: Feedback[] };

/**
 * Saves a whole guide (section omitted) or one section. Refuses when the file
 * (or that section) changed since the editor opened it: base is the hash of
 * what was opened. Also refuses when checkGuide finds a problem,
 * and, unless force, when a section with open feedback would disappear.
 */
export function saveGuide(id: string, { base, section, text, force }: { base: string; section?: string; text: string; force?: boolean }): SaveResult {
  const current = readGuide(id);
  if (!current) return { ok: false, errors: ['교안 없음'] };
  const changed = { ok: false as const, errors: ['다른 곳에서 내용이 바뀜. 새로고침 후 다시 수정'] };

  let markdown = text.replace(/\r\n/g, '\n');
  if (section) {
    // A section save only conflicts with a change to that same section.
    const sections = splitSections(current.markdown);
    const at = sections.findIndex((item) => item.id === section);
    if (at < 0) return { ok: false, errors: ['구역 없음'] };
    if (hashOf(sections[at].text) !== base) return changed;
    // One blank line before the next heading (and a final line break at the end of the file).
    sections[at] = { id: section, text: `${markdown.replace(/\n+$/, '')}\n` };
    markdown = sections.map((item) => item.text).join('\n');
  } else if (current.base !== base) return changed;

  const errors = checkGuide(markdown);
  if (errors.length) return { ok: false, errors };

  const kept = new Set(['top', ...headingIds(markdown)]);
  const lost = readFeedback(id).filter((item) => !item.done && !kept.has(item.anchor));
  if (lost.length && !force) return { ok: false, errors: [`피드백 ${lost.length}개의 위치가 사라짐`], lost };

  writeFileSync(join(web, current.file), markdown);
  execFileSync(process.execPath, ['scripts/build-basic-guides.mjs'], { cwd: web, stdio: 'pipe' });
  commit([current.file, 'lib/basic-guides.ts'], `교안 수정: ${id}${section ? ` {#${section}}` : ' 전체'}`);
  return { ok: true };
}

export function addFeedback(id: string, anchor: string, text: string) {
  const guide = readGuide(id);
  const section = guide && splitSections(guide.markdown).find((item) => item.id === anchor);
  if (!section || !text.trim()) return false;
  const list = readFeedback(id);
  const next = Math.max(0, ...list.map((item) => Number(item.id.slice(1)) || 0)) + 1;
  // The section's first line goes with it, so the note can still be read if the section is later removed.
  const quote = section.text.split('\n').find((line) => line.trim())?.slice(0, 80) ?? '';
  list.push({ id: `f${next}`, anchor, quote, text: text.trim(), at: new Date().toISOString(), done: false });
  writeFeedback(id, list, `피드백: ${id} {#${anchor}}`);
  return true;
}

export function setFeedbackDone(id: string, feedbackId: string, done: boolean) {
  const list = readFeedback(id);
  const item = list.find((entry) => entry.id === feedbackId);
  if (!item) return false;
  item.done = done;
  writeFeedback(id, list, `피드백 ${done ? '완료' : '다시 열기'}: ${id} ${feedbackId}`);
  return true;
}

function writeFeedback(id: string, list: unknown[], message: string) {
  mkdirSync(join(web, 'content/feedback'), { recursive: true });
  writeFileSync(join(web, feedbackFile(id)), `${JSON.stringify(list, null, 2)}\n`);
  commit([feedbackFile(id)], message);
}

/**
 * What can be edited on the real page (user request 2026-11-05): the page's
 * source, section by section. A guide section is its markdown; a book section
 * is its text fields, the captions of its site images included.
 */
export type EditField = { key: string; label: string; value: string };
export type EditSection = { id: string; base: string; fields: EditField[] };
export type EditTarget = { kind: 'guide' | 'book'; id: string; sections: EditSection[] };

const section = (id: string, fields: EditField[]): EditSection => ({ id, base: hashOf(JSON.stringify(fields)), fields });

const CHAPTER_DIR = 'content/book';
const EXTRAS = `${CHAPTER_DIR}/site-extras.json`;
const chapterFile = (number: string) => `${CHAPTER_DIR}/chapter-${number.padStart(2, '0')}.json`;
const readJson = (file: string) => JSON.parse(readFileSync(join(web, file), 'utf8'));

/* eslint-disable @typescript-eslint/no-explicit-any -- the manuscript's JSON, walked by path */
function bookSections(chapter: any, extras: any): EditSection[] {
  const field = (key: string, label: string, value: unknown): EditField =>
    ({ key, label, value: Array.isArray(value) ? value.join('\n\n') : String(value ?? '') });
  const list: EditSection[] = [section('head', [
    field('title', '제목', chapter.title), field('intro', '소개', chapter.intro), field('outcome', '이 장을 마치면', chapter.outcome),
  ])];
  chapter.sections.forEach((item: any, at: number) => {
    const path = `sections.${at}`;
    const fields = [
      field(`${path}.title`, '제목', item.title), field(`${path}.lead`, '첫 문장', item.lead),
      field(`${path}.paragraphs`, '본문', item.paragraphs), field(`${path}.key`, '강조', item.key),
    ];
    if (item.example) fields.push(field(`${path}.example.title`, '예시 제목', item.example.title), field(`${path}.example.text`, '예시', item.example.text));
    (item.rows ?? []).forEach((row: string[], n: number) => fields.push(field(`${path}.rows.${n}.0`, `표 ${n + 1} 이름`, row[0]), field(`${path}.rows.${n}.1`, `표 ${n + 1} 내용`, row[1])));
    if (item.details) fields.push(field(`${path}.details.title`, '접기 제목', item.details.title), field(`${path}.details.paragraphs`, '접기 본문', item.details.paragraphs));
    // 슬라이드에만 있는 글(작은 제목·비교 칸·사진 설명). blocks 안의 문자열은 원고를 가리키는 이름이라 뺀다.
    const walk = (value: any, at: string) => {
      if (Array.isArray(value)) value.forEach((entry, n) => { if (typeof entry === 'object') walk(entry, `${at}.${n}`); else if (!at.endsWith('.blocks')) fields.push(field(`${at}.${n}`, '슬라이드 글', entry)); });
      else if (value && typeof value === 'object') Object.entries(value).forEach(([name, entry]) => {
        if (typeof entry === 'object') walk(entry, `${at}.${name}`);
        else if (['title', 'label', 'quote', 'text', 'example', 'caption'].includes(name)) fields.push(field(`${at}.${name}`, '슬라이드 글', entry));
      });
    };
    walk(item.slides, `${path}.slides`);
    walk(item.cover, `${path}.cover`);
    extras.add.forEach((extra: any, n: number) => {
      if (extra.chapter === chapter.number && extra.section === item.id) fields.push(field(`why.${n}`, '이미지 설명', extra.why));
    });
    list.push(section(item.id, fields));
  });
  if (chapter.exercise) list.push(section('exercise', [field('exercise.title', '제목', chapter.exercise.title), field('exercise.intro', '소개', chapter.exercise.intro)]));
  if (chapter.bridge) list.push(section('bridge', [field('bridge', '다음 장으로', chapter.bridge)]));
  return list;
}

export function editTargetOf(path: string): EditTarget | null {
  const book = path.match(/^\/my\/library\/book\/(\d{1,2})$/);
  if (book) {
    if (!existsSync(join(web, chapterFile(book[1])))) return null;
    return { kind: 'book', id: book[1], sections: bookSections(readJson(chapterFile(book[1])), readJson(EXTRAS)) };
  }
  const id = path.match(/^\/my\/library\/([^/]+)$/)?.[1];
  const guide = id ? readGuide(id) : null;
  if (!id || !guide) return null;
  return {
    kind: 'guide', id,
    sections: splitSections(guide.markdown).map((item) => ({ id: item.id, base: hashOf(item.text), fields: [{ key: 'text', label: '', value: item.text.replace(/\n+$/, '') }] })),
  };
}

/** Keeps the file's line endings, so a save only shows the lines that changed. */
function writeJson(file: string, data: unknown) {
  const before = readFileSync(join(web, file), 'utf8');
  const eol = before.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(join(web, file), JSON.stringify(data, null, 2).replace(/\n/g, eol) + (before.endsWith('\n') ? eol : ''));
}

/** Saves one section of a book chapter. Only that section's own fields can be written. */
export function saveBookSection(id: string, { base, section: sectionId, values }: { base: string; section: string; values: Record<string, unknown> }): SaveResult {
  if (!/^\d{1,2}$/.test(id) || !existsSync(join(web, chapterFile(id)))) return { ok: false, errors: ['장 없음'] };
  const chapter = readJson(chapterFile(id));
  const extras = readJson(EXTRAS);
  const current = bookSections(chapter, extras).find((item) => item.id === sectionId);
  if (!current) return { ok: false, errors: ['구역 없음'] };
  if (current.base !== base) return { ok: false, errors: ['다른 곳에서 내용이 바뀜. 새로고침 후 다시 수정'] };

  const errors: string[] = [];
  const changed = new Set<string>();
  for (const field of current.fields) {
    const raw = values[field.key];
    if (typeof raw !== 'string') continue;
    const value = raw.replace(/\r\n/g, '\n').trim();
    if (value === field.value) continue;
    if (field.key.startsWith('why.')) {
      extras.add[Number(field.key.slice(4))].why = value;
      changed.add(EXTRAS);
      continue;
    }
    const path = field.key.split('.');
    const name = path.pop() as string;
    const holder = path.reduce((at: any, step) => at[step], chapter);
    if (name === 'paragraphs') holder[name] = value ? value.split(/\n\s*\n/).map((text) => text.trim()).filter((text) => stripStyle(text).trim()) : [];
    else if (value) holder[name] = value;
    else if (['key', 'outcome', 'bridge'].includes(name)) delete holder[name];
    else { errors.push(`${field.label} 비어 있음`); continue; }
    changed.add(chapterFile(id));
  }
  if (errors.length) return { ok: false, errors };
  if (!changed.size) return { ok: true };
  if (changed.has(chapterFile(id))) writeJson(chapterFile(id), chapter);
  if (changed.has(EXTRAS)) writeJson(EXTRAS, extras);
  commit([...changed], `교재 수정: ${id}장 {#${sectionId}}`);
  return { ok: true };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/**
 * Text outside the 교안·교재 body, edited on the real page (user request 2026-11-05):
 * the words are literals in the code, so a save changes them there, every place they
 * appear. Words that are not in the code (a name, a date, data) can't be changed here.
 */
const CODE_DIRS = ['app', 'components', 'lib'];
const NOT_CODE_TEXT = /^(lib\/(basic-guides|edit|edit-enabled|text-style)\.ts|components\/edit\/|app\/edit\/|app\/api\/edit\/)/;
// A comparison or an import uses the same letters but is not text on screen.
const NOT_TEXT_LINE = /===|!==|\bcase\b|^\s*import\b|console\.|^\s*(\*|\/\/|\/\*)/;
const UI_STYLES = 'content/ui-styles.json';

function literalIn(text: string) {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<=['"\`>}]\\s*|^\\s*)${escaped}(?=\\s*(?:['"\`<{]|\\$\\{|$))`, 'g');
}

function scanCode(pattern: RegExp) {
  const found: { file: string; count: number }[] = [];
  for (const dir of CODE_DIRS) {
    for (const name of readdirSync(join(web, dir), { recursive: true, encoding: 'utf8' })) {
      const file = `${dir}/${name.replace(/\\/g, '/')}`;
      if (!/\.tsx?$/.test(file) || NOT_CODE_TEXT.test(file)) continue;
      const count = readFileSync(join(web, file), 'utf8').split('\n')
        .filter((line) => !NOT_TEXT_LINE.test(line)).reduce((sum, line) => sum + (line.match(pattern)?.length ?? 0), 0);
      if (count) found.push({ file, count });
    }
  }
  return found;
}

/**
 * The words as a whole literal; failing that, as part of a longer one, since some
 * screens show one sentence of a longer text. Short words must match whole.
 */
function codeWith(text: string) {
  const none = { pattern: /$^/g, found: [] as { file: string; count: number }[] };
  // Numbers, marks and single English words are too likely to be something else in the code.
  if (!/[가-힣]|[A-Za-z]\s+\S/.test(text)) return none;
  const pattern = literalIn(text);
  const found = scanCode(pattern);
  if (found.length) return { pattern, found };
  if (text.replace(/\s/g, '').length < 6 || !/[가-힣]/.test(text)) return none;
  const inside = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
  return { pattern: inside, found: scanCode(inside) };
}

export const literalCount = (text: string) => codeWith(text).found.reduce((sum, item) => sum + item.count, 0);

export function saveUiText({ from, to, path, selector, style, box }: { from: string; to: string; path: string; selector: string; style: TextStyle; box: boolean }): SaveResult {
  const paths: string[] = [];
  if (to !== from) {
    if (!to.trim() || /['"`<>{}\\\n]/.test(to)) return { ok: false, errors: ['쓸 수 없는 글자: \' " ` < > { } \\'] };
    const { pattern, found } = codeWith(from);
    if (!found.length) return { ok: false, errors: ['코드에 없는 글자'] };
    for (const { file } of found) {
      const lines = readFileSync(join(web, file), 'utf8').split('\n');
      writeFileSync(join(web, file), lines.map((line) => (NOT_TEXT_LINE.test(line) ? line : line.replace(pattern, () => to))).join('\n'));
      paths.push(file);
    }
  }
  if (/[<{}]/.test(selector) || !selector) return { ok: false, errors: ['위치 오류'] };
  const rules: UiStyle[] = readJson(UI_STYLES);
  const others = rules.filter((rule) => rule.path !== path || rule.selector !== selector);
  const next = isStyled(style) ? [...others, { path, selector, ...JSON.parse(JSON.stringify(style)), ...(box ? { box } : {}) }] : others;
  if (JSON.stringify(next) !== JSON.stringify(rules)) {
    writeFileSync(join(web, UI_STYLES), `${JSON.stringify(next, null, 2)}\n`);
    paths.push(UI_STYLES);
  }
  if (paths.length) commit(paths, `화면 글자 수정: ${from.slice(0, 30)}`);
  return { ok: true };
}

/**
 * Notes on any page at phone size (user request 2026-11-04): the mobile layout
 * is reviewed on screen, and each note keeps where it was left so it can be fixed.
 */
export type ScreenNote = { id: string; path: string; selector: string; quote: string; width: number; text: string; at: string; done: boolean };

const SCREEN = 'screen';
const readScreenNotes = () => readFeedback(SCREEN) as unknown as ScreenNote[];

export const screenNotesOf = (path: string) => readScreenNotes().filter((note) => note.path === path);

export function addScreenNote(note: Pick<ScreenNote, 'path' | 'selector' | 'quote' | 'width' | 'text'>) {
  const list = readScreenNotes();
  const next = Math.max(0, ...list.map((item) => Number(item.id.slice(1)) || 0)) + 1;
  list.push({ ...note, id: `s${next}`, at: new Date().toISOString(), done: false });
  writeFeedback(SCREEN, list, `화면 메모: ${note.path}`);
}

export function setScreenNoteDone(noteId: string, done: boolean) {
  const list = readScreenNotes();
  const item = list.find((entry) => entry.id === noteId);
  if (!item) return false;
  item.done = done;
  writeFeedback(SCREEN, list, `화면 메모 ${done ? '완료' : '다시 열기'}: ${noteId}`);
  return true;
}
