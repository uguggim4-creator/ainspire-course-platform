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
  /** 강의실 영상 아래 본문 링크(라벨 : 주소). */
  links?: { label: string; href: string }[];
};

export type Course = {
  courseId: string;
  slug: string;
  title: string;
  cohort: string;
  lessons: Lesson[];
};

export const DIRECTING_PART_ID = 'gen5-directing';
/** 영상제작 심화 이론(3주차, 옛 이름 기획 심화편): 완성된 HTML 교재(10장)를 그대로 올린 편, /my/advanced (사용자 지시 2026-12-03). */
export const ADVANCED_PART_ID = 'gen5-advanced';
export const ADVANCED_PATH = '/my/advanced';

export const course: Course = {
  courseId: 'gen5-planning',
  slug: 'gen5-planning',
  title: '5기 기획 강의 — 비전 디렉터의 연출',
  cohort: '5기',
  lessons: [
    // 2026-11-16: 강의 목록을 교재 10장(content/book)과 같은 제목으로 맞춤. 1장의 테스트 영상은 공개 전에 뺌(2026-12-15).
    { id: 'l1', title: '1장 기획의 대상과 목적' },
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
    { id: 'g1', title: '1장 플랫폼별 금액', question: 'Claude · ChatGPT · Google AI · Higgsfield · Dreamina', video: 'https://vimeo.com/1256064749' },
    // 옛 2~5장(구도, 캐릭터 시트, 제품샷, 2D·3D)을 한 장으로 묶음(사용자 지시 2026-12-11).
    { id: 'g2', title: '2장 이미지 모델 비교', question: '구도 · 캐릭터 시트 · 제품샷 · 2D · 3D 캐릭터', video: 'https://vimeo.com/1256064880' },
    { id: 'g3', title: '3장 영상 모델 비교', question: 'Kling · MAGI-2 · Happy Wan · Seedance · 금액', video: 'https://vimeo.com/1256066548' },
    { id: 'g4', title: '4장 플랫폼 사용법과 레퍼런스', question: 'Higgsfield · Magnific · 빠나나 AI · MCP · CLI', video: 'https://vimeo.com/1256065415' },
    // 0주차 OT(사용자 지시 2026-12-17 "강의실에 0주차 OT도 추가"). 영상만 있고 강의 자료는 없다.
    { id: 'ot', title: '0주차 OT', question: '강의 소개 · 수강 방법', video: 'https://vimeo.com/1256061543',
      links: [{ label: '유튜브 라이브 풀버전', href: 'https://www.youtube.com/watch?v=CcikC5QBtGA&t=3s' }] },
  ],
};

/**
 * A part (편) is sold on Imweb as a product whose 이용권 adds the buyer to an
 * Imweb member group. Membership of one of `imwebGroups` (siteGroupCode, from
 * GET /member-info/groups) is the only way to open the part on this site.
 * The id doubles as the grant courseId. One group per part for now (operator decision 2026-10-29).
 *
 * Parts are grouped into weeks (`weeks`, user decision 2026-12-07).
 * A part with no lessons yet is shown as 준비 중: name and lock only.
 */
export type Part = { id: string; name: string; imwebGroups: string[]; lessonIds: string[]; /** Short address word: /my/library/<slug>. */ slug?: string;
  /** Classroom videos when they differ from the 강의 자료 chapters (lessonIds), e.g. one video for a whole week. */ videoIds?: string[] };
/** The part's lessons as the classroom lists them (videos). 강의 자료 uses lessonIds. */
export const videoLessonIds = (part: Part) => part.videoIds ?? part.lessonIds;

