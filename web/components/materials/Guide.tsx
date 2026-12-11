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

function GuideBlock({ block, storageKey, files }: { block: Block; storageKey: string; files: string }) {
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
          <ZoomImage src={`${files}/${block.src}`} alt={stripStyle(block.caption)} />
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
                  ? <video src={`${files}/${item.src}#t=0.5`} controls playsInline preload="metadata" aria-label={item.label} />
                  : <ZoomImage src={`${files}/${item.src}`} alt={item.label} />}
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
            ? <video src={`${files}/${block.src}#t=0.5`} controls playsInline preload="metadata" aria-label={stripStyle(block.caption)} />
            : <video src={`${files}/${block.src}`} autoPlay muted loop playsInline controls preload="metadata" aria-label={stripStyle(block.caption)} />}
          <figcaption><Styled text={block.caption} /></figcaption>
        </figure>
      );
  }
}

/** Blocks alone, for the local editor's preview of one section (app/edit). */
export function GuideBlocks({ blocks, lessonId, files }: { blocks: Block[]; lessonId: string; files: string }) {
  return blocks.map((block, at) => <GuideBlock key={at} block={block} storageKey={`gen5:check:${lessonId}:guide`} files={files} />);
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

/** Blocks as slide pieces. */
function pieces(blocks: Block[], render: (block: Block, at: number) => ReactNode): Piece<ReactNode>[] {
  const out: Piece<ReactNode>[] = [];
  blocks.forEach((block, at) => {
    // A picture row fills a slide of its own, so the pictures show large.
    if (block.t === 'slides' && !block.small) {
      out.push({ weight: SLIDE_LINES, node: render(block, at), fresh: true, alone: true });
      return;
    }
    // A translation right after its Prompt stays on the Prompt's slide, unless both are long (여러 샷 영상 Prompt).
    const last = out[out.length - 1];
    if (block.t === 'code' && blocks[at - 1]?.t === 'code' && last && last.weight + weight(block) < 60) {
      last.node = [last.node, render(block, at)];
      last.weight += weight(block);
      return;
    }
    out.push({ weight: weight(block), alone: block.t === 'code' && weight(block) > 30, node: render(block, at), fresh: ['h3', 'shot', 'video', 'code'].includes(block.t) });
  });
  return out;
}

/** 2·3·4강 교안: one 회's guide as 4기-style slides — a title slide, then each ## section cut to fit. */
export function GuideView({ guide, where, lessonId, files = BOOK_IMAGES_PATH }: { guide: Guide; where: string; lessonId: string; files?: string }) {
  const [lead, ...rest] = guide.blocks;
  const body = lead?.t === 'p' ? rest : guide.blocks;
  const sections: { head?: { text: string; id: string }; blocks: Block[] }[] = [{ blocks: [] }];
  for (const block of body) {
    if (block.t === 'h2') sections.push({ head: block, blocks: [] });
    else sections[sections.length - 1].blocks.push(block);
  }
  // One slide run per ## section, or per ### in a group of picture comparisons.
  const grouped = sections.some((section) => isTopicGroup(section.blocks));
  const runs = sections.slice(1).flatMap((section, n) => {
    const head = section.head!;
    if (!isTopicGroup(section.blocks)) return [{ label: grouped ? stripStyle(guide.title) : String(n + 1).padStart(2, '0'), head, anchor: undefined as string | undefined, blocks: section.blocks }];
    const topics: { label: string; head: { text: string; id: string }; anchor: string | undefined; blocks: Block[] }[] = [];
    for (const block of section.blocks) {
      if (block.t === 'h3') topics.push({ label: stripStyle(head.text), head: block, anchor: topics.length ? undefined : head.id, blocks: [] });
      else topics[topics.length - 1].blocks.push(block);
    }
    return topics;
  });
  const heads = sections.flatMap((section) => (section.head ? [section.head] : []));
  const render = (block: Block, at: number) => <GuideBlock key={at} block={block} storageKey={`gen5:check:${lessonId}:guide`} files={files} />;
  return (
    <Deck>
      <Slide center label={where} title={<Styled text={guide.title} />} titleId="guide">
        {lead?.t === 'p' && <p className={styles.slideLead}>{inline(lead.text)}</p>}
        {heads.length > 0 && <div className={styles.chips}>{heads.map((head) => <a key={head.id} href={`#${head.id}`} className={styles.chipLink}><Styled text={head.text} /></a>)}</div>}
        {sections[0].blocks.map(render)}
      </Slide>
      {runs.flatMap((run) => packSlides(pieces(run.blocks, render)).map((page, p) => (
        <Slide
          key={`${run.head.id}-${p}`}
          label={`${run.label}${p ? ' · 이어서' : ''}`}
          title={<Styled text={run.head.text} />}
          titleId={p ? undefined : run.head.id}
        >
          {p === 0 && run.anchor && <span id={run.anchor} />}
          {page}
        </Slide>
      )))}
    </Deck>
  );
}
