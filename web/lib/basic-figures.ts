/**
 * 2강 영상 기본편 pictures (영상기본편/이미지_계획.md): "설명이 있는 부분은
 * 대부분 이미지나 학습자료로 같이 설명" (user, 2026-10-30).
 * A figure is a site diagram (components/materials/BasicDiagrams.tsx) or a real
 * Premiere Pro 2026 screen capture in storage (book/images/basic/*.webp, served
 * by /my/book-images). Keyed by `${material.id}.${body index}`, `.quote` or `.observe`.
 */
export type BasicFigure = { diagram?: string; shot?: string; alt: string; caption: string };

const d = (diagram: string, alt: string, caption: string): BasicFigure => ({ diagram, alt, caption });
const s = (name: string, alt: string, caption: string): BasicFigure => ({ shot: `basic/${name}.webp`, alt, caption });

const FIGURES: Record<string, Record<string, BasicFigure[]>> = {
  b1: {
    'concept.0': [s('b1-workspace', '프리미어 편집 작업 영역', '① 프로젝트 ② 소스 모니터 ③ 타임라인 ④ 프로그램 모니터. 편집 작업 영역의 기본 배치예요.')],
    'concept.2': [d('b1-timeline', 'V 트랙과 A 트랙', '위로 쌓이는 V 트랙은 영상, 아래로 쌓이는 A 트랙은 소리예요.')],
    'concept.quote': [d('b1-flow', '편집 흐름', '재료는 이 순서로 흘러가요.')],
    observe: [s('b1-monitors', '소스 모니터와 프로그램 모니터', '왼쪽은 원본 클립 하나, 오른쪽은 타임라인 결과예요.')],
    'practice.0': [d('b1-folders', 'gen5_15s 폴더 구조', '프로젝트 파일과 재료 폴더를 한곳에 둬요.')],
    'practice.1': [s('b1-newproject', '새 프로젝트 화면', '이름과 위치를 정하는 새 프로젝트 화면이에요.')],
    'practice.3': [s('b1-autosave', '환경 설정 자동 저장', '자동 저장이 켜져 있는지 여기서 봐요.')],
  },
  b2: {
    'concept.0': [s('b2-import', '가져오기 후 프로젝트 패널', 'Ctrl+I로 가져오면 프로젝트 패널에 재료가 쌓여요.')],
    'concept.1': [s('b2-bins', '빈과 레이블 색', '빈 다섯 개로 나누고, 고른 컷은 초록 레이블로 표시했어요.')],
    'concept.2': [d('b2-naming', '이름 규칙', '이름만 봐도 몇 번 컷, 몇 번째 버전인지 알 수 있어요.')],
    'concept.3': [s('b2-offline', '미디어 오프라인과 미디어 연결', '원본을 옮기면 빨간 오프라인 화면이 돼요. 미디어 연결로 다시 찾아요.')],
    'concept.4': [s('b2-resolution', '재생 해상도 메뉴', '프로그램 모니터 아래에서 재생 해상도를 낮춰요.')],
    observe: [d('b2-before-after', '정리 전후', '같은 재료라도 빈과 레이블이 있으면 찾는 시간이 줄어요.')],
  },
  b3: {
    'concept.0': [s('b3-sequence', '새 시퀀스 설정 탭', '설정 탭에서 편집 모드, 시간 기준, 프레임 크기를 정해요.')],
    'concept.1': [d('b3-frames', '9:16과 16:9', '같은 1080픽셀이라도 방향이 달라요.')],
    'concept.2': [d('b3-fps', '프레임 레이트 맞추기', '섞여 있는 fps를 시퀀스 하나에 맞춰요.')],
    'concept.4': [d('b3-fit', '크기가 다른 클립 맞추기', '프레임 크기로 설정, 비율로 채우기, 자동 리프레임의 차이예요.')],
    observe: [d('b3-auto', '시퀀스 생성 방식 비교', '내보낼 규격을 먼저 정하면 다시 손볼 일이 없어요.')],
    'practice.1': [s('b3-mismatch', '클립 불일치 경고', '여기서는 기존 설정 유지를 골라요.')],
    'practice.2': [s('b3-scale', '효과 컨트롤 비율', '효과 컨트롤 > 모션 > 비율로 화면을 채워요.')],
  },
  b4: {
    'concept.0': [d('b4-jkl', 'J·K·L 재생 키', '왼손은 J·K·L에 두고 보면서 편집해요.')],
    'concept.1': [d('b4-insert', '삽입과 덮어쓰기', '삽입은 뒤를 밀어내고, 덮어쓰기는 그 자리를 덮어요.')],
    'concept.2': [s('b4-cut', '자르기와 편집점', '재생헤드 위치에서 Ctrl+K로 자르면 편집점이 생겨요.')],
    'concept.3': [d('b4-qw', 'Q·W 잔물결 트리밍', 'Q는 앞을, W는 뒤를 잘라 내고 빈자리를 바로 메워요.'), s('b4-targeting', '트랙 대상과 소스 패치', '파란 칸이 트랙 대상이에요. 더 왼쪽 칸은 소스 패치라 헷갈리기 쉬워요.')],
    'concept.5': [d('b4-handles', '디졸브와 여분', '디졸브는 편집점 양쪽에 잘라 낸 여분이 있어야 들어가요.')],
    observe: [d('b4-delete', 'Delete와 잔물결 삭제', 'Delete는 빈자리를 남기고, 잔물결 삭제는 당겨 붙여요.')],
    'practice.3': [s('b4-duration', '타임라인 시간 표시', 'End 키로 끝에 가면 왼쪽 위 숫자가 전체 길이예요.')],
  },
  b5: {
    'concept.0': [d('b5-jl', 'J컷과 L컷', '소리가 먼저 오면 J, 늦게 끝나면 L 모양이 돼요.')],
    'concept.2': [s('b5-linked', '연결된 선택 버튼', '이 버튼을 끄면 영상과 소리를 따로 움직일 수 있어요.')],
    'concept.3': [s('b5-markers', '시퀀스 마커와 스냅', '비트마다 찍은 마커에 컷 경계가 달라붙어요.')],
    'concept.4': [d('b5-rhythm', '컷 길이와 리듬', '컷 길이가 바뀌면 리듬이 생겨요.')],
    observe: [d('b5-compare', '동시에 바뀜과 J컷', '소리를 반 초 먼저 넣으면 장면이 자연스럽게 이어져요.')],
  },
  b6: {
    'concept.0': [s('b6-speed', '속도/지속 시간 창', '속도, 잔물결 편집, 시간 보간을 이 창에서 정해요.')],
    'concept.1': [d('b6-interp', '시간 보간 세 가지', '50%로 늦췄을 때 세 방식이 사이 프레임을 채우는 법이에요.')],
    'concept.2': [s('b6-keyframes', '비율 키프레임', '스톱워치를 켜고 시작과 끝에 키프레임을 하나씩 둬요.')],
    'concept.3': [d('b6-render', '렌더 바 색', '빨강은 렌더링이 필요한 구간, 초록은 끝난 구간이에요.')],
    'concept.4': [d('b6-ramp', '스피드 램프', '빠름 → 느림 → 빠름으로 속도 선을 끌어 만들어요.')],
    'practice.0': [d('b6-zoom', '100에서 115로 줌', '5초 동안 일정하게 커지면 천천히 다가가는 화면이 돼요.')],
  },
  b7: {
    'concept.0': [s('b7-lumetri', '색상 작업 영역과 Lumetri 패널', '색상 작업 영역을 고르면 오른쪽에 Lumetri 색상 패널이 열려요.')],
    'concept.1': [d('b7-order', '기본 교정 순서', '위에서 아래로, 이 순서대로 맞춰요.')],
    'concept.3': [s('b7-compare', '비교 보기와 일치 적용', '왼쪽 기준 컷, 오른쪽 지금 컷을 나란히 보며 맞춰요.')],
    'concept.4': [d('b7-adjust', '조정 레이어', '위 트랙의 조정 레이어가 아래 컷 전체에 같은 톤을 입혀요.')],
    observe: [d('b7-match', '보정 방식 비교', '기준 컷 하나에 맞추면 컷 사이 색이 튀지 않아요.')],
    'practice.1': [s('b7-scope', 'Lumetri 범위 파형', '파형의 위쪽 끝(100)에 붙으면 하얗게 날아간 곳이에요.')],
  },
  b8: {
    'concept.0': [s('b8-transcribe', '텍스트 패널 대본 탭', '대본 탭에서 시퀀스를 받아쓰면 말이 글로 바뀌어요.')],
    'concept.1': [s('b8-captions', '캡션 만들기 창', '한 줄 최대 글자 수를 줄이면 세로 화면에서 읽기 쉬워요.')],
    'concept.2': [s('b8-style', '캡션 스타일', '글꼴·크기·배경을 정하고 트랙 스타일로 저장해요.')],
    'concept.3': [d('b8-safe', '쇼츠 화면 가림 영역', '아래 설명과 오른쪽 버튼 줄이 화면을 덮어요.')],
    observe: [d('b8-position', '자막 위치 비교', '아래 20% 위쪽, 가운데에 두면 가려지지 않아요.')],
  },
  b9: {
    'concept.0': [s('b9-types', '기본 사운드 유형', '클립을 고르고 대화·음악·효과 중 하나를 눌러요.')],
    'concept.2': [d('b9-duck', '더킹 전후', '목소리가 나오는 동안만 음악이 내려가요.')],
    'concept.3': [d('b9-remix', '리믹스', '곡 구조를 살려 15초 안팎으로 줄여요.')],
    'concept.4': [d('b9-meter', '오디오 미터', '피크는 -1~-3dB 아래, 빨간색에 닿지 않게 둬요.')],
    'practice.3': [s('b9-ducking', '더킹 설정', '음악 클립에서 더킹을 켜고 대상을 대화로 골라요.')],
  },
  bx: {
    'brief.0': [s('bx-export', '내보내기 화면', '형식, 사전 설정, 위치와 이름을 한 화면에서 정해요.')],
    'brief.3': [s('bx-captions', '캡션 굽기와 라우드니스 정규화', '캡션 굽기와 라우드니스 정규화를 여기서 켜요.')],
    'brief.observe': [d('bx-range', '내보내기 범위', '뒤쪽 남은 조각까지 나가지 않게 I·O로 범위를 찍어요.')],
    'checklist.observe': [d('bx-files', '제출 파일', '영상과 프로젝트를 함께 제출해요.')],
  },
};

/** Captures were dropped for now (user, 2026-10-30: "캡처는 빼고 도식만으로"); entries stay for later. */
const SHOW_SHOTS = false;

/** Figures for one spot of a lesson's material (`observe` for the comparison block). */
export function basicFigures(lessonId: string, materialId: string, spot: number | 'quote' | 'observe'): BasicFigure[] {
  const lesson = FIGURES[lessonId];
  if (!lesson) return [];
  const figures = lesson[`${materialId}.${spot}`] ?? (spot === 'observe' ? lesson.observe ?? [] : []);
  return figures.filter((figure) => figure.diagram || SHOW_SHOTS);
}
