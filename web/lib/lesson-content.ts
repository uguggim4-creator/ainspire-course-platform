/**
 * Per-lesson learning materials (강의 자료 tab, A안 concept/example layout).
 *
 * Text is condensed from the operator's own plan (기획강의/5기_기획강의_통합안.md).
 * Only lessons that have been written are listed; the classroom shows an
 * empty state for the rest instead of placeholder copy.
 */

import { BASIC_GUIDES } from './basic-guides';
import { parseGuide, type Guide } from './guide';
import { EXAMPLE_CONTENT } from './lesson-examples';

export type Concept = { label: string; detail: string };

export type Material = {
  id: string;
  kind: '개념 노트' | '프롬프트 카드' | '실습 워크시트' | '복습 체크';
  title: string;
  blurb: string;
  read: { heading: string; body: string[]; quote?: string };
  observe: { heading: string; pair: [Concept, Concept]; note: string };
};

export type LessonContent = {
  materials: Material[];
  /** 2강 영상 기본편: the whole 회 as one guide (영상기본편/실제교안) instead of materials. */
  guide?: Guide;
};

const BASIC_CONTENT: Record<string, LessonContent> = Object.fromEntries(
  Object.entries(BASIC_GUIDES).map(([id, markdown]) => [`gen5-planning/${id}`, { materials: [], guide: parseGuide(markdown) }]),
);

