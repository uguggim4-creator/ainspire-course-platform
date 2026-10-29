/**
 * Course catalog for the skeleton site.
 *
 * Titles and curricula come from the operator's own planning drafts
 * (기획강의/5기_기획강의_통합안.md, 4기 강의자료). Prices, Imweb product numbers
 * and access periods are NOT confirmed, so they stay null here. Fill them from
 * config/courses.*.json once the P0 mapping is done; never guess them.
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
  tagline: string;
  description: string;
  lessons: Lesson[];
  /** true = 로그인 없이 공개. false = 수강권 필요. */
  free: boolean;
  /** 확정 전에는 null. 화면에는 '가격 미정'으로 표시. */
  priceKrw: number | null;
  /** 상품·기간 대응이 확정되지 않은 카탈로그 항목. */
  draft: boolean;
};

export const courses: Course[] = [
  {
    courseId: 'gen5-planning',
    slug: 'gen5-planning',
    title: '5기 기획 강의 — 비전 디렉터의 연출',
    cohort: '5기',
    tagline: '3기의 질문으로 열고, 2기의 문법으로 정리하고, AI 프롬프트로 끝낸다.',
    description:
      '감정 설계부터 렌즈·빛·공간·움직임·소리·편집까지, 한 장면을 만드는 순서대로 연출을 배웁니다. 매 강의는 왜 알아야 하나 → 핵심 개념 → 명작·AI 예시 → AI에 이렇게 시킨다 → 과제 순서로 진행합니다.',
    lessons: [
      { id: 'l1', title: '1강. 오퍼레이터에서 비전 디렉터로', question: '누구나 만드는 시대에 왜 내 영상을 봐야 하나?' },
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
    free: false,
    priceKrw: null,
    draft: true,
  },
  {
    courseId: 'gen4-ai-ad',
    slug: 'gen4-ai-ad',
    title: '4기 — AI 광고 제작 실전',
    cohort: '4기',
    tagline: '기획부터 완성까지, AI로 광고 한 편을 끝까지 만든다.',
    description:
      'AI 광고 제작 전 과정을 따라가고, 엘리베이터 광고와 공모전 영상을 직접 만들어 봅니다.',
    lessons: [
      { id: 'w2-1', title: '2주차 1편. AI 광고 제작 전 과정' },
      { id: 'w2-2', title: '2주차 2편. 브랜드 광고 사례 분석' },
      { id: 'w3-1', title: '3주차 1편. 엘리베이터 광고 만들기' },
      { id: 'w3-2', title: '3주차 2편. 공모전 영상 만들기' },
      // Vimeo "8-1" (AInspire account, 66분); title taken from the video poster.
      { id: 'w8-1', title: '8주차 1편. 포트폴리오 웹페이지 만들기', video: 'https://vimeo.com/1213775307?fl=ip&fe=ec&share=copy' },
    ],
    free: false,
    priceKrw: null,
    draft: true,
  },
  {
    courseId: 'cineguide',
    slug: 'cineguide',
    title: 'CineGuide 연출 가이드',
    cohort: '공개',
    tagline: '수강 전에 먼저 보는 무료 연출 레퍼런스.',
    description: '샷·구도·조명 등 연출 용어를 예시와 함께 정리한 무료 자료입니다.',
    lessons: [{ id: 'g1', title: 'CineGuide 둘러보기' }],
    free: true,
    priceKrw: 0,
    draft: false,
  },
];

export function findCourse(slug: string): Course | undefined {
  return courses.find((course) => course.slug === slug);
}

export function priceLabel(course: Course): string {
  if (course.free) return '무료';
  if (course.priceKrw === null) return '가격 미정';
  return `${course.priceKrw.toLocaleString('ko-KR')}원`;
}
