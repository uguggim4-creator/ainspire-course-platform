import type { CSSProperties, ReactNode } from 'react';
import d from './diagrams.module.css';
import s from './basicDiagrams.module.css';

/**
 * 2강 영상 기본편 diagrams (영상기본편/이미지_계획.md, kind D). Same rules as
 * Diagrams.tsx: dark theme, words in HTML so they follow the text-size setting,
 * SVG only for lines and shapes, at most three columns, mobile first.
 * Drawn for the test materials; the guides (영상기본편/실제교안) reuse a few
 * through `> 도식: id | caption` lines.
 */
export function BasicDiagram({ id }: { id: string }) {
  switch (id) {
    case 'b1-timeline': return <B1Timeline />;
    case 'b1-flow': return <B1Flow />;
    case 'b1-folders': return <B1Folders />;
    case 'b2-naming': return <B2Naming />;
    case 'b2-before-after': return <B2BeforeAfter />;
    case 'b3-frames': return <B3Frames />;
    case 'b3-fps': return <B3Fps />;
    case 'b3-auto': return <B3Auto />;
    case 'b3-fit': return <B3Fit />;
    case 'b4-jkl': return <B4Jkl />;
    case 'b4-insert': return <B4Insert />;
    case 'b4-qw': return <B4Qw />;
    case 'b4-delete': return <B4Delete />;
    case 'b4-handles': return <B4Handles />;
    case 'b5-jl': return <B5Jl />;
    case 'b5-rhythm': return <B5Rhythm />;
    case 'b5-compare': return <B5Compare />;
    case 'b6-interp': return <B6Interp />;
    case 'b6-zoom': return <B6Zoom />;
    case 'b6-render': return <B6Render />;
    case 'b6-ramp': return <B6Ramp />;
    case 'b7-order': return <B7Order />;
    case 'b7-adjust': return <B7Adjust />;
    case 'b7-match': return <B7Match />;
    case 'b8-safe': return <B8Safe />;
    case 'b8-position': return <B8Position />;
    case 'b9-duck': return <B9Duck />;
    case 'b9-remix': return <B9Remix />;
    case 'b9-meter': return <B9Meter />;
    case 'bx-range': return <BxRange />;
    case 'bx-files': return <BxFiles />;
    case 'g1-agent': return <G1Agent />;
    case 'g1-credit': return <G1Credit />;
    case 'g1-once': return <G1Once />;
    case 'g1-music': return <G1Music />;
    default: return null;
  }
}

/* ---------- shared pieces ---------- */

function Box({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className={`${d.box} ${s.root}`}>
      {children}
      {note ? <p className={d.legend}>{note}</p> : null}
    </div>
  );
}

type Tone = 'v' | 'a' | 'a2' | 'lead' | 'adj' | 'look' | 'cap' | 'new' | 'sel' | 'ghost' | 'gap' | 'zone' | 'fx' | 'warn' | 'ok';
/** [start %, end %, text, tone] on a lane that runs 0–100. */
type Clip = [number, number, string?, Tone?];
type Mark = [number, string];
type Row =
  | { name: string; clips: Clip[]; on?: boolean; thin?: boolean; tall?: boolean; split?: boolean; extra?: ReactNode }
  | { marks: Mark[] };

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

function markStyle(at: number): CSSProperties {
  return { left: `${at}%`, transform: at <= 10 ? 'none' : at >= 80 ? 'translateX(-100%)' : 'translateX(-50%)' };
}

/** Premiere-like timeline: track names on the left, clips as blocks, optional playhead. */
function Timeline({ rows, playhead, title, lab = 2.4 }: { rows: Row[]; playhead?: number; title?: ReactNode; lab?: number }) {
  const cols: CSSProperties = { gridTemplateColumns: `${lab}em minmax(0, 1fr)` };
  return (
    <div className={s.tl}>
      {title ? <p className={s.head}>{title}</p> : null}
      <div className={s.tracks}>
        {rows.map((row, index) => 'marks' in row ? (
          <div key={index} className={s.trk} style={cols}>
            <span />
            <div className={s.marks}>
              {row.marks.map(([at, text]) => <small key={`${at}${text}`} className={s.mark} style={markStyle(at)}>{text}</small>)}
            </div>
          </div>
        ) : (
          <div key={index} className={cx(s.trk, row.split && s.split)} style={cols}>
            <span className={cx(s.name, row.on && s.on, !row.name && s.bare)}>{row.name}</span>
            <div className={cx(s.lane, row.thin && s.thin, row.tall && s.tall)}>
              {row.clips.map(([at, to, text, tone]) => (
                <i key={`${at}-${to}-${text ?? ''}`} className={cx(s.clip, s[tone ?? (row.name.startsWith('A') ? 'a' : 'v')], tone === 'sel' && s.v)} style={{ left: `${at}%`, width: `${to - at}%` }}>{text}</i>
              ))}
              {row.extra}
            </div>
          </div>
        ))}
        {playhead === undefined ? null : (
          <em className={s.playhead} style={{ left: `calc(${lab}em + 4px + (100% - ${lab}em - 4px) * ${playhead / 100})` }} />
        )}
      </div>
    </div>
  );
}

