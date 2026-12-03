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

export const DIRECTING_PART_ID = 'gen5-directing';
/** 2강 기획 심화편: 완성된 HTML 교재(10장)를 그대로 올린 편, /my/advanced (사용자 지시 2026-12-03). */
export const ADVANCED_PART_ID = 'gen5-advanced';
export const ADVANCED_PATH = '/my/advanced';

export const course: Course = {
  courseId: 'gen5-planning',
  slug: 'gen5-planning',
  title: '5기 기획 강의 — 비전 디렉터의 연출',
  cohort: '5기',
  lessons: [
    // 2026-11-16: 강의 목록을 교재 10장(content/book)과 같은 제목으로 맞춤. 예시 영상(운영자 제공 테스트 영상)은 1장에만.
    { id: 'l1', title: '1장 기획의 대상과 목적', video: 'https://vimeo.com/1213775307?fl=ip&fe=ec&share=copy' },
    { id: 'l2', title: '2장 자료조사와 씨앗 찾기' },
    { id: 'l3', title: '3장 클리셰 탈피와 고도화' },
    { id: 'l4', title: '4장 실전 기획 사례' },
    { id: 'l5', title: '5장 컷 분할과 구성' },
    { id: 'l6', title: '6장 시선과 공간 연출' },
    { id: 'l7', title: '7장 빛과 색 연출' },
    { id: 'l8', title: '8장 움직임과 소리 연출' },
    { id: 'l9', title: '9장 결과 선별과 부분 수정' },
    { id: 'l10', title: '10장 한 장 기획서와 실무' },
    // 2강 기본 영상 편집 — 영문 Premiere 용어·자료 중심으로 다시 짠 6회(사용자 지시 2026-10-31, 영상기본편/실제교안).
    { id: 'b1', title: '1장 Project · Timeline · Cut', question: 'New Project · Import · Q · W · Ripple Delete' },
    // 2026-11-16 검수 반영: 1~3장에서 한 편을 먼저 완성하고 4~5장에서 컷·화면을 다듬은 뒤 6장 끝에서 Export.
    { id: 'b2', title: '2장 Image · Text', question: 'Insert · Fill frame · Duration · Type Tool · Properties' },
    { id: 'b3', title: '3장 Keyframe · Color · Audio', question: 'Scale Keyframe · Temperature · Add Edit · Level' },
    { id: 'b4', title: '4장 컷 구성과 타이밍', question: '빼기 · Hook · 순서 · 컷 길이 · 소리 타이밍 · 박자' },
    { id: 'b5', title: '5장 Safe Margins · 자막 배치', question: 'Safe Margins · 위치 · 크기 · Stroke · 무료 글꼴' },
    { id: 'b6', title: '6장 Premiere AI · Export', question: 'Transcribe · Captions · Enhance Speech · Remix · Auto Reframe · Export' },
    { id: 'bc', title: '부록 단축키 · 용어', question: '키 · 메뉴 경로 · 용어 · 키가 안 먹을 때' },
    // 3강 AI 영상 편집 — AI Agent에게 편집을 맡기는 법(사용자 지시 2026-11-03, AI영상편집/실제교안).
    // 2026-11-16 검수 반영: FFmpeg(a4)·FilmCraft(a5)·CapCut(a6) 실습을 먼저 하고, 가장 어려운 Premiere MCP 사례(a3)를 6장으로 배치.
    { id: 'a1', title: '1장 Claude Code · Codex', question: '준비 · 고르기 · 설치 · 첫 지시' },
    { id: 'a2', title: '2장 AI Agent · 지시', question: '도구 고르기 · 폴더 · 지시문 · 확인' },
    { id: 'a4', title: '3장 FFmpeg', question: '규격 · 세로 변환 · 이어 붙이기 · ffprobe' },
    { id: 'a5', title: '4장 FilmCraft MCP', question: 'FilmCraft · Sequence · Fill frame · Export' },
    { id: 'a6', title: '5장 CapCut', question: 'draft · capcut-cli · 자막 · Export' },
    { id: 'a3', title: '6장 Premiere MCP', question: '사례 읽기 · 템플릿 교체 · 상태 기록' },
    // 4강 AI 생성 기본 — 플랫폼별 금액, 구도 Prompt, 캐릭터 시트·장면 재현의 세 편(사용자 지시 2026-12-02로 다시 씀).
    { id: 'g1', title: '1장 플랫폼별 금액', question: 'Higgsfield · Dreamina · Credit · 원화' },
    { id: 'g2', title: '2장 구도 Prompt', question: '원근 · 여백 · 크기 대비 · 반복 · 레이어' },
    { id: 'g3', title: '3장 캐릭터 시트 · 장면 재현', question: '캐릭터 시트 · Reference · 장면 재현' },
    { id: 'g4', title: '4장 제품샷 · 상세페이지', question: '제품샷 · 라이프스타일 · 상세페이지 · 한글 글자' },
    { id: 'g5', title: '5장 2D · 3D 캐릭터', question: '웹툰 그림체 · 스타일라이즈 3D · 캐릭터 시트 · 시네마틱 장면' },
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
  { id: course.courseId, name: '1강 기획편', slug: 'planning', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'] },
  // 2강 기획 심화편: 기획편을 깊게 다룬 10장. 이 편이 들어오며 뒤 강의 번호를 한 칸씩 밀었다(사용자 지시 2026-12-03). id는 그대로 둔다(수강 근거가 id에 매달림).
  { id: ADVANCED_PART_ID, name: '2강 기획 심화편', slug: 'advanced', imwebGroups: ['g20261029d88221d84b922'], lessonIds: [] },
  // 연출편: 1강 교재의 샷·렌즈~콘티(옛 7~14장)를 떼어 낸 따로운 강의(사용자 지시 2026-12-02). 번호는 아직 정하지 않음.
  { id: DIRECTING_PART_ID, name: '연출편', slug: 'directing', imwebGroups: ['g20261029d88221d84b922'], lessonIds: [] },
  // 당분간 기획편과 같은 그룹으로 연다(사용자 결정 2026-10-30 "일단 다 열어봐"). 전용 그룹이 생기면 바꾼다.
  { id: 'gen5-basic', name: '3강 기본 영상 편집', slug: 'basic', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'bc'] },
  // 4강(옛 3강)도 같은 5기 그룹으로 연다. /basic처럼 공개하지는 않는다. id gen5-part3은 옛 번호 그대로.
  { id: 'gen5-part3', name: '4강 AI 영상 편집', slug: 'ai', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['a1', 'a2', 'a4', 'a5', 'a6', 'a3'] },
  // 5강(옛 4강)도 같은 5기 그룹으로 연다. id gen5-part4는 옛 번호 그대로.
  { id: 'gen5-part4', name: '5강 AI 생성 기본', slug: 'gen', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['g1', 'g2', 'g3', 'g4', 'g5'] },
  ...[6, 7, 8, 9].map((n) => ({ id: `gen5-part${n}`, name: `${n}강`, imwebGroups: [], lessonIds: [] })),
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
