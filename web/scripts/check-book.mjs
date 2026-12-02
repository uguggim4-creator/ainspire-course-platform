/**
 * Checks content/book/chapter-NN.json against its last committed version: the
 * ids that notes, links and pictures hang on must survive an edit. Prints the
 * text size before and after. node scripts/check-book.mjs [NN ...]
 * BOOK_DIR=content/book-directing for 연출편 (2026-12-02: two books). A chapter
 * that has no committed version yet is checked on its own.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const dir = process.env.BOOK_DIR ?? 'content/book';
const course = JSON.parse(readFileSync(`${dir}/course.json`, 'utf8'));
const numbers = process.argv.slice(2).length ? process.argv.slice(2) : Array.from({ length: course.chapters.length }, (_, at) => String(at + 1));
const textOf = (value) => (typeof value === 'string' ? value.length : Array.isArray(value) ? value.reduce((sum, item) => sum + textOf(item), 0) : value && typeof value === 'object' ? Object.values(value).reduce((sum, item) => sum + textOf(item), 0) : 0);
const body = (chapter) => textOf([chapter.intro, chapter.outcome, chapter.bridge, chapter.sections.map(({ title, lead, paragraphs, key, example, rows, details }) => ({ title, lead, paragraphs, key, example: example && { title: example.title, text: example.text }, rows, details })), chapter.exercise?.intro]);
let failed = false;
for (const raw of numbers) {
  const name = `chapter-${raw.padStart(2, '0')}.json`;
  const now = JSON.parse(readFileSync(`${dir}/${name}`, 'utf8'));
  let base;
  try {
    base = JSON.parse(execFileSync('git', ['show', `${process.env.BOOK_BASE ?? 'HEAD'}:web/${dir}/${name}`], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }));
  } catch {
    base = now; // new file: nothing to compare yet
  }
  const errors = [];
  const ids = new Set(now.sections.map((section) => section.id));
  if (ids.size !== now.sections.length) errors.push('절 id 중복');
  for (const key of ['id', 'number', 'title', 'partId']) if (now[key] !== base[key]) errors.push(`${key} 바뀜`);
  const mediaOf = (chapter) => chapter.sections.flatMap((section) => (section.media ?? []).map((item) => item.id)).sort().join();
  if (mediaOf(now) !== mediaOf(base)) errors.push('사진·영상 연결이 바뀜');
  const glossary = new Set((now.glossary ?? []).map((term) => term.id));
  for (const section of now.sections) for (const term of section.terms ?? []) if (!glossary.has(term)) errors.push(`${section.id}: 없는 용어 ${term}`);
  for (const section of base.sections) if (!ids.has(section.id)) console.log(`  ${name}: 뺀 절 ${section.id} ${section.title}`);
  const fieldIds = (chapter) => (chapter.exercise?.fields ?? []).map((field) => field.id).join();
  const checkIds = (chapter) => (chapter.exercise?.checklist ?? []).map((item) => item.id).join();
  if (fieldIds(now) !== fieldIds(base)) errors.push('실습 칸 id가 바뀜');
  if (checkIds(now) !== checkIds(base)) errors.push('확인 항목 id가 바뀜');
  if (JSON.stringify(now.exercise?.storage) !== JSON.stringify(base.exercise?.storage)) errors.push('실습 저장 키가 바뀜');
  console.log(`${name}: 본문 ${body(base)}자 → ${body(now)}자 (${Math.round((body(now) / body(base)) * 100)}%)${errors.length ? `\n  오류: ${errors.join(' / ')}` : ''}`);
  if (errors.length) failed = true;
}
if (failed) process.exit(1);
