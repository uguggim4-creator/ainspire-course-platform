import type { ReactNode } from 'react';
import { BOOK_IMAGES_PATH } from '@/lib/book';
import { isTopicGroup, type Block, type Guide } from '@/lib/guide';
import { isStyled, parseStyle, stripStyle, styleToCss } from '@/lib/text-style';
import { BasicDiagram } from './BasicDiagrams';
import { Checks } from './Checks';
import { Styled } from './Styled';
import { ZoomImage } from './ZoomImage';
import { Deck, Slide } from './Deck';
import { lines, packSlides, SLIDE_LINES, type Piece } from '@/lib/slides';
import styles from './materials.module.css';

/** **굵게**, `파일 이름` and [링크](https://…) inside a line. */
function inline(line: string): ReactNode {
  const { style, text } = parseStyle(line);
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/).filter(Boolean).map((part, at) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) return <a key={at} className={styles.link} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    if (part.startsWith('**')) return <b key={at}>{part.slice(2, -2)}</b>;
    if (part.startsWith('`')) return <span key={at} className={styles.chip}>{part.slice(1, -1)}</span>;
    return part;
  });
  return isStyled(style) ? <span data-styled style={styleToCss(style)}>{parts}</span> : parts;
}

const CALL_LABEL = { ok: '이렇게 보이면 성공', warn: '주의', tip: '도움말' } as const;

/** Where a guide file is fetched from: a signed Storage address when the page has one, else the access-checked route. */
type Src = (path: string) => string;

