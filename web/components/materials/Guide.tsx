import Link from 'next/link';
import type { ReactNode } from 'react';
import { BOOK_IMAGES_PATH } from '@/lib/book';
import type { Block, Guide } from '@/lib/guide';
import { isStyled, parseStyle, stripStyle, styleToCss } from '@/lib/text-style';
import { BasicDiagram } from './BasicDiagrams';
import { Checks } from './Checks';
import { Styled } from './Styled';
import { ZoomImage } from './ZoomImage';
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
    case 'code':
      return (
        <figure className={styles.code}>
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

/** 2강 영상 기본편: one 회's guide as a single reading section. */
export function GuideView({ guide, where, lessonId, files = BOOK_IMAGES_PATH }: { guide: Guide; where: string; lessonId: string; files?: string }) {
  const [lead, ...rest] = guide.blocks;
  return (
    <section className={styles.section} aria-labelledby="guide">
      <header className={styles.head}>
        <span className={styles.eyebrow}>{where}</span>
        <h1 id="guide" className={styles.title}><Styled text={guide.title} /></h1>
        {lead?.t === 'p' && <p className={styles.lead}>{inline(lead.text)}</p>}
      </header>
      {(lead?.t === 'p' ? rest : guide.blocks).map((block, at) => (
        <GuideBlock key={at} block={block} storageKey={`gen5:check:${lessonId}:guide`} files={files} />
      ))}
    </section>
  );
}

/** Table of contents: 큰 제목, and under "따라 하기" each step. */
export function guideToc(guide: Guide) {
  const groups: { label: string; id: string; steps: { id: string; text: string }[] }[] = [];
  for (const block of guide.blocks) {
    if (block.t === 'h2') groups.push({ label: stripStyle(block.text), id: block.id, steps: [] });
    else if (block.t === 'h3') groups[groups.length - 1]?.steps.push({ id: block.id, text: stripStyle(block.text) });
  }
  return groups;
}

/**
 * Left TOC as a tree (user request 2026-11-03): every 회 of the part, and under
 * the open one its sections; a section with steps folds (ReadingNav keeps the one
 * being read open). Phones get the flat chip row of this 회 instead.
 */
export function GuideTocTree({ guide, rounds, currentId, hrefOf }: {
  guide: Guide; rounds: { id: string; title: string }[]; currentId: string; hrefOf: (id: string) => string;
}) {
  const toc = guideToc(guide);
  return (
    <>
    <div className={styles.tree} data-view="wide">
      {rounds.map((round) => round.id === currentId ? (
        <details key={round.id} className={styles.round} open>
          <summary><span aria-current="page">{round.title}</span></summary>
          <div className={styles.sections}>
            {toc.map((group) => group.steps.length ? (
              <details key={group.id} className={styles.fold} data-fold>
                <summary><a href={`#${group.id}`} data-step>{group.label}</a></summary>
                {group.steps.map((step) => <a key={step.id} href={`#${step.id}`} data-step>{step.text}</a>)}
              </details>
            ) : <a key={group.id} href={`#${group.id}`} data-step>{group.label}</a>)}
          </div>
        </details>
      ) : <Link key={round.id} className={styles.roundLink} href={hrefOf(round.id)}>{round.title}</Link>)}
    </div>
    <div className={styles.chips} data-view="narrow">
      {toc.flatMap((group) => group.steps.length ? group.steps.map((step) => ({ id: step.id, text: step.text })) : [{ id: group.id, text: group.label }])
        .map((item) => <a key={item.id} href={`#${item.id}`} data-step>{item.text}</a>)}
    </div>
    </>
  );
}
