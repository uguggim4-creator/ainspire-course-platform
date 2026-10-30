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
    // 2강 영상 기본편 (골자: 영상기본편/5기_영상기본편_골자.md, 2026-10-30 확정).
    { id: 'b1', title: '01회. 작업 흐름 한눈에 보기', question: '기획한 장면은 어떤 순서로 영상이 되나?' },
    { id: 'b2', title: '02회. 이미지 프롬프트의 기본', question: '원하는 장면을 한 장으로 어떻게 정확히 시키나?' },
    { id: 'b3', title: '03회. 같은 인물, 같은 장소 유지하기', question: '컷마다 얼굴과 공간이 바뀌지 않게 하려면?' },
    { id: 'b4', title: '04회. 컷 리스트와 스토리보드', question: '장면을 몇 컷으로, 어떤 순서로 만들까?' },
    { id: 'b5', title: '05회. 이미지를 영상으로 (I2V)', question: '정지 화면에 어떤 움직임을 줄까?' },
    { id: 'b6', title: '06회. 영상 모델 고르기와 크레딧 관리', question: '어떤 장면에 어떤 모델을 써야 하나?' },
    { id: 'b7', title: '07회. 고르고 다시 뽑기', question: '실패한 컷은 어디서 무너지고 어떻게 고치나?' },
    { id: 'b8', title: '08회. 편집의 기본', question: '컷을 이어 리듬을 어떻게 만드나?' },
    { id: 'b9', title: '09회. 소리 입히기', question: '음악·효과음·목소리를 어떻게 얹나?' },
    { id: 'bx', title: '과제. 15초 영상 한 편 완성', question: '배운 흐름 전체를 한 번에 돌려 보기' },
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
  { id: course.courseId, name: '1강 기획편', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'sp'] },
  // 당분간 기획편과 같은 그룹으로 연다(사용자 결정 2026-10-30 "일단 다 열어봐"). 전용 그룹이 생기면 바꾼다.
  { id: 'gen5-basic', name: '2강 영상 기본편', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9', 'bx'] },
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

/** The title prefix ("1강", "01회", "특강", "과제") is the lesson's own label. */
export const lessonLabel = (lesson: Lesson) => lesson.title.match(/^(\S+)\./)?.[1] ?? '';
/** The title without its label prefix. */
export const lessonName = (lesson: Lesson) => lesson.title.replace(/^\S+\.\s*/, '');
export const materialPath = (lessonId: string, materialId?: string) => `${LIBRARY_PATH}/${lessonId}${materialId ? `#${materialId}` : ''}`;