function Key({ k, label }: { k: string; label?: ReactNode }) {
  return <div className={s.keyItem}><kbd className={s.key}>{k}</kbd>{label ? <small>{label}</small> : null}</div>;
}

type Node = [depth: number, name: string, kind: 'dir' | 'file', note?: string, hi?: boolean];
function Tree({ items }: { items: Node[] }) {
  return (
    <ul className={s.tree}>
      {items.map(([depth, name, kind, note, hi]) => (
        <li key={name} className={hi ? s.hi : undefined} style={{ paddingLeft: `calc(8px + ${depth * 1.3}em)` }}>
          <i className={kind === 'dir' ? s.dir : s.file} aria-hidden="true" />
          <span>{name}</span>
          {note ? <small>{note}</small> : null}
        </li>
      ))}
    </ul>
  );
}

function Card({ label, tone, children }: { label: ReactNode; tone?: 'worse' | 'better'; children: ReactNode }) {
  return <div className={cx(s.card, tone && s[tone])}><b>{label}</b>{children}</div>;
}

/* ---------- b1 ---------- */

function B1Timeline() {
  return (
    <Box>
      <Timeline
        playhead={44}
        rows={[
          { name: 'V2', clips: [[48, 70, '영상']] },
          { name: 'V1', clips: [[0, 34, '영상'], [34, 72, '영상'], [72, 100, '영상']] },
          { name: 'A1', split: true, clips: [[0, 34, '소리'], [34, 72, '소리'], [72, 100, '소리']] },
          { name: 'A2', clips: [[0, 100, '소리']] },
          { name: 'A3', clips: [[10, 60, '소리']] },
        ]}
      />
      <div className={s.keys}>
        <Key k="=" label="확대" />
        <Key k="-" label="축소" />
        <Key k="\" label="전체 보기" />
      </div>
    </Box>
  );
}

function B1Flow() {
  const steps = [
    { name: '프로젝트 패널', role: '가져온 재료 목록' },
    { name: '소스 모니터', role: 'I·O로 쓸 구간 고르기' },
    { name: '타임라인', role: '실제 편집' },
    { name: '프로그램 모니터', role: '시청자가 볼 최종 화면' },
  ];
  return (
    <ol className={`${d.box} ${d.steps} ${d.flow}`}>
      {steps.map((step) => <li key={step.name}><b>{step.name}</b><span>{step.role}</span></li>)}
    </ol>
  );
}

function B1Folders() {
  return (
    <Box>
      <Tree items={[
        [0, '바탕화면', 'dir'],
        [1, 'gen5_15s', 'dir', undefined, true],
        [2, '01_소스', 'dir'],
        [2, '02_음악', 'dir'],
        [2, '03_내보내기', 'dir'],
        [2, 'gen5_15s.prproj', 'file', '프로젝트 파일'],
        [2, 'Adobe Premiere Pro Auto-Save', 'dir', '자동 저장'],
      ]} />
    </Box>
  );
}

/* ---------- b2 ---------- */

function B2Naming() {
  const parts = [['c03', '컷번호'], ['v2', '버전'], ['손수정', '메모']];
  return (
    <Box>
      <div className={s.naming}>
        {parts.map(([text, role], index) => (
          <div key={text} style={{ display: 'contents' }}>
            {index > 0 ? <span className={s.us} aria-hidden="true">_</span> : null}
            <div className={s.seg}><code>{text}</code><small>{role}</small></div>
          </div>
        ))}
      </div>
      <ul className={s.fileRows}>
        <li><i className={cx(s.lbl, s.yellow)} /><span>c03_v1</span><small>노랑 레이블 · 보류</small></li>
        <li><i className={cx(s.lbl, s.green)} /><span>c03_v2_손수정</span><small>초록 레이블 · 고른 클립</small></li>
      </ul>
      <p className={d.legend}>레이블 색은 클립 오른쪽 클릭 &gt; 레이블에서 바꿔요.</p>
    </Box>
  );
}

function B2BeforeAfter() {
  const mixed = ['c03_v1', 'bgm_02', 'c07_v2', 'img_04', 'c03_v2', '효과음_문', 'c01_v1', 'c07_v1', '내레이션_1', 'c05_v3', 'img_01', 'c03_v3'];
  const bins = ['영상', '이미지', '음악', '효과음', '내레이션'];
  return (
    <Box>
      <div className={s.pair}>
        <Card label="빈 없이 한 곳에" tone="worse">
          <div className={s.files}>{mixed.map((name) => <span key={name}>{name}</span>)}<span>… 40개</span></div>
        </Card>
        <Card label="빈 + 레이블 색" tone="better">
          <Tree items={[[0, bins[0], 'dir', undefined, true]]} />
          <ul className={s.fileRows}>
            <li style={{ marginLeft: '1.3em' }}><i className={cx(s.lbl, s.green)} /><span>c03_v2_손수정</span></li>
            <li style={{ marginLeft: '1.3em' }}><i className={cx(s.lbl, s.green)} /><span>c05_v1</span></li>
            <li style={{ marginLeft: '1.3em' }}><i className={cx(s.lbl, s.yellow)} /><span>c03_v1</span></li>
          </ul>
          <Tree items={bins.slice(1).map((bin): Node => [0, bin, 'dir'])} />
        </Card>
      </div>
    </Box>
  );
}

