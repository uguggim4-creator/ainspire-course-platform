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
    { id: 'l1', title: '1장 오퍼레이터에서 비전 디렉터로', question: '제작자의 시대, 나만의 영상을 만드는 법', video: 'https://vimeo.com/1213775307?fl=ip&fe=ec&share=copy' },
    { id: 'l2', title: '2장 감정을 먼저 설계한다', question: '관객은 영상이 끝났을 때 무엇을 느껴야 하나?' },
    { id: 'l3', title: '3장 렌즈와 샷, 시선의 권력', question: '같은 장면이 렌즈 하나로 왜 다른 감정이 되나?' },
    { id: 'l4', title: '4장 빛과 색, 감정의 온도', question: 'AI 이미지는 왜 싸 보이나?' },
    { id: 'l5', title: '5장 미장센, 공간을 지배하기', question: '무엇을 어디에 둘 것인가?' },
    { id: 'l6', title: '6장 움직임과 시간', question: '카메라는 왜, 얼마나 빨리 움직이나?' },
    { id: 'l7', title: '7장 소리와 침묵, 보이지 않는 것', question: '화면 밖과 소리로 어떻게 감정을 키우나?' },
    { id: 'l8', title: '8장 몽타주와 편집', question: '컷과 컷 사이에서 의미는 어떻게 생기나?' },
    { id: 'l9', title: '9장 작가가 되는 법', question: '100장 중 1장을 고르는 기준은 무엇인가?' },
    { id: 'sp', title: '특강. 돈이 되는 기획', question: '이 기획력을 어떻게 일로 바꾸나?' },
    // 2강 기본 영상 편집 — 영문 Premiere 용어·자료 중심으로 다시 짠 6회(사용자 지시 2026-10-31, 영상기본편/실제교안).
    { id: 'b1', title: '1장 Project · Timeline · Cut', question: 'New Project · Import · Q · W · Ripple Delete' },
    // 2026-11-16 순서 변경(사용자 결정, 세 에이전트 안): 기능을 배운 직후 기준을 붙이고 Export를 맨 끝으로. id와 파일 이름은 그대로(b4가 2장).
    { id: 'b4', title: '2장 컷 순서와 박자', question: 'Hook · 컷 길이 · 박자 · 순서 · 빼기' },
    { id: 'b2', title: '3장 Image · Text', question: 'Insert · Fill frame · Duration · Type Tool · Properties' },
    { id: 'b5', title: '4장 Safe Margins · 자막 배치', question: 'Safe Margins · 위치 · 크기 · Stroke · 무료 글꼴' },
    { id: 'b3', title: '5장 Keyframe · Color · Audio', question: 'Scale Keyframe · Temperature · Add Edit · Level' },
    { id: 'b6', title: '6장 Premiere AI · Export', question: 'Transcribe · Captions · Enhance Speech · Remix · Auto Reframe · Export' },
    { id: 'bc', title: '부록 단축키 · 용어', question: '키 · 메뉴 경로 · 용어 · 키가 안 먹을 때' },
    // 3강 AI 영상 편집 — AI Agent에게 편집을 맡기는 법(사용자 지시 2026-11-03, AI영상편집/실제교안).
    { id: 'a1', title: '1장 Claude Code · Codex', question: '요금 · 성능 · 설치 · 첫 지시 · MCP 등록' },
    { id: 'a2', title: '2장 AI Agent · 지시', question: '도구 고르기 · 폴더 · 지시문 · 확인' },
    { id: 'a3', title: '3장 Premiere MCP', question: 'MCP Bridge · 템플릿 교체 · 상태 기록' },
    { id: 'a4', title: '4장 FFmpeg', question: '규격 · 세로 변환 · 이어 붙이기 · ffprobe' },
    { id: 'a5', title: '5장 ArtCraft MCP', question: 'FilmCraft · Sequence · Fill frame · Export' },
    { id: 'a6', title: '6장 CapCut', question: 'draft · capcut-cli · 자막 · lint' },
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
export type Part = { id: string; name: string; imwebGroups: string[]; lessonIds: string[]; /** Short address word: /my/library/<slug>. */ slug?: string };

export const parts: Part[] = [
  // 아임웹 그룹 "5기 강의 수강생" (2026-10-29 생성).
  { id: course.courseId, name: '1강 기획편', slug: 'planning', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'sp'] },
  // 당분간 기획편과 같은 그룹으로 연다(사용자 결정 2026-10-30 "일단 다 열어봐"). 전용 그룹이 생기면 바꾼다.
  { id: 'gen5-basic', name: '2강 기본 영상 편집', slug: 'basic', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['b1', 'b4', 'b2', 'b5', 'b3', 'b6', 'bc'] },
  // 3강도 같은 5기 그룹으로 연다(2강과 같은 결정). /basic처럼 공개하지는 않는다.
  { id: 'gen5-part3', name: '3강 AI 영상 편집', slug: 'ai', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'] },
  ...[4, 5, 6, 7, 8, 9].map((n) => ({ id: `gen5-part${n}`, name: `${n}강`, imwebGroups: [], lessonIds: [] })),
  { id: 'gen5-secret', name: '시크릿강의', imwebGroups: [], lessonIds: [] },
];

/** A part whose lessons are not in yet: shown by name and lock only. */
/** 영상 기본편 is also open to anyone at /basic/<id> (operator's decision 2026-10-31). */
export const BASIC_IDS = parts.find((part) => part.id === 'gen5-basic')?.lessonIds ?? [];
export const basicPath = (lessonId: string) => `/basic/${lessonId}`;

export const isPreparing = (part: Part) => part.lessonIds.length === 0;

/** Viewing period from the Imweb payment date (user decision 2026-10-29). */
export const VIEW_DAYS = 360;

// Plain addresses without ?query (user request 2026-11-03 "전문 플랫폼으로 보이게").
export const CLASSROOM_PATH = '/my/class';
export const classPath = (lessonId: string) => `${CLASSROOM_PATH}/${lessonId}`;
export const LIBRARY_PATH = '/my/library';
export const libraryPartPath = (slug: string) => `${LIBRARY_PATH}/${slug}`;
export const partBySlug = (slug: string) => parts.find((part) => part.slug === slug);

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

/** The title prefix ("1강.", "1장", "부록", "특강.") is the lesson's own label. */
export const lessonLabel = (lesson: Lesson) => lesson.title.match(/^(\S+?)\.\s|^(\d+장|부록)\s/)?.slice(1).find(Boolean) ?? '';
/** The title without its label prefix. */
export const lessonName = (lesson: Lesson) => lesson.title.replace(/^(\S+\.|\d+장|부록)\s*/, '');
export const materialPath = (lessonId: string, materialId?: string) => `${LIBRARY_PATH}/${lessonId}${materialId ? `#${materialId}` : ''}`;
