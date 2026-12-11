import 'server-only';
import { bookChapterPath, loadChapter, slideWords, type BookKey } from '@/lib/book';
import { course, DIRECTING_PART_ID, materialPath, parts } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { isTopicGroup, type Block } from '@/lib/guide';
import { stripStyle } from '@/lib/text-style';

/**
 * 챗봇이 읽는 자료. 화면과 같은 불러오기(loadChapter, getLessonContent)로 원고를 그때그때 읽으므로,
 * 교재 장이나 교안이 새로 추가돼도 따로 등록하지 않고 바로 연결된다.
 *
 * 자료 이름(ref): `book:plan:3`(1강 기획편 3장), `book:direct:2`(연출편 2장), `guide:g2`(교안 레슨 id).
 */
export type ChatSection = { id: string; title: string; href: string; text: string };
export type ChatMaterial = { ref: string; title: string; partId: string; sections: ChatSection[] };

const BOOK_PART: Record<BookKey, { partId: string; name: string }> = {
  plan: { partId: course.courseId, name: '기획편' },
  direct: { partId: DIRECTING_PART_ID, name: '연출편' },
};

const clean = (text: string) => stripStyle(text).replace(/\s+\n/g, '\n').trim();

/**
 * 대시보드 질문 창용: 이 회원에게 열린 강의의 교재·교안 전체를 절마다 짧게(제목 + 앞부분) 묶는다.
 * 답은 짧게 하고 자세한 내용은 그 절 링크로 보낸다. 열린 강의만 넣으므로 권한 밖 내용은 들어가지 않는다.
 */
const SUMMARY = 220;
export async function loadHomeMaterial(openPartIds: string[]): Promise<ChatMaterial> {
  const sections: ChatSection[] = [];
  const short = (text: string) => (text.length > SUMMARY ? `${text.slice(0, SUMMARY)}…` : text);
  for (const key of Object.keys(BOOK_PART) as BookKey[]) {
    if (!openPartIds.includes(BOOK_PART[key].partId)) continue;
    for (let number = 1; number <= 40; number++) {
      const material = await bookMaterial(`book:${key}:${number}`, key, number);
      if (!material) break;
      for (const section of material.sections) sections.push({ ...section, title: `${BOOK_PART[key].name} ${number}장 · ${section.title}`, text: short(section.text) });
    }
  }
  for (const part of parts) {
    if (!openPartIds.includes(part.id) || part.id === course.courseId || part.id === DIRECTING_PART_ID) continue;
    for (const lessonId of part.lessonIds) {
      const material = guideMaterial(`guide:${lessonId}`, lessonId);
      if (!material) continue;
      for (const section of material.sections) sections.push({ ...section, title: `${material.title} · ${section.title}`, text: short(section.text) });
    }
  }
  return { ref: 'home', title: 'AInspire 5기 강의 자료 전체 (절마다 앞부분만)', partId: '', sections };
}

export async function loadChatMaterial(ref: string): Promise<ChatMaterial | null> {
  const book = /^book:(plan|direct):(\d{1,2})$/.exec(ref);
  if (book) return bookMaterial(ref, book[1] as BookKey, Number(book[2]));
  const guide = /^guide:([\w-]{1,40})$/.exec(ref);
  if (guide) return guideMaterial(ref, guide[1]);
  return null;
}

async function bookMaterial(ref: string, key: BookKey, number: number): Promise<ChatMaterial | null> {
  const chapter = await loadChapter(number, key);
  if (!chapter) return null;
  const sections: ChatSection[] = chapter.sections.map((section) => {
    const parts = [
      section.lead,
      ...section.paragraphs,
      section.key ? `핵심: ${section.key}` : '',
      ...(section.rows ?? []).map((row) => row.join(' — ')),
      section.example ? `${section.example.title}: ${section.example.text}` : '',
      ...(section.details ? [section.details.title, ...section.details.paragraphs] : []),
      ...slideWords(section),
      ...(section.figure ? [`도식: ${section.figure.alt}`] : []),
      ...(section.notes ?? []).map((note) => `주석: ${note}`),
    ];
    return { id: section.id, title: clean(section.title), href: bookChapterPath(number, section.id, key), text: clean(parts.filter(Boolean).join('\n')) };
  });
  if (chapter.exercise) {
    const ex = chapter.exercise;
    sections.push({
      id: 'exercise',
      title: `실습: ${clean(ex.title)}`,
      href: bookChapterPath(number, 'exercise', key),
      text: clean([ex.intro, ...ex.fields.map((field) => [field.label, field.help, field.example ? `예: ${field.example}` : ''].filter(Boolean).join(' / '))].join('\n')),
    });
  }
  if (chapter.glossary?.length) {
    sections.push({
      id: 'glossary',
      title: '핵심 용어',
      href: bookChapterPath(number, 'glossary', key),
      text: clean(chapter.glossary.map((term) => `${term.term}: ${term.definition}`).join('\n')),
    });
  }
  return { ref, title: `${BOOK_PART[key].name} ${number}장 ${clean(chapter.title)}`, partId: BOOK_PART[key].partId, sections };
}

function blockText(block: Block): string {
  switch (block.t) {
    case 'p': case 'note': return block.text;
    case 'call': return block.text;
    case 'ol': case 'ul': return block.items.map((item) => [`- ${item.text}`, ...item.sub.map((sub) => `  - ${sub}`)].join('\n')).join('\n');
    case 'checks': return block.items.map((item) => `- ${item}`).join('\n');
    case 'table': return [block.head, ...block.rows].map((row) => row.join(' | ')).join('\n');
    case 'code': return `${block.label}:\n${block.text}`;
    case 'fig': case 'shot': case 'video': return block.caption ? `그림: ${block.caption}` : '';
    case 'slides': return `${block.small ? '첨부 이미지' : '그림 비교'}: ${block.items.map((item) => item.label).join(', ')}${block.caption ? ` — ${block.caption}` : ''}`;
    default: return '';
  }
}

function guideMaterial(ref: string, lessonId: string): ChatMaterial | null {
  const lesson = course.lessons.find((item) => item.id === lessonId);
  const guide = getLessonContent(course.courseId, lessonId)?.guide;
  const part = parts.find((item) => item.lessonIds.includes(lessonId));
  if (!lesson || !guide || !part) return null;
  const sections: ChatSection[] = [];
  let current: ChatSection = { id: '', title: clean(guide.title), href: materialPath(lessonId), text: '' };
  let group = ''; // the ## title while its ### topics are sections of their own
  for (const [at, block] of guide.blocks.entries()) {
    if (block.t === 'h2') {
      const next = guide.blocks.findIndex((other, n) => n > at && other.t === 'h2');
      group = isTopicGroup(guide.blocks.slice(at + 1, next < 0 ? undefined : next)) ? `${clean(block.text)} · ` : '';
    }
    if (block.t === 'h2' || (block.t === 'h3' && group)) {
      if (current.text.trim()) sections.push(current);
      current = { id: block.id, title: `${block.t === 'h3' ? group : ''}${clean(block.text)}`, href: `${materialPath(lessonId)}#${block.id}`, text: '' };
      continue;
    }
    const text = block.t === 'h3' ? `## ${block.text}` : blockText(block);
    if (text) current.text += `${clean(text)}\n`;
  }
  if (current.text.trim()) sections.push(current);
  return { ref, title: `${part.name} · ${clean(guide.title)}`, partId: part.id, sections: sections.map((section) => ({ ...section, text: section.text.trim() })) };
}