/* ---------- b3 ---------- */

function B3Frames() {
  return (
    <Box>
      <div className={s.frames}>
        <div className={s.frameCol} style={{ flex: '1080 1 0' }}>
          <div className={s.screen} style={{ aspectRatio: '1080 / 1920' }}><b>9:16</b></div>
          <b>1080×1920</b>
          <small>쇼츠·릴스</small>
        </div>
        <div className={s.frameCol} style={{ flex: '1920 1 0' }}>
          <div className={s.screen} style={{ aspectRatio: '1920 / 1080' }}><b>16:9</b></div>
          <b>1920×1080</b>
          <small>유튜브 가로 영상</small>
        </div>
      </div>
    </Box>
  );
}

function ticks(count: number, color: string): CSSProperties {
  return { backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 2px, transparent 2px ${100 / count}%)` };
}

function B3Fps() {
  return (
    <Box note="막대 하나가 1초, 눈금 하나가 1프레임이에요.">
      <p className={s.head}>섞여 나온 AI 클립</p>
      {[24, 25, 30].map((fps) => (
        <div key={fps} className={s.fpsRow}><span>{fps}fps</span><div className={s.ticks} style={ticks(fps, '#8c7bb0')} /></div>
      ))}
      <p className={s.down} aria-hidden="true">↓</p>
      <p className={s.head}>시퀀스</p>
      <div className={s.fpsRow}><b>30fps</b><div className={s.ticks} style={ticks(30, '#bba1ff')} /></div>
      <small>시퀀스는 하나로 정해요. 보통 24 또는 30이에요.</small>
    </Box>
  );
}

function B3Auto() {
  return (
    <Box>
      <div className={s.pair}>
        <Card label="클립으로 자동 생성" tone="worse">
          <div className={s.chain}>
            <span>AI 클립 1280×720 · 25fps</span>
            <i aria-hidden="true">↓</i>
            <span>빈 타임라인에 끌어 놓기</span>
            <i aria-hidden="true">↓</i>
            <span className={s.badEnd}>시퀀스도 1280×720(720p) · 25fps</span>
          </div>
        </Card>
        <Card label="설정에서 직접 생성" tone="better">
          <div className={s.chain}>
            <span>Ctrl+N &gt; 설정 탭 · 편집 모드 사용자 정의</span>
            <i aria-hidden="true">↓</i>
            <span>프레임 크기 1080×1920 · 30fps</span>
            <i aria-hidden="true">↓</i>
            <span className={s.goodEnd}>클립을 시퀀스 규격에 맞춤</span>
          </div>
        </Card>
      </div>
    </Box>
  );
}

/** A person (head + body) for the small frame pictures; x, y = head center. */
function Person({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g className={s.person}>
      <circle cx={x} cy={y} r={r} />
      <rect x={x - r * 1.5} y={y + r * 1.3} width={r * 3} height={r * 3} rx={r * 0.8} />
    </g>
  );
}

function B3Fit() {
  // A 16:9 clip (subject right of center) in a 9:16 sequence frame (x 15–105, y 5–165).
  return (
    <Box>
      <div className={s.three}>
        <div>
          <svg className={s.pic} viewBox="0 0 120 170" aria-hidden="true">
            <rect x="15" y="5" width="90" height="160" rx="4" className={s.frameRect} />
            <rect x="15" y="59.7" width="90" height="50.6" className={s.img} />
            <Person x={70} y={74} r={5} />
          </svg>
          <b>프레임 크기로 설정</b>
          <small>확대값만 바꿔 화질 손실이 적어요</small>
        </div>
        <div>
          <svg className={s.pic} viewBox="0 0 120 170" aria-hidden="true">
            <rect x="-82" y="5" width="284" height="160" className={s.imgGhost} />
            <rect x="15" y="5" width="90" height="160" className={s.img} />
            <Person x={74} y={52} r={14} />
            <rect x="15" y="5" width="90" height="160" rx="4" className={s.outline} />
          </svg>
          <b>비율로 채우기</b>
          <small>효과 컨트롤 &gt; 모션 &gt; 비율</small>
        </div>
        <div>
          <svg className={s.pic} viewBox="0 0 120 170" aria-hidden="true">
            <rect x="0" y="51" width="120" height="67.5" className={s.img} />
            <Person x={88} y={68} r={6} />
            <rect x="0" y="51" width="69" height="67.5" className={s.dim} />
            <rect x="107" y="51" width="13" height="67.5" className={s.dim} />
            <rect x="41" y="51" width="38" height="67.5" className={s.winDash} />
            <rect x="69" y="51" width="38" height="67.5" className={s.win} />
          </svg>
          <b>자동 리프레임</b>
          <small>가로 영상에서 세로 화면을 피사체 쪽으로 잘라 내요</small>
        </div>
      </div>
      <p className={d.legend}>자동 리프레임 그림의 점선은 가운데, 실선은 실제로 쓰이는 세로 화면이에요.</p>
    </Box>
  );
}

/* ---------- b4 ---------- */

function B4Jkl() {
  return (
    <Box>
      <div className={s.keys}>
        <Key k="J" label="뒤로" />
        <Key k="K" label="멈춤" />
        <Key k="L" label="앞으로 · 두 번은 2배" />
      </div>
      <Timeline
        playhead={50}
        rows={[
          { name: 'V1', clips: [[0, 30, 'c01'], [30, 68, 'c02'], [68, 100, 'c03']] },
          { marks: [[30, '↑'], [68, '↓']] },
        ]}
      />
      <div className={s.keys}>
        <Key k="↑" label="이전 편집점" />
        <Key k="↓" label="다음 편집점" />
      </div>
    </Box>
  );
}

function B4Insert() {
  return (
    <Box note="소스 모니터에서 I·O로 고른 구간을 재생헤드 위치에 넣어요.">
      <Timeline title="넣기 전" playhead={25} rows={[{ name: 'V1', clips: [[0, 25, 'A'], [25, 50, 'B'], [50, 75, 'C']] }]} />
      <Timeline title={<>쉼표(<kbd className={s.key}>,</kbd>) 삽입</>} rows={[
        { name: 'V1', clips: [[0, 25, 'A'], [25, 45, '새 구간', 'new'], [45, 70, 'B'], [70, 95, 'C']] },
        { marks: [[95, '뒤가 밀려 길어짐']] },
      ]} />
      <Timeline title={<>마침표(<kbd className={s.key}>.</kbd>) 덮어쓰기</>} rows={[
        { name: 'V1', clips: [[0, 25, 'A'], [25, 45, '새 구간', 'new'], [45, 50, 'B'], [50, 75, 'C']] },
        { marks: [[75, '길이 그대로']] },
      ]} />
    </Box>
  );
}

function B4Qw() {
  const before = (zone: Clip): Row[] => [{ name: 'V1', on: true, clips: [[0, 25, 'A'], [25, 60, 'B'], [60, 85, 'C'], zone] }];
  return (
    <Box note="V1처럼 트랙 이름 칸이 파랗게 켜진(트랙 대상) 트랙에만 적용돼요.">
      <div className={s.stack}>
        <div className={s.stack} style={{ gap: 6 }}>
          <p className={s.head}><kbd className={s.key}>Q</kbd> 이전 편집점 ~ 재생헤드</p>
          <Timeline playhead={42} rows={before([25, 42, '', 'zone'])} />
          <Timeline playhead={25} rows={[{ name: 'V1', on: true, clips: [[0, 25, 'A'], [25, 43, 'B'], [43, 68, 'C']] }, { marks: [[68, '빈자리 없이 당겨짐']] }]} />
        </div>
        <div className={s.stack} style={{ gap: 6 }}>
          <p className={s.head}><kbd className={s.key}>W</kbd> 재생헤드 ~ 다음 편집점</p>
          <Timeline playhead={42} rows={before([42, 60, '', 'zone'])} />
          <Timeline playhead={42} rows={[{ name: 'V1', on: true, clips: [[0, 25, 'A'], [25, 42, 'B'], [42, 67, 'C']] }, { marks: [[67, '빈자리 없이 당겨짐']] }]} />
        </div>
      </div>
    </Box>
  );
}

function B4Delete() {
  return (
    <Box>
      <Timeline title="B 클립 선택" rows={[{ name: 'V1', clips: [[0, 30, 'A'], [30, 55, 'B', 'sel'], [55, 85, 'C']] }]} />
      <div className={s.pair}>
        <Card label="Delete" tone="worse">
          <Timeline rows={[{ name: 'V1', clips: [[0, 30, 'A'], [30, 55, '빈 공간', 'gap'], [55, 85, 'C']] }]} />
          <small>빈 공간 = 검은 화면</small>
        </Card>
        <Card label="잔물결 삭제" tone="better">
          <Timeline rows={[{ name: 'V1', clips: [[0, 30, 'A'], [30, 60, 'C']] }]} />
          <small>Shift+Delete(Mac Shift+Forward Delete)</small>
        </Card>
      </div>
    </Box>
  );
}

function B4Handles() {
  return (
    <Box note="점선은 클립에서 잘라 내 타임라인에는 안 보이는 여분이에요.">
      <Timeline title="여분이 있을 때" rows={[
        { name: '', clips: [[50, 64, '여분', 'ghost']] },
        { name: 'V1', clips: [[0, 50, 'A'], [50, 100, 'B'], [38, 62, '디졸브', 'fx']] },
        { name: '', clips: [[36, 50, '여분', 'ghost']] },
        { marks: [[50, 'Ctrl+D 교차 디졸브']] },
      ]} />
      <Timeline title="여분이 없을 때" rows={[
        { name: 'V1', clips: [[0, 50, 'A'], [50, 100, 'B'], [44, 56, '!', 'warn']] },
        { marks: [[50, '"미디어 부족" 경고']] },
      ]} />
    </Box>
  );
}

/* ---------- b5 ---------- */

function B5Jl() {
  return (
    <Box>
      <Timeline title="J컷 · 다음 장면 소리가 먼저" playhead={50} rows={[
        { name: 'V1', clips: [[0, 50, '장면 1'], [50, 100, '장면 2']] },
        { name: 'A1', clips: [[0, 35, '소리 1'], [35, 50, '', 'lead'], [50, 100, '소리 2', 'a2']] },
      ]} />
      <Timeline title="L컷 · 앞 장면 소리가 더 남음" playhead={50} rows={[
        { name: 'V1', clips: [[0, 50, '장면 1'], [50, 100, '장면 2']] },
        { name: 'A1', clips: [[0, 50, '소리 1'], [50, 65, '', 'lead'], [65, 100, '소리 2', 'a2']] },
      ]} />
      <p className={d.legend}>밝은 초록이 화면 편집점(파란 선)에서 어긋난 소리예요.</p>
    </Box>
  );
}

function B5Rhythm() {
  return (
    <Box>
      <Timeline title="모두 같은 길이" rows={[{ name: 'V1', clips: [[0, 20], [20, 40], [40, 60], [60, 80], [80, 100]] }]} />
      <Timeline title="길이에 변화" rows={[
        { name: 'V1', clips: [[0, 9], [9, 18], [18, 27], [27, 36], [36, 76, '', 'new'], [76, 100]] },
        { marks: [[18, '긴장: 짧게'], [56, '감정이 머묾: 길게']] },
      ]} />
    </Box>
  );
}

function B5Compare() {
  return (
    <Box>
      <div className={s.pair}>
        <Card label="동시에 바뀜" tone="worse">
          <Timeline playhead={50} rows={[
            { name: 'V1', clips: [[0, 50, '앞 장면'], [50, 100, '오븐']] },
            { name: 'A1', clips: [[0, 50, '앞 소리'], [50, 100, '오븐 문 소리', 'a2']] },
          ]} />
        </Card>
        <Card label="J컷" tone="better">
          <Timeline playhead={50} rows={[
            { name: 'V1', clips: [[0, 50, '앞 장면'], [50, 100, '오븐']] },
            { name: 'A1', clips: [[0, 37, '앞 소리'], [37, 50, '', 'lead'], [50, 100, '오븐 문 소리', 'a2']] },
            { marks: [[37, '반 초 먼저']] },
          ]} />
        </Card>
      </div>
    </Box>
  );
}

/* ---------- b6 ---------- */

type Cell = { at: number[]; faint?: boolean; mid?: boolean; empty?: boolean };
function Strip({ cells }: { cells: Cell[] }) {
  return (
    <div className={s.strip}>
      {cells.map((cell, index) => (
        <div key={index} className={cx(s.cell, cell.mid && s.mid)}>
          {cell.empty ? <span className={s.slot}>?</span> : null}
          {cell.at.map((x) => <i key={x} className={cx(s.ball, cell.faint && s.faint)} style={{ left: `${x}%` }} />)}
        </div>
      ))}
    </div>
  );
}

function B6Interp() {
  // A ball moving left → right. Original frames 1·2·3; at 50% a new frame is needed between each pair.
  const p = [20, 50, 80];
  const methods: { name: string; note: string; cells: Cell[] }[] = [
    { name: '프레임 샘플링(기본값)', note: '앞 프레임을 반복 → 끊겨 보임', cells: [{ at: [p[0]] }, { at: [p[0]], mid: true }, { at: [p[1]] }, { at: [p[1]], mid: true }, { at: [p[2]] }] },
    { name: '프레임 혼합', note: '앞뒤를 겹침 → 흐릿함', cells: [{ at: [p[0]] }, { at: [p[0], p[1]], faint: true, mid: true }, { at: [p[1]] }, { at: [p[1], p[2]], faint: true, mid: true }, { at: [p[2]] }] },
    { name: '광학 흐름', note: '사이 프레임을 새로 만듦 → 가장 부드러움. 빠른 움직임·손·머리카락은 일그러질 수 있음', cells: [{ at: [p[0]] }, { at: [35], mid: true }, { at: [p[1]] }, { at: [65], mid: true }, { at: [p[2]] }] },
  ];
  return (
    <Box>
      <div className={s.method}>
        <b>원본 1 · 2 · 3 프레임</b>
        <Strip cells={[{ at: [p[0]] }, { at: [], mid: true, empty: true }, { at: [p[1]] }, { at: [], mid: true, empty: true }, { at: [p[2]] }]} />
      </div>
      {methods.map((method) => (
        <div key={method.name} className={s.method}>
          <b>{method.name}</b>
          <Strip cells={method.cells} />
          <small>{method.note}</small>
        </div>
      ))}
    </Box>
  );
}

function B6Zoom() {
  return (
    <Box>
      <p className={s.head}>효과 컨트롤 &gt; 비율</p>
      <div className={s.graph}>
        <div className={s.yAxis}><span>115</span><span>100</span></div>
        <div className={s.plot}>
          <svg className={s.pic} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className={s.line} d="M0 100 L100 0" /></svg>
          <i className={s.kf} style={{ left: '0%', top: '100%' }} />
          <i className={s.kf} style={{ left: '100%', top: '0%' }} />
        </div>
        <div className={s.xAxis}><span>0초</span><span>5초</span></div>
      </div>
      <div className={s.thumbs}>
        <div className={s.thumb}><div className={s.mini}><div className={s.who}><i /><i /></div></div><small>처음 100</small></div>
        <div className={s.thumb}><div className={s.mini}><div className={s.who} style={{ transform: 'scale(1.15)' }}><i /><i /></div></div><small>끝 115</small></div>
      </div>
      <p className={d.legend}>◆ 키프레임 두 개: 처음 100, 끝 115.</p>
    </Box>
  );
}

function B6Render() {
  const clips: Clip[] = [[0, 30, 'c02'], [30, 65, 'c03 · 50%'], [65, 100, 'c04']];
  return (
    <Box>
      <Timeline title="렌더링 전" rows={[{ name: '', thin: true, clips: [[30, 65, '', 'warn']] }, { name: 'V1', clips }]} />
      <div className={s.keys}><Key k="Enter" label="렌더링" /></div>
      <Timeline title="렌더링 후" rows={[{ name: '', thin: true, clips: [[30, 65, '', 'ok']] }, { name: 'V1', clips }]} />
    </Box>
  );
}

function B6Ramp() {
  const kfs = [30, 38, 62, 70];
  return (
    <Box note="흰 칸이 속도 키프레임, 흰 선이 속도 고무줄이에요.">
      <div className={s.rampClip}>
        <span className={s.rampTag}>fx &gt; 시간 다시 매핑 &gt; 속도</span>
        <svg className={s.pic} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.lineW} d="M0 40 L30 40 L38 80 L62 80 L70 40 L100 40" />
        </svg>
        {kfs.map((x) => <i key={x} className={s.speedKf} style={{ left: `${x}%` }} />)}
      </div>
      <div className={s.marks} style={{ marginTop: -6 }}>
        <small className={s.mark} style={markStyle(15)}>빠름</small>
        <small className={s.mark} style={markStyle(50)}>느림</small>
        <small className={s.mark} style={markStyle(85)}>빠름</small>
      </div>
    </Box>
  );
}

/* ---------- b7 ---------- */

function B7Order() {
  const steps = ['흰색 균형', '노출', '대비', '밝은 영역 · 어두운 영역'];
  return (
    <Box>
      <p className={s.head}>Lumetri 색상 &gt; 기본 교정</p>
      <ol className={`${d.steps} ${d.flow}`}>
        {steps.map((step) => <li key={step}><b>{step}</b></li>)}
      </ol>
    </Box>
  );
}

function B7Adjust() {
  return (
    <Box>
      <Timeline rows={[
        { name: 'V2', clips: [[0, 100, '조정 레이어 · Look', 'adj']] },
        { marks: [[12, '↓'], [37, '↓'], [62, '↓'], [87, '↓']] },
        { name: 'V1', clips: [[0, 25, 'c01', 'look'], [25, 50, 'c02', 'look'], [50, 75, 'c03', 'look'], [75, 100, 'c04', 'look']] },
      ]} />
    </Box>
  );
}

function Swatches({ colors, labels }: { colors: string[]; labels: string[] }) {
  return (
    <div className={s.swatches}>
      {colors.map((color, index) => <div key={index}><i style={{ background: color }} /><small>{labels[index]}</small></div>)}
    </div>
  );
}

function B7Match() {
  return (
    <Box>
      <div className={s.pair}>
        <Card label="클립마다 따로" tone="worse">
          <Swatches colors={['#c98a5a', '#6f8fbf', '#b5a24c', '#8f6aa6']} labels={['c01', 'c02', 'c03', 'c04']} />
          <small>컷마다 손으로 맞춰 색 차이가 남음</small>
        </Card>
        <Card label="일치 + 조정 레이어" tone="better">
          <div className={s.adjBar}>조정 레이어 · Look</div>
          <Swatches colors={['#c48a5f', '#c08762', '#c78d60', '#c28a5c']} labels={['기준 컷', '일치', '일치', '일치']} />
          <small>기준 컷에 맞추고 전체 톤은 한 번에</small>
        </Card>
      </div>
    </Box>
  );
}

/* ---------- b8 ---------- */

function Phone({ caption, className }: { caption?: 'bottom' | 'safe'; className?: string }) {
  return (
    <div className={cx(s.phone, className)}>
      {caption ? <span className={s.subt} style={{ bottom: caption === 'bottom' ? '3%' : '23%' }}>자막</span> : null}
      {caption ? null : <span className={s.pct}>20%</span>}
      <div className={s.zoneR} aria-hidden="true"><i /><i /><i /></div>
      <div className={s.zoneB} aria-hidden="true"><i /><i /></div>
    </div>
  );
}

function B8Safe() {
  return (
    <Box>
      <div className={s.safe}>
        <Phone />
        <ul className={s.legendList}>
          <li><i className={cx(s.sw, s.swRed)} /><div><b>아래 약 20%</b><small>설명 글</small></div></li>
          <li><i className={cx(s.sw, s.swRed)} /><div><b>오른쪽 가장자리</b><small>세로 버튼 줄(좋아요·댓글)</small></div></li>
          <li><i className={cx(s.sw, s.swOk)} /><div><b>나머지</b><small>가리지 않는 곳</small></div></li>
        </ul>
      </div>
      <p className={d.legend}>프로그램 모니터 렌치 아이콘 &gt; 안전 여백으로 켜 보고, 올린 뒤 휴대폰 미리보기로 한 번 더 봐요.</p>
    </Box>
  );
}

function B8Position() {
  return (
    <Box>
      <div className={cx(s.pair, s.phones)}>
        <Card label="화면 맨 아래" tone="worse"><Phone caption="bottom" className={s.phoneSmall} /></Card>
        <Card label="아래 20% 위쪽, 가운데" tone="better"><Phone caption="safe" className={s.phoneSmall} /></Card>
      </div>
    </Box>
  );
}

/* ---------- b9 ---------- */

function B9Duck() {
  const voice: Clip[] = [[20, 45, '목소리'], [60, 85, '목소리']];
  const flat = 'M0 22 L100 22';
  const ducked = 'M0 22 L17 22 L21 62 L44 62 L48 22 L57 22 L61 62 L84 62 L88 22 L100 22';
  const lanes = (path: string, tag?: boolean): Row[] => [
    { name: 'A2', tall: true, clips: [[0, 100, '음악']], extra: (
      <>
        <svg className={s.pic} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path className={s.vol} d={path} /></svg>
        {tag ? <span className={s.dbTag} style={{ left: '24%' }}>6~10dB ↓</span> : null}
      </>
    ) },
    { name: 'A3', clips: voice },
  ];
  return (
    <Box note="노란 선이 음악 음량이에요. A2 음악, A3 내레이션.">
      <Timeline title="더킹 없음" rows={lanes(flat)} />
      <Timeline title="더킹(대상: 대화)" rows={lanes(ducked, true)} />
    </Box>
  );
}

function B9Remix() {
  return (
    <Box note="밝은 칸은 끝을 닫는 크로스페이드(Ctrl+Shift+D)예요.">
      <Timeline lab={3.6} rows={[
        { name: '원곡', clips: [[0, 16, '시작', 'a'], [16, 42, '', 'a2'], [42, 66, '', 'a'], [66, 86, '', 'a2'], [86, 100, '끝', 'a']] },
        { name: '리믹스', split: true, clips: [[0, 16, '시작', 'a'], [16, 30, '', 'a2'], [30, 42, '끝', 'a'], [37, 42, '', 'fx']] },
        { marks: [[0, '0초'], [42, '15초 안팎']] },
      ]} />
    </Box>
  );
}

function B9Meter() {
  const range = 18; // meter drawn from 0 dB (top) to -18 dB (bottom)
  const y = (db: number) => `${(-db / range) * 100}%`;
  return (
    <Box>
      <div className={s.meterWrap}>
        <div className={s.meter} aria-hidden="true">
          {[-1, -3, -6, -12, -18].map((db) => <small key={db} className={s.tick} style={{ top: y(db) }}>{db}</small>)}
          {[2.3, 3.35].map((left) => (
            <div key={left} className={s.mbar} style={{ left: `${left}em` }}>
              <i className={s.mcover} style={{ height: y(-5) }} />
              <i className={s.mpeak} style={{ top: y(-4) }} />
            </div>
          ))}
          <div className={s.band} style={{ top: y(-1), height: `${(2 / range) * 100}%` }} />
          <small className={s.bandTag} style={{ top: y(-2) }}>-1~-3dB</small>
        </div>
        <ul className={s.legendList}>
          <li><i className={s.swLine} /><div><b>피크</b><small>흰 선(가장 높이 올라간 곳)을 -1~-3dB 아래로</small></div></li>
          <li><i /><div><b>전체 크기(LUFS)</b><small>미터로는 알 수 없어요. 내보내기 설정 &gt; 효과 &gt; 라우드니스 정규화, 목표 -14 LUFS</small></div></li>
        </ul>
      </div>
      <p className={d.legend}>오디오 미터는 타임라인 오른쪽 막대예요.</p>
    </Box>
  );
}

/* ---------- bx ---------- */

function BxRange() {
  return (
    <Box>
      <Timeline rows={[
        { marks: [[0, 'I'], [62, 'O']] },
        { name: 'V2', clips: [[86, 94, '', 'cap']] },
        { name: 'V1', clips: [[0, 21, 'c01'], [21, 42, 'c02'], [42, 62, 'c03'], [62, 84, '검은 화면', 'gap'], [84, 90]] },
        { marks: [[89, '남은 조각']] },
      ]} />
      <Timeline lab={5.4} title="내보내기 범위" rows={[
        { name: 'I·O 없이', clips: [[0, 94, '검은 화면·조각까지', 'warn']] },
        { name: '소스 인/아웃', clips: [[0, 62, 'c01~c03', 'ok']] },
      ]} />
      <small>내보내기의 범위를 &quot;소스 인/아웃(Source In/Out)&quot;으로 골라요.</small>
    </Box>
  );
}

function BxFiles() {
  return (
    <Box note="파일 > 프로젝트 관리자로 사용한 파일만 모아 함께 보관하면 다른 컴퓨터에서도 열려요.">
      <Tree items={[
        [0, 'gen5_15s', 'dir'],
        [1, '01_소스', 'dir'],
        [1, '02_음악', 'dir'],
        [1, '03_내보내기', 'dir'],
        [2, 'gen5_15s_v1.mp4', 'file', '영상 · H.264', true],
        [1, 'gen5_15s.prproj', 'file', '프로젝트', true],
      ]} />
    </Box>
  );
}

/* ---------- g1 (1주차 1회 플랫폼별 금액) ---------- */

type Bar = [string, number, string];

/** Horizontal bars: name, value, label. `top` marks the cheapest. */
function Bars({ title, rows, max, top }: { title?: ReactNode; rows: Bar[]; max: number; top?: string }) {
  return (
    <div className={s.bars}>
      {title ? <p className={s.head}>{title}</p> : null}
      {rows.map(([name, value, label]) => (
        <div key={name} className={cx(s.barRow, name === top && s.barTop)}>
          <span>{name}</span>
          <i className={s.barLane}><i className={s.barFill} style={{ width: `${Math.max(1, (value / max) * 100)}%` }} /></i>
          <b>{label}</b>
        </div>
      ))}
    </div>
  );
}

function G1Agent() {
  return (
    <Box note="막대는 30만 원 기준입니다. Claude는 저가 단계가 없습니다.">
      <Bars title="저가" max={300000} rows={[['ChatGPT', 11000, '1만 1천 원'], ['Google AI', 7500, '7,500원']]} />
      <Bars title="기본" max={300000} rows={[['Claude', 29000, '2만 9천 원'], ['ChatGPT', 27000, '2만 7천 원'], ['Google AI', 29000, '2만 9천 원']]} />
      <Bars title="많이 쓸 때" max={300000} rows={[['Claude', 146000, '14만 6천 원'], ['ChatGPT', 133000, '13만 3천 원'], ['Google AI', 119000, '11만 9천 원']]} />
      <Bars title="가장 많이 쓸 때" max={300000} rows={[['Claude', 292000, '29만 2천 원'], ['ChatGPT', 265000, '26만 5천 원'], ['Google AI', 300000, '30만 원']]} />
    </Box>
  );
}

const SERVICES = ['Higgsfield', 'Magnific', '빠나나 AI', 'Dreamina', 'Artlist', 'TopView', 'Tapnow'];
const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
const bars = (values: number[]): Bar[] => values.map((v, i) => [SERVICES[i], v, won(v)]);

function G1Credit() {
  return (
    <Box>
      <Bars title="Credit 1개 금액" max={318} rows={bars([93, 1.3, 130, 12.6, 1.6, 318, 13])} />
    </Box>
  );
}

function G1Once() {
  return (
    <Box>
      <div className={s.pair}>
        <Bars title="Seedream 5.5 · 2K 1장" max={140} top="Magnific" rows={bars([140, 53, 130, 114, 120, 95, 66])} />
        <Bars title="Seedance 2.5 · 720p 5초" max={4157} top="Dreamina" rows={bars([3266, 2917, 4157, 2336, 4016, 2387, 2652])} />
      </div>
    </Box>
  );
}

function G1Music() {
  return (
    <Box>
      <Bars title="기본" max={40000} rows={[['Suno', 13000, '1만 3천 원'], ['ElevenLabs', 8000, '8천 원'], ['Midjourney', 13000, '1만 3천 원']]} />
      <Bars title="다음 단계" max={40000} rows={[['Suno', 40000, '4만 원'], ['ElevenLabs', 29000, '2만 9천 원'], ['Midjourney', 40000, '4만 원']]} />
    </Box>
  );
}
