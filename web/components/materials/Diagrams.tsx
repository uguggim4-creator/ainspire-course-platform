import styles from './diagrams.module.css';

/**
 * Textbook diagrams (이미지_계획.md ④): vertical, at most three columns, dark
 * theme colors. Words are HTML so they follow the text-size setting; SVG only
 * draws lines and shapes. Examples follow the manuscript (생일파티, 제빵사).
 */
export function Diagram({ id }: { id: string }) {
  switch (id) {
    case 'emotion-curve': return <EmotionCurve />;
    case 'three-act': return <ThreeAct />;
    case 'shot-sizes': return <ShotSizes />;
    case 'thirds-depth': return <ThirdsDepth />;
    case 'camera-moves': return <CameraMoves />;
    case 'sound-layers': return <SoundLayers />;
    case 'kuleshov': return <Kuleshov />;
    case 'diverge-converge': return <DivergeConverge />;
    case 'workflow': return <Workflow />;
    default: return null;
  }
}

function EmotionCurve() {
  const beats = [
    { at: '시작', feel: '조용한 피로', scene: '마감한 가게, 작업대를 닦는 손' },
    { at: '중간', feel: '작은 망설임', scene: '남은 빵 하나를 봉투에 담는다' },
    { at: '끝', feel: '따뜻한 여운', scene: '벤치의 봉투를 누군가 집어 든다' },
  ];
  return (
    <div className={styles.box}>
      <svg className={styles.curve} viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M10 70 C 70 70, 90 60, 150 52 S 240 18, 290 14" />
        <circle cx="10" cy="70" r="5" /><circle cx="150" cy="52" r="5" /><circle cx="290" cy="14" r="5" />
      </svg>
      <ol className={styles.steps}>
        {beats.map((beat) => (
          <li key={beat.at}><b>{beat.at} · {beat.feel}</b><span>{beat.scene}</span></li>
        ))}
      </ol>
    </div>
  );
}

function ThreeAct() {
  const acts = [
    { act: '1막 시작', role: '상황과 관심을 연다', steps: ['외관과 준비', '친구와 선물'] },
    { act: '2막 중간', role: '사건과 변화를 쌓는다', steps: ['촛불', '케이크와 반응'] },
    { act: '3막 끝', role: '결과와 남길 마음을 정리한다', steps: ['야경과 마무리'] },
  ];
  return (
    <div className={styles.box}>
      {acts.map((item) => (
        <div key={item.act} className={styles.act}>
          <div className={styles.actHead}><b>{item.act}</b><span>{item.role}</span></div>
          <div className={styles.chips}>{item.steps.map((step) => <span key={step}>{step}</span>)}</div>
        </div>
      ))}
      <p className={styles.legend}>큰 칸은 3막, 안의 칩은 다섯 단계예요.</p>
    </div>
  );
}

function ShotSizes() {
  const sizes = [
    { name: '롱 샷', note: '장소와 인물의 관계', person: { y: 50, h: 34 } },
    { name: '미디엄 샷', note: '허리 위, 행동과 손', person: { y: 26, h: 70 } },
    { name: '클로즈업', note: '얼굴, 작은 표정 변화', person: { y: 6, h: 120 } },
  ];
  return (
    <div className={styles.box}>
      {sizes.map((size) => (
        <div key={size.name} className={styles.row}>
          <svg className={styles.frame} viewBox="0 0 160 90" aria-hidden="true">
            <rect x="1" y="1" width="158" height="88" rx="6" className={styles.frameLine} />
            <g className={styles.figure}>
              <circle cx="80" cy={size.person.y + size.person.h * 0.18} r={size.person.h * 0.16} />
              <rect x={80 - size.person.h * 0.22} y={size.person.y + size.person.h * 0.36} width={size.person.h * 0.44} height={size.person.h * 0.64} rx="6" />
            </g>
          </svg>
          <div><b>{size.name}</b><span>{size.note}</span></div>
        </div>
      ))}
    </div>
  );
}

