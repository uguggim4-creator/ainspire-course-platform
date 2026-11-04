import 'server-only';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkGuide, headingIds, splitSections } from './guide';
import { guideFiles } from './guide-files';

/**
 * Local guide editor (user request 2026-11-03): edit 2강·3강 guides and leave
 * feedback on a section, on this PC only. Every save rewrites the .md under
 * content/, rebuilds lib/basic-guides.ts and makes a git commit; the operator
 * deploys as usual. Off in any production build and unless CONTENT_EDIT=1.
 */
export const editEnabled = () => process.env.NODE_ENV !== 'production' && process.env.CONTENT_EDIT === '1';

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
