import type { DocNavGroup, OutlineItem } from '@/components/materials/ReadingLayout';
import { bookChapterPath, type BookKey } from './book';
import { course, lessonLabel, lessonName, materialPath, parts, type Lesson } from './catalog';
import type { Guide } from './guide';
import { getLessonContent } from './lesson-content';
import { stripStyle } from './text-style';
import { textbookContents } from './textbook';

/** Normalizes "1장", "10장", "부록", "특강." into a uniform two-digit or short badge ("01", "10", "부록", "특강"). */
export function formatNavBadge(raw: string): string {
  const cleaned = raw.replace(/\.$/, '').trim();
  const numMatch = cleaned.match(/^(\d+)[장강회]?$/);
  if (numMatch) return numMatch[1].padStart(2, '0');
  return cleaned;
}

/** Normalizes TOC title punctuation (e.g., "따라 하기: Image" -> "따라 하기 · Image"). */
export function cleanTocTitle(raw: string): string {
  return stripStyle(raw).replace(/:\s+/g, ' · ').trim();
}

function computeNumericRange(badges: (string | undefined)[]): string | undefined {
  const nums = badges.filter((b): b is string => Boolean(b && /^\d+$/.test(b)));
  if (nums.length < 2) return undefined;
  return `${nums[0]}–${nums[nums.length - 1]}`;
}

/** Builds a uniform left-rail DocNavGroup for a list of lessons (2강·3강 교안, etc.). */
export function buildLessonDocGroups(
  lessons: Lesson[],
  currentId: string,
  hrefOf: (id: string) => string,
  label = '교안',
): DocNavGroup[] {
  const items = lessons.map((lesson, idx) => {
    const raw = lessonLabel(lesson);
    const badge = raw ? formatNavBadge(raw) : String(idx + 1).padStart(2, '0');
    const chipLabel = raw ? raw.replace(/\.$/, '') : `${idx + 1}장`;
    return {
      id: lesson.id,
      badge,
      chipLabel,
      title: cleanTocTitle(lessonName(lesson)),
      href: hrefOf(lesson.id),
      current: lesson.id === currentId,
    };
  });

  return [
    {
      label,
      range: computeNumericRange(items.map((item) => item.badge)),
      accent: true,
      items,
    },
  ];
}

/**
 * Shared left-rail navigation for all 1강 기획편 reading pages
 * (both /my/library/book/[chapter] and /my/library/l1..sp),
 * clearly separated into "AI 기획" (01–04) and "AI 연출" (05–10).
 */
export async function loadPlanningDocGroups(active: { chapter?: number; lessonId?: string }, key: BookKey = 'plan'): Promise<DocNavGroup[]> {
  const contents = await textbookContents(key);
  const chapters = contents?.chapters ?? [];
  const planningIds = new Set(parts.find((part) => part.id === course.courseId)?.lessonIds ?? []);
  const lessonMaterials = course.lessons.filter(
    (lesson) => planningIds.has(lesson.id) && (getLessonContent(course.courseId, lesson.id)?.materials.length ?? 0) > 0,
  );

  // Group chapters in order by their phase (AI 기획 / AI 연출)
  const groups: DocNavGroup[] = [];
  for (const item of chapters) {
    const phase = item.part || '교재';
    let group = groups.find((g) => g.label === phase);
    if (!group) {
      group = { label: phase, accent: true, items: [] };
      groups.push(group);
    }
    group.items.push({
      id: `ch-${item.number}`,
      badge: String(item.number).padStart(2, '0'),
      chipLabel: `${item.number}장`,
      title: cleanTocTitle(item.title),
      href: bookChapterPath(item.number, undefined, key),
      current: active.chapter === item.number,
    });
  }
  for (const group of groups) {
    group.range = computeNumericRange(group.items.map((item) => item.badge));
  }

  if (key === 'plan' && lessonMaterials.length > 0) {
    groups.push({
      label: '영상별 자료',
      foldWhenInactive: true,
      items: lessonMaterials.map((lesson, idx) => {
        const raw = lessonLabel(lesson);
        return {
          id: lesson.id,
          badge: raw ? formatNavBadge(raw) : String(idx + 1).padStart(2, '0'),
          chipLabel: raw ? raw.replace(/\.$/, '') : cleanTocTitle(lessonName(lesson)),
          title: cleanTocTitle(lessonName(lesson)),
          href: materialPath(lesson.id),
          current: active.lessonId === lesson.id,
        };
      }),
    });
  }

  return groups;
}

/** Builds a numbered right-rail outline from a parsed Guide (2강·3강 교안). */
export function buildGuideOutline(guide: Guide): OutlineItem[] {
  const items: OutlineItem[] = [];
  for (const block of guide.blocks) {
    if (block.t === 'h2') {
      items.push({
        id: block.id,
        badge: String(items.length + 1).padStart(2, '0'),
        label: cleanTocTitle(block.text),
        sub: [],
      });
    } else if (block.t === 'h3' && items.length > 0) {
      items[items.length - 1].sub!.push({
        id: block.id,
        label: cleanTocTitle(block.text),
      });
    }
  }
  return items;
}
