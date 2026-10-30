/**
 * The 5기 course served by this site. Payment and sign-up happen on Imweb
 * (ainspire.co.kr); this site only shows lessons and materials to 5기 buyers.
 *
 * Lesson titles come from the operator's plan (기획강의/5기_기획강의_통합안.md).
 * Add each lesson's Vimeo share link to `video` as the operator provides it.
 */

export type Lesson = {
  id: string;
  title: string;
  question?: string;
  /** Vimeo share link as given by the operator; see lib/video.ts. */
  video?: string;
};

export type Course = {
  courseId: string;
  slug: string;
  title: string;
  cohort: string;
  lessons: Lesson[];
};

export const course: Course = {
  courseId: 'gen5-planning',
  slug: 'gen5-planning',
  title: '5기 기획 강의 — 비전 디렉터의 연출',
  cohort: '5기',
  lessons: [
    // 예시 영상(2026-10-29, 운영자 제공 테스트 영상) — 1강에만. 실제 1강 영상이 오면 교체.
    { id: 'l1', title: '1강. 오퍼레이터에서 비전 디렉터로', question: '누구나 만드는 시대에 왜 내 영상을 봐야 하나?', video: 'https://vimeo.com/1213775307?fl=ip&fe=ec&share=copy' },
    { id: 'l2', title: '2강. 감정을 먼저 설계한다', question: '관객은 영상이 끝났을 때 무엇을 느껴야 하나?' },
    { id: 'l3', title: '3강. 렌즈와 샷, 시선의 권력', question: '같은 장면이 렌즈 하나로 왜 다른 감정이 되나?' },
    { id: 'l4', title: '4강. 빛과 색, 감정의 온도', question: 'AI 이미지는 왜 싸 보이나?' },
    { id: 'l5', title: '5강. 미장센, 공간을 지배하기', question: '무엇을 어디에 둘 것인가?' },
    { id: 'l6', title: '6강. 움직임과 시간', question: '카메라는 왜, 얼마나 빨리 움직이나?' },
    { id: 'l7', title: '7강. 소리와 침묵, 보이지 않는 것', question: '화면 밖과 소리로 어떻게 감정을 키우나?' },
    { id: 'l8', title: '8강. 몽타주와 편집', question: '컷과 컷 사이에서 의미는 어떻게 생기나?' },
    { id: 'l9', title: '9강. 작가가 되는 법', question: '100장 중 1장을 고르는 기준은 무엇인가?' },
    { id: 'sp', title: '특강. 돈이 되는 기획', question: '이 기획력을 어떻게 일로 바꾸나?' },
  ],
};

/**
 * A part (편) is sold on Imweb as a product whose 이용권 adds the buyer to an
 * Imweb member group. Membership of one of `imwebGroups` (siteGroupCode, from
 * GET /member-info/groups) is the only way to open the part on this site.
 * The id doubles as the grant courseId. One group per part for now (operator decision 2026-10-29).
 *
 * 5기 is 1강~9강 plus 시크릿강의, one part each (user decision 2026-10-30).
 * A part with no lessons yet is shown as 준비 중: name and lock only.
 */
export type Part = { id: string; name: string; imwebGroups: string[]; lessonIds: string[] };

export const parts: Part[] = [
  // 아임웹 그룹 "5기 강의 수강생" (2026-10-29 생성).
  { id: course.courseId, name: '1강 기획편', imwebGroups: ['g20261029d88221d84b922'], lessonIds: course.lessons.map((lesson) => lesson.id) },
  // 원본 자료와 아임웹 그룹이 오면 채운다.
  { id: 'gen5-basic', name: '2강 영상 기본편', imwebGroups: [], lessonIds: [] },
  ...[3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `gen5-part${n}`, name: `${n}강`, imwebGroups: [], lessonIds: [] })),
  { id: 'gen5-secret', name: '시크릿강의', imwebGroups: [], lessonIds: [] },
];

/** A part whose lessons are not in yet: shown by name and lock only. */
export const isPreparing = (part: Part) => part.lessonIds.length === 0;

/** Viewing period from the Imweb payment date (user decision 2026-10-29). */
export const VIEW_DAYS = 360;

export const CLASSROOM_PATH = `/my/courses/${course.slug}`;
export const LIBRARY_PATH = '/my/library';

/**
 * Outside links in the left menu. A null link hides its menu item until the
 * operator provides the address.
 */
export const SITE_LINKS: { imweb: string; faq: string | null; ask: string | null; openChat: string | null } = {
  imweb: 'https://www.ainspire.co.kr/',
  faq: null,
  ask: null,
  openChat: null,
};

export function findCourse(slug: string): Course | undefined {
  return slug === course.slug ? course : undefined;
}