export const parts: Part[] = [
  // 5기는 주차로 연다(사용자 지시 2026-12-07). 이름에서 "N강"을 빼고 주차(weeks)가 번호를 맡는다. 순서는 주차 순서.
  // 1주차 초보자 가이드. id gen5-part4는 옛 번호 그대로(수강 근거가 id에 매달림).
  { id: 'gen5-ot', name: 'OT', imwebGroups: ['g20261029d88221d84b922'], lessonIds: [], videoIds: ['ot'] },
  { id: 'gen5-part4', name: 'AI 생성 기본', slug: 'gen', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['g1', 'g2', 'g3', 'g4'] }, // 1주차 영상은 장마다 한 편(사용자 지시 2026-12-17)
  // 2주차 영상제작 기초 이론. 아임웹 그룹 "5기 강의 수강생" (2026-10-29 생성).
  { id: course.courseId, name: '기획편', slug: 'planning', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'] },
  // 2주차의 두 번째 편(사용자 지시 2026-12-11, 전에는 3주차). 옛 1강 7~14장.
  { id: DIRECTING_PART_ID, name: '연출편', slug: 'directing', imwebGroups: ['g20261029d88221d84b922'], lessonIds: [] },
  // 3주차는 이 편 하나: HTML 교재 10장. 옛 이름 "기획 심화편"은 버림(사용자 지시 2026-12-11).
  { id: ADVANCED_PART_ID, name: '영상제작 심화 이론', slug: 'advanced', imwebGroups: ['g20261029d88221d84b922'], lessonIds: [] },
  // 4주차 AI 영상 제작 OS 세팅 · 기초. 당분간 기획편과 같은 그룹으로 연다(사용자 결정 2026-10-30 "일단 다 열어봐").
  { id: 'gen5-basic', name: '기본 영상 편집', slug: 'basic', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'bc'] },
  // /basic처럼 공개하지는 않는다. id gen5-part3은 옛 번호 그대로.
  { id: 'gen5-part3', name: 'AI 영상 편집', slug: 'ai', imwebGroups: ['g20261029d88221d84b922'], lessonIds: ['a1', 'a2', 'a4', 'a5', 'a6', 'a3'] },
  { id: 'gen5-secret', name: '시크릿강의', imwebGroups: [], lessonIds: [] },
];

/**
 * 5기 10주 편성 (사용자 지시 2026-12-07, 5기 소개 페이지의 W01~W10). 날짜는 상품 페이지의 매주 금요일 업로드에 맞춤(2026-12-15). 강의 자료는
 * 주차 카드로 연다. 편이 없는 주차는 카드만 보이고 열리지 않는다.
 */
/**
 * `opensAt`: the week's parts stay 공개 예정 until this moment (KST 0시), even
 * for buyers (사용자 지시 2026-12-15 "준비 안 된 건 공개 예정으로"). No
 * `opensAt` means open now. Operator-allowlist phones see every week early.
 */
/** materialsEarly: the week's 강의 자료 open to buyers before opensAt (videos still wait). */
/** classOnly: 강의실에만 나오는 주차(영상만, 강의 자료 없음). */
export type Week = { n: number; title: string; date: string; partIds: string[]; opensAt?: string; materialsEarly?: boolean; classOnly?: boolean };
export const weeks: Week[] = [
  { n: 0, title: 'OT', date: '12.17', partIds: ['gen5-ot'], classOnly: true },
  { n: 1, title: '초보자 가이드', date: '12.18', partIds: ['gen5-part4'], opensAt: '2026-12-18T00:00:00+09:00', materialsEarly: true }, // 강의 자료는 먼저 공개(사용자 지시 2026-12-15) // 1주차도 공개일까지 공개 예정(사용자 지시 2026-12-15)
  { n: 2, title: '영상제작 기초 이론', date: '12.25', partIds: [course.courseId, DIRECTING_PART_ID], opensAt: '2026-12-25T00:00:00+09:00' },
  { n: 3, title: '영상제작 심화 이론', date: '01.01', partIds: [ADVANCED_PART_ID], opensAt: '2027-01-01T00:00:00+09:00' },
  { n: 4, title: 'AI 영상 제작 OS 세팅 · 기초', date: '01.08', partIds: ['gen5-basic', 'gen5-part3'], opensAt: '2027-01-08T00:00:00+09:00' },
  { n: 5, title: '이미지·영상 실습과 30초 광고', date: '01.15', partIds: [], opensAt: '2027-01-15T00:00:00+09:00' },
  { n: 6, title: 'AI 영상 제작 OS 세팅 · 심화', date: '01.22', partIds: [], opensAt: '2027-01-22T00:00:00+09:00' },
  { n: 7, title: '영화 제작 · 〈as if〉 튜토리얼', date: '01.29', partIds: [], opensAt: '2027-01-29T00:00:00+09:00' },
  { n: 8, title: '30초 SNS 드라마 제작', date: '02.05', partIds: [], opensAt: '2027-02-05T00:00:00+09:00' },
  { n: 9, title: '애니메이션 제작', date: '02.12', partIds: [], opensAt: '2027-02-12T00:00:00+09:00' },
  { n: 10, title: '내 작품을 쇼릴 포트폴리오로', date: '02.19', partIds: [], opensAt: '2027-02-19T00:00:00+09:00' },
];
/** True while the week (or the week holding a part) is still 공개 예정. */
export const weekUpcoming = (week: Week | undefined, now = new Date()) => Boolean(week?.opensAt && now.getTime() < Date.parse(week.opensAt));
export const weekLabel = (week: Week) => `${week.n}주차`;
export const weekSlug = (week: Week) => `w${week.n}`;
export const weekBySlug = (slug: string) => weeks.find((week) => weekSlug(week) === slug);
export const weekOfPart = (partId: string) => weeks.find((week) => week.partIds.includes(partId));