function GuideBlock({ block, storageKey, src }: { block: Block; storageKey: string; src: Src }) {
  switch (block.t) {
    case 'h2': return <h2 id={block.id} className={styles.subhead}><Styled text={block.text} /></h2>;
    case 'h3': return <h3 id={block.id} className={styles.stepHead}><Styled text={block.text} /></h3>;
    case 'p': return <p>{inline(block.text)}</p>;
    case 'call':
      return <p className={`${styles.call} ${styles[block.kind]}`}><span className={styles.sr}>{CALL_LABEL[block.kind]}: </span>{inline(block.text)}</p>;
    case 'note': return <p className={styles.tableNote}>{inline(block.text)}</p>;
    case 'ol':
    case 'ul': {
      const List = block.t === 'ol' ? 'ol' : 'ul';
      return (
        <List className={block.t === 'ol' ? styles.steps : styles.bullets} start={block.start} style={block.start ? { counterReset: `step ${block.start - 1}` } : undefined}>
          {block.items.map((item, at) => (
            <li key={at}>
              <div>
                {inline(item.text)}
                {item.sub.length > 0 && <ul className={styles.bullets}>{item.sub.map((text, n) => <li key={n}>{inline(text)}</li>)}</ul>}
              </div>
            </li>
          ))}
        </List>
      );
    }
    case 'checks': return <Checks storageKey={storageKey} items={block.items.map((text) => stripStyle(text).replace(/\*\*|`/g, ''))} />;
    case 'table':
      return (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr>{block.head.map((cell, at) => <th key={at}>{inline(cell)}</th>)}</tr></thead>
            <tbody>{block.rows.map((row, at) => <tr key={at}>{row.map((cell, n) => <td key={n} data-label={block.head[n]?.replace(/\*\*|`/g, '')}>{inline(cell)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
    case 'fig':
      return (
        <figure className={styles.figure}>
          <div role="img" aria-label={stripStyle(block.caption)}><BasicDiagram id={block.diagram} /></div>
          <figcaption><Styled text={block.caption} /></figcaption>
        </figure>
      );
    case 'shot':
      return (
        <figure className={styles.figure}>
          <ZoomImage src={src(block.src)} alt={stripStyle(block.caption)} />
          <figcaption><Styled text={block.caption} /></figcaption>
        </figure>
      );
    case 'slides':
      return (
        <figure className={styles.figure}>
          <div className={block.small ? styles.attached : styles.slides} data-slides-grid={block.small ? undefined : ''}>
            {block.items.map((item) => (
              <div key={item.src}>
                {item.src.endsWith('.mp4')
                  ? <video src={`${src(item.src)}#t=0.5`} controls playsInline preload="none" aria-label={item.label} />
                  : <ZoomImage src={src(item.src)} alt={item.label} />}
                <small>{item.label}</small>
              </div>
            ))}
          </div>
          {block.caption && <figcaption><Styled text={block.caption} /></figcaption>}
        </figure>
      );
    case 'code':
      return (
        <figure className={styles.code} data-label={block.label || undefined}>
          {block.label && <figcaption>{block.label}</figcaption>}
          <pre><code>{block.text}</code></pre>
        </figure>
      );
    case 'video':
      return (
        <figure className={styles.figure}>
          {block.sound
            ? <video src={`${src(block.src)}#t=0.5`} controls playsInline preload="none" aria-label={stripStyle(block.caption)} />
            : <video src={src(block.src)} autoPlay muted loop playsInline controls preload="metadata" aria-label={stripStyle(block.caption)} />}
          <figcaption><Styled text={block.caption} /></figcaption>
        </figure>
      );
  }
}

/** Blocks alone, for the local editor's preview of one section (app/edit). */
export function GuideBlocks({ blocks, lessonId, files }: { blocks: Block[]; lessonId: string; files: string }) {
  return blocks.map((block, at) => <GuideBlock key={at} block={block} storageKey={`gen5:check:${lessonId}:guide`} src={(path) => `${files}/${path}`} />);
}

/** Rough height of a block in text lines, for cutting a guide into slides. */
function weight(block: Block): number {
  switch (block.t) {
    case 'p': return lines(block.text);
    case 'call': return lines(block.text) + 1;
    case 'note': return lines(block.text, 80);
    case 'ol': case 'ul': return block.items.reduce((sum, item) => sum + lines(item.text) + item.sub.reduce((s, sub) => s + lines(sub), 0), 0);
    case 'checks': return block.items.length * 1.3;
    case 'table': return (block.rows.length + 1) * Math.max(1.3, Math.max(...block.rows.flat().map((cell) => lines(cell, 26))));
    case 'code': return block.text.split('\n').reduce((sum, line) => sum + lines(line || ' ', 80), 1.5);
    case 'h3': return 1.6;
    case 'fig': return 8;
    case 'slides': return block.small ? 0.5 : 9; // 첨부 줄은 바로 아래 비교표와 한 쪽에 둔다 (Deck이 크기를 맞춤)
    default: return 9; // shot, video
  }
}

type Shot = Extract<Block, { t: 'shot' }>;
/** One slide piece: what it draws, and the screenshot itself when it is one (1주차 puts it beside the text). */
type Seg = { el: ReactNode; shot?: Shot; kind: Block['t'] };

/** Blocks as slide pieces. */
function pieces(blocks: Block[], render: (block: Block, at: number) => ReactNode, visual = false): Piece<Seg>[] {
  const out: Piece<Seg>[] = [];
  blocks.forEach((block, at) => {
    // A picture row fills a slide of its own, so the pictures show large.
    if (block.t === 'slides' && !block.small) {
      out.push({ weight: SLIDE_LINES, node: { el: render(block, at), kind: block.t }, fresh: true, alone: true });
      return;
    }
    // A translation right after its Prompt stays on the Prompt's slide, unless both are long (여러 샷 영상 Prompt).
    const last = out[out.length - 1];
    // 1주차: 긴 Prompt의 조각과 한글 번역은 글자가 줄지 않도록 따로 장을 잡는다.
    if (!visual && block.t === 'code' && blocks[at - 1]?.t === 'code' && last && last.weight + weight(block) < 60) {
      last.node = { ...last.node, el: [last.node.el, render(block, at)] };
      last.weight += weight(block);
      return;
    }
    const w = visual && block.t === 'slides' ? 7 : weight(block); // 1주차: 첨부 그림은 2×2로 크게 놓는다
    out.push({ weight: w, alone: block.t === 'code' && w > 30, node: { el: render(block, at), shot: block.t === 'shot' ? block : undefined, kind: block.t }, fresh: ['h3', 'shot', 'video'].includes(block.t) || (block.t === 'code' && !(visual && w <= 5)) }); // 1주차: 짧은 지시 카드는 앞 글과 같은 장에
  });
  return out;
}

/**
 * 1주차 교안 배치 (사용자 지시 2026-12-17 "3주차·4주차보다 더 시각적으로"). 표지는 그림을 전체 배경으로 깔고,
 * 그림이 있는 ## 절은 큰 번호와 그림을 둔 여는 장으로 시작하고, 화면 그림은 글 오른쪽에 크게 놓는다.
 * 표지 그림은 그 주차 교안에 이미 들어 있는 그림 중에서 골랐다.
 */
const VISUAL: Record<string, { cover: string }> = {
  g1: { cover: 'basic/g3-bg7-gpt.webp' },
  g2: { cover: 'basic/g2-c4-gpt.webp' },
  g3: { cover: 'basic/g3-s3-gpt.webp' },
  g4: { cover: 'basic/g2-c6-gpt.webp' },
};

/**
 * 1주차: a Prompt longer than a slide is cut at its blank lines into parts that each fit,
 * so the text keeps its size instead of being zoomed down (3회 영상 Prompt).
 */
function splitLong(blocks: Block[]): Block[] {
  const budget = 11;
  return blocks.flatMap((block): Block[] => {
    if (block.t !== 'code' || weight(block) <= budget + 1.5) return [block];
    const paras = block.text.split(/\n\s*\n/);
    const parts: string[][] = [[]];
    let used = 0;
    for (const para of paras) {
      const w = para.split('\n').reduce((sum, line) => sum + lines(line || ' ', 80), 1);
      if (used + w > budget && parts[parts.length - 1].length) { parts.push([]); used = 0; }
      parts[parts.length - 1].push(para);
      used += w;
    }
    if (parts.length < 2) return [block];
    const name = block.label || 'Prompt';
    return parts.map((part, n) => ({ ...block, text: part.join('\n\n'), label: `${name} ${n + 1}/${parts.length}` }));
  });
}

/** A ### title left alone at the foot of a slide moves to the next slide, with what it heads. */
function keepHeads(pages: Seg[][]): Seg[][] {
  for (let n = 0; n < pages.length - 1; n++) {
    const page = pages[n];
    if (page.length > 1 && page[page.length - 1].kind === 'h3') pages[n + 1].unshift(page.pop()!);
  }
  return pages;
}

/** A picture as a slide photo: the background of a cover, or the column beside the text. */
function SlidePhoto({ src, alt, caption, zoom = true, first = false }: { src: string; alt: string; caption?: string; zoom?: boolean; /** 첫 장 배경: 가장 먼저 받는다. */ first?: boolean }) {
  return (
    <figure className={styles.photo} data-guide-shot={zoom ? '' : undefined}>
      <div className={styles.photoFrame}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by the access-checked image route */}
        {zoom ? <ZoomImage src={src} alt={alt} /> : <img src={src} alt={alt} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} />}
      </div>
      {caption && <figcaption><Styled text={caption} /></figcaption>}
    </figure>
  );
}