function ThirdsDepth() {
  return (
    <div className={styles.box}>
      <svg className={styles.wide} viewBox="0 0 160 90" aria-hidden="true">
        <rect x="1" y="1" width="158" height="88" rx="6" className={styles.frameLine} />
        <path className={styles.grid} d="M53.3 1V89M106.7 1V89M1 30H159M1 60H159" />
        <circle cx="106.7" cy="30" r="6" className={styles.dot} />
      </svg>
      <p className={styles.legend}>선이 만나는 점은 정답이 아니라 비교의 기준이에요.</p>
      <ol className={styles.layers}>
        <li><b>전경</b><span>가까이 걸리는 것 — 작업대 모서리</span></li>
        <li><b>중경</b><span>인물과 행동 — 반죽하는 제빵사</span></li>
        <li><b>후경</b><span>장소의 분위기 — 창밖 저녁 거리</span></li>
      </ol>
    </div>
  );
}

function CameraMoves() {
  const moves = [
    { name: '다가가기', from: '가게 전체', to: '손 위의 반죽', note: '내면이나 결심에 집중' },
    { name: '멀어지기', from: '봉투를 든 손', to: '텅 빈 가게', note: '고립이나 끝맺음' },
    { name: '드러내기', from: '선반에 가린 화면', to: '기다리던 사람', note: '숨긴 정보를 보여 줌' },
  ];
  return (
    <div className={styles.box}>
      {moves.map((move) => (
        <div key={move.name} className={styles.move}>
          <b>{move.name}</b>
          <div className={styles.fromTo}><span>{move.from}</span><i aria-hidden="true">→</i><span>{move.to}</span></div>
          <small>{move.note}</small>
        </div>
      ))}
    </div>
  );
}

function SoundLayers() {
  const tracks = [
    { name: '대사', parts: [[0, 30], [70, 100]] },
    { name: '효과음', parts: [[10, 38], [62, 92]] },
    { name: '배경음', parts: [[0, 40], [60, 100]] },
    { name: '남길 소리', parts: [[0, 100]] },
  ];
  return (
    <div className={styles.box}>
      {tracks.map((track) => (
        <div key={track.name} className={styles.track}>
          <span>{track.name}</span>
          <div className={styles.bar} aria-hidden="true">
            {track.parts.map(([start, end]) => <i key={start} style={{ left: `${start}%`, width: `${end - start}%` }} />)}
            <em className={styles.silence} />
          </div>
        </div>
      ))}
      <p className={styles.legend}>가운데 빈 구간이 침묵이에요. 그때도 '남길 소리' 하나(시계 초침 같은)는 남아 있어요.</p>
    </div>
  );
}

function Kuleshov() {
  const rows = [
    { a: '무표정한 노인', b: '김이 나는 수프', c: '배고픔, 기다림' },
    { a: '무표정한 노인', b: '닫힌 관', c: '상실, 슬픔' },
  ];
  return (
    <div className={styles.box}>
      {rows.map((row) => (
        <div key={row.b} className={styles.equation}>
          <span>{row.a}</span><i aria-hidden="true">+</i><span>{row.b}</span><i aria-hidden="true">=</i><b>{row.c}</b>
        </div>
      ))}
      <p className={styles.legend}>A는 같아도 B가 바뀌면 관객이 읽는 C가 달라져요.</p>
    </div>
  );
}

function DivergeConverge() {
  const stages = [
    { name: '발산', count: '20장', note: '조건을 하나씩 바꿔 넓게 만든다', width: 100 },
    { name: '수렴', count: '4장', note: '서사·인물·오류·빛·감정 기준으로 좁힌다', width: 62 },
    { name: '선택', count: '1장', note: '고른 이유를 한 줄로 남긴다', width: 30 },
  ];
  return (
    <div className={styles.box}>
      {stages.map((stage) => (
        <div key={stage.name} className={styles.funnel}>
          <div className={styles.funnelBar} style={{ width: `${stage.width}%` }}><b>{stage.name}</b><span>{stage.count}</span></div>
          <small>{stage.note}</small>
        </div>
      ))}
    </div>
  );
}

function Workflow() {
  const steps = [
    { name: '의뢰', check: '목적·대상·길이·납기' },
    { name: '기획안', check: '로그라인·감정·핵심 컷 승인' },
    { name: '생성', check: '스타일 시험 컷 확인' },
    { name: '선택', check: '후보 중 방향 확정' },
    { name: '수정', check: '수정 횟수와 범위' },
    { name: '납품', check: '파일 형식·자막·사용 범위' },
  ];
  return (
    <ol className={`${styles.box} ${styles.flow}`}>
      {steps.map((step) => <li key={step.name}><b>{step.name}</b><span>{step.check}</span></li>)}
    </ol>
  );
}