/** A part whose lessons are not in yet: shown by name and lock only. */
/** 영상 기본편 is also open to anyone at /basic/<id> (operator's decision 2026-10-31). */
export const BASIC_IDS = parts.find((part) => part.id === 'gen5-basic')?.lessonIds ?? [];
export const basicPath = (lessonId: string) => `/basic/${lessonId}`;

export const isPreparing = (part: Part) => videoLessonIds(part).length === 0;

/**
 * Viewing period in days from the Imweb payment date; null = no end (평생 시청).
 * 2026-10-29 결정은 360일이었으나 5기 상품 페이지가 평생 시청이라 평생으로 바꿈(사용자 지시 2026-12-15).
 */
export const VIEW_DAYS: number | null = null;

// Plain addresses without ?query (user request 2026-11-03 "전문 플랫폼으로 보이게").
export const CLASSROOM_PATH = '/my/class';
export const classPath = (lessonId: string) => `${CLASSROOM_PATH}/${lessonId}`;
export const LIBRARY_PATH = '/my/library';
/** 4기 CineGuide v2를 그대로 옮긴 화면, 강의 자료 아래 별도 메뉴 (사용자 지시 2026-12-11). */
export const CINEGUIDE_PATH = '/my/cineguide';
/** 피드백 탭: 수강생이 영상 링크를 올리고 시점별 피드백을 받는 곳, CineGuide 아래 메뉴(사용자 지시 2026-12-17). */
export const FEEDBACK_PATH = '/my/feedback';
export const libraryPartPath = (slug: string) => `${LIBRARY_PATH}/${slug}`;
/** "←" on a chapter page: one step back, to that part's chapter cards (사용자 지시 2026-12-11). */
export const partBack = (partId: string) => {
  const part = parts.find((item) => item.id === partId);
  return part?.slug ? { href: libraryPartPath(part.slug), label: `← ${part.name}` } : { href: LIBRARY_PATH, label: '← 강의 자료' };
};
export const partBySlug = (slug: string) => parts.find((part) => part.slug === slug);
/** A week with one part opens that part's chapter cards; a week with two or more opens /my/library/wN, one card per part. */
export const weekPath = (week: Week) => {
  const only = week.partIds.length === 1 ? parts.find((part) => part.id === week.partIds[0]) : undefined;
  return only?.slug ? libraryPartPath(only.slug) : `${LIBRARY_PATH}/${weekSlug(week)}`;
};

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
/** Chapter merged into g2 on 2026-12-11: old address → its group there. g4 is the platform chapter now. */
export const MERGED_LESSONS: Record<string, string> = { g5: 'g2#style' };
export const materialPath = (lessonId: string, materialId?: string) => `${LIBRARY_PATH}/${lessonId}${materialId ? `#${materialId}` : ''}`;
