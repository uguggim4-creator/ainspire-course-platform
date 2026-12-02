import 'server-only';
import { bookChapterPath, loadChapter, type BookKey } from '@/lib/book';
import { course, DIRECTING_PART_ID, materialPath, parts } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import type { Block } from '@/lib/guide';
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
  plan: { partId: course.courseId, name: '1강 기획편' },
  direct: { partId: DIRECTING_PART_ID, name: '연출편' },
};

const clean = (text: string) => stripStyle(text).replace(/\s+\n/g, '\n').trim();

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
    case 'slides': return `그림 비교: ${block.items.map((item) => item.label).join(', ')}${block.caption ? ` — ${block.caption}` : ''}`;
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
  for (const block of guide.blocks) {
    if (block.t === 'h2') {
      if (current.text.trim()) sections.push(current);
      current = { id: block.id, title: clean(block.text), href: `${materialPath(lessonId)}#${block.id}`, text: '' };
      continue;
    }
    const text = block.t === 'h3' ? `## ${block.text}` : blockText(block);
    if (text) current.text += `${clean(text)}\n`;
  }
  if (current.text.trim()) sections.push(current);
  return { ref, title: `${part.name} · ${clean(guide.title)}`, partId: part.id, sections: sections.map((section) => ({ ...section, text: section.text.trim() })) };
}