/** 2·3·4강 교안: one 회's guide as 4기-style slides — a title slide, then each ## section cut to fit. */
/** Storage paths of every file a guide shows, for signing in one call (signMedia). prefix: the Storage folder behind /my/book-images. */
export function guideMedia(guide: Guide, lessonId: string, prefix = 'book/images'): string[] {
  const paths = guide.blocks.flatMap((block) => (block.t === 'shot' || block.t === 'video' ? [block.src] : block.t === 'slides' ? block.items.map((item) => item.src) : []));
  const cover = VISUAL[lessonId]?.cover;
  return [...(cover ? [cover] : []), ...paths].map((path) => `${prefix}/${path}`);
}

export function GuideView({ guide, where, lessonId, files = BOOK_IMAGES_PATH, media }: { guide: Guide; where: string; lessonId: string; files?: string; /** Storage path → signed address (signMedia), under book/images. */ media?: Record<string, string> }) {
  const src: Src = (path) => media?.[`book/images/${path}`] ?? `${files}/${path}`;
  const visual = VISUAL[lessonId];
  const [lead, ...rest] = guide.blocks;
  const body = lead?.t === 'p' ? rest : guide.blocks;
  const sections: { head?: { text: string; id: string }; blocks: Block[] }[] = [{ blocks: [] }];
  for (const block of body) {
    if (block.t === 'h2') sections.push({ head: block, blocks: [] });
    else sections[sections.length - 1].blocks.push(block);
  }
  type Run = { label: string; head: { text: string; id: string }; anchor: string | undefined; blocks: Block[] };
  // One slide run per ## section, or per ### in a group of picture comparisons.
  const grouped = sections.some((section) => isTopicGroup(section.blocks));
  const runs = sections.slice(1).flatMap((section, n): Run[] => {
    const head = section.head!;
    const no = String(n + 1).padStart(2, '0');
    // 1주차: 긴 Prompt는 나눈다. 절 여는 장은 두지 않는다(사용자 지시 2026-12-17 "여는 장 페이지도 빼도 될 것 같아").
    const blocks = visual ? splitLong(section.blocks) : section.blocks;
    if (!isTopicGroup(blocks)) return [{ label: grouped ? stripStyle(guide.title) : no, head, anchor: undefined, blocks }];
    const topics: Run[] = [];
    for (const block of blocks) {
      if (block.t === 'h3') topics.push({ label: stripStyle(head.text), head: block, anchor: topics.length ? undefined : head.id, blocks: [] });
      else if (topics.length) topics[topics.length - 1].blocks.push(block);
    }
    return topics;
  });
  const heads = sections.flatMap((section) => (section.head ? [section.head] : []));
  const render = (block: Block, at: number) => <GuideBlock key={at} block={block} storageKey={`gen5:check:${lessonId}:guide`} src={src} />;
  return (
    <Deck>
      <Slide
        center
        look={visual && 'gen'}
        layout={visual ? 'full' : undefined}
        photos={visual && <SlidePhoto src={src(visual.cover)} alt="" zoom={false} first />}
        label={where}
        title={<Styled text={guide.title} />}
        titleId="guide"
      >
        {lead?.t === 'p' && <p className={styles.slideLead}>{inline(lead.text)}</p>}
        {heads.length > 0 && <div className={styles.chips}>{heads.map((head) => <a key={head.id} href={`#${head.id}`} className={styles.chipLink}><Styled text={head.text} /></a>)}</div>}
        {/* 1주차 표지에는 제목·첫 문장·절 목록만 둔다(사용자 지시 2026-12-17 "표를 빼도"). */}
        {!visual && sections[0].blocks.map(render)}
      </Slide>
      {runs.flatMap((run) => [
        ...keepHeads(packSlides(pieces(run.blocks, render, Boolean(visual)), SLIDE_LINES, visual ? 3 : 0)).map((page, p) => {
          const shots = page.filter((seg) => seg.shot);
          // Beside the text only when there is text to stand beside (a lone ※ note stays under the picture).
          const side = visual && shots.length === 1 && page.some((seg) => !seg.shot && seg.kind !== 'note') ? shots[0].shot! : undefined;
          return (
            <Slide
              key={`${run.head.id}-${p}`}
              look={visual && 'gen'}
              layout={visual ? (side ? 'side' : 'plain') : undefined}
              label={`${run.label}${p ? ' · 이어서' : ''}`}
              title={<Styled text={run.head.text} />}
              titleId={p ? undefined : run.head.id}
              photos={side && <SlidePhoto src={src(side.src)} alt={stripStyle(side.caption)} caption={side.caption} />}
            >
              {p === 0 && run.anchor && <span id={run.anchor} />}
              {page.filter((seg) => !side || seg.shot !== side).map((seg) => seg.el)}
            </Slide>
          );
        }),
      ])}
    </Deck>
  );
}