const gen5Lesson4: LessonContent = {
  materials: [
    {
      id: 'concept',
      kind: '개념 노트',
      title: '빛의 방향으로 감정 읽기',
      blurb: '광원의 방향과 그림자를 관찰하는 읽기 자료',
      read: {
        heading: '개퍼의 눈으로 보기',
        body: [
          '빛이 어디서 와서 인물의 어디를 때리고, 어떤 그림자를 남기는지 말로 설명할 수 있어야 합니다.',
          '렘브란트는 그늘진 뺨에 작은 역삼각형 빛, 버터플라이는 코 밑 나비 모양 그림자, 스플릿은 얼굴 절반의 그림자로 읽는 이름입니다. 인물의 성격을 정하는 이름이 아니라, 같은 패턴도 장면의 맥락에 따라 다르게 읽힙니다.',
        ],
        quote: '감정의 의도 → 빛의 방향 → 명암 대비 → 색의 온도',
      },
      observe: {
        heading: '같은 얼굴을 다르게 읽기',
        pair: [
          { label: '하드 라이트', detail: '선명한 그림자 경계. 진실을 드러내는 느낌으로 다큐·스릴러에 어울립니다.' },
          { label: '소프트 라이트', detail: '부드럽게 번지는 그림자. 환상과 따뜻함으로 멜로·화장품 광고에 어울립니다.' },
        ],
        note: '정답이 아니라 설계의 출발점입니다. 이야기의 맥락에 맞는지 결과를 보고 판단하세요.',
      },
    },
    {
      id: 'prompt',
      kind: '프롬프트 카드',
      title: '장면의 감정을 빛으로 번역하기',
      blurb: '의도 → 방향 → 대비 → 색의 순서로 작성',
      read: {
        heading: 'AI는 "슬픔"을 모릅니다',
        body: [
          '감정 단어 대신 빛의 방향, 질감, 색 대비 같은 물리 언어로 주문합니다.',
          '조명: Rembrandt lighting, triangle of light on cheek / split lighting / volumetric light beams / hard light · soft diffused light',
          '색온도는 켈빈 숫자로 지시합니다. 따뜻한 실내 약 2700~3200K, 낮 햇빛 약 5600K, 그늘과 밤의 푸른 빛은 그보다 높습니다. 숫자가 낮을수록 따뜻합니다.',
        ],
        quote: 'cinematic portrait, Rembrandt lighting, triangle of light on cheek, warm 3200K key, deep shadows, Kodak Portra 400',
      },
      observe: {
        heading: '같은 밤 거리, 다른 온도',
        pair: [
          { label: '안도감', detail: '따뜻한 실내광이 창밖으로 새어 나오고, 차가운 거리와 부드럽게 섞입니다.' },
          { label: '긴장감', detail: '차가운 배경에 가로등 하나. 젖은 바닥에 블루와 오렌지가 교차 반사됩니다.' },
        ],
        note: '프롬프트를 처음부터 쓰기보다 GPTs·Gem에 개념을 말해 받은 뒤, 결과를 판단하고 고르세요.',
      },
    },
    {
      id: 'worksheet',
      kind: '실습 워크시트',
      title: '같은 공간, 다른 감정',
      blurb: '한 장면을 두 가지 조명 의도로 설계',
      read: {
        heading: '먼저 장면의 의도를 정하세요',
        body: [
          '같은 인물과 공간이라도 빛의 선택이 관객의 감정을 바꿉니다. 전하고 싶은 감정을 한 문장으로 먼저 씁니다.',
          '주인공을 띄우려면 주인공 색이 아니라 배경을 바꿉니다(요제프 알버스, 색의 상대성). 피부는 오렌지 계열이고 그 보색이 틸입니다.',
        ],
        quote: '색 자체의 의미보다, 무엇 옆에 놓였는지가 더 중요하다',
      },
      observe: {
        heading: '대비 세 가지',
        pair: [
          { label: '한난 대비', detail: '이성과 감성의 충돌. 차가운 바깥과 따뜻한 실내를 한 화면에 둡니다(호퍼).' },
          { label: '명도 대비', detail: '누아르, 실루엣, 회상. 밝은 창 앞의 어두운 인물로 정보를 숨깁니다.' },
        ],
        note: '보색 대비는 갈등을 만듭니다. 세 가지 중 장면의 감정에 맞는 하나를 고르세요.',
      },
    },
    {
      id: 'review',
      kind: '복습 체크',
      title: '장면을 고르는 세 가지 질문',
      blurb: '의도·일관성·시선으로 결과 점검',
      read: {
        heading: '여러 장 중에서 고르는 기준',
        body: [
          '의도: 처음 정한 감정이 보이나요? 일관성: 빛의 방향과 색온도가 컷마다 맞나요? 시선: 관객의 눈이 가장 먼저 머무는 곳이 의도한 곳인가요?',
          '필름 룩은 마지막에 고릅니다. Kodak Portra(자연스러운 피부), CineStill 800T(할레이션), bleach bypass(저채도·고대비), Technicolor(고채도).',
        ],
      },
      observe: {
        heading: '고를 때 흔한 실수',
        pair: [
          { label: '밝기만 맞춘 장면', detail: '모든 곳이 밝아 그림자가 없습니다. 깔끔하지만 감정이 남지 않습니다.' },
          { label: '의도가 보이는 장면', detail: '어둠이 정보를 가리고, 빛이 시선을 이끕니다. 무엇을 봐야 할지 분명합니다.' },
        ],
        note: '고른 이유를 한 줄로 말할 수 있으면 다음 장면에서도 같은 판단을 반복할 수 있습니다.',
      },
    },
  ],
};

const CONTENT: Record<string, LessonContent> = {
  // 1강은 교재(content/book)가 자료다. 예전 9강 주제의 예시 자료(EXAMPLE_CONTENT, gen5Lesson4)는 2026-11-16 목록을 교재 10장에 맞추며 내렸다.
  ...BASIC_CONTENT, // 2강 영상 기본편
};

export function getLessonContent(courseId: string, lessonId: string): LessonContent | null {
  return CONTENT[`${courseId}/${lessonId}`] ?? null;
}

/** 실습 자료: steps to follow and items to check, rather than text to read. */
export const isPractice = (material: Material) => material.kind === '실습 워크시트';

/** Up to three short lines for the panel next to the video. */
export function summaryLines(material: Material): string[] {
  const first = (text: string) => text.split(/(?<=[.!?])\s/)[0];
  const [lead, ...rest] = material.read.body.map(first);
  const lines = isPractice(material) || !material.read.quote ? [lead, ...rest] : [lead, material.read.quote, ...rest];
  return lines.filter(Boolean).slice(0, 3);
}
