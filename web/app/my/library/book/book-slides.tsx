/** A textbook section in the 3주차 format (사용자 승인 2026-12-11): an opening slide, then the slides its `slides` list names. */
import type { ReactNode } from 'react';
import { Slide } from '@/components/materials/Deck';
import { TermChips } from '@/components/materials/ReadingTools';
import { Styled } from '@/components/materials/Styled';
import { ZoomImage } from '@/components/materials/ZoomImage';
import { BOOK_IMAGES_PATH, type BookBlock, type BookPhoto, type BookSection, type BookTerm } from '@/lib/book';
import styles from '@/components/materials/materials.module.css';

/** A photo or clip of a past work. Backgrounds (zoom false) are not buttons. */
export function Photo({ photo, zoom = true }: { photo: BookPhoto; zoom?: boolean }) {
  const src = `${BOOK_IMAGES_PATH}/${photo.src}`;
  const video = /\.(mp4|webm)$/i.test(photo.src);
  return (
    <figure className={styles.photo} style={photo.focus ? ({ '--focus': photo.focus } as React.CSSProperties) : undefined}>
      <div className={styles.photoFrame}>
        {video
          ? <video src={src} poster={photo.poster && `${BOOK_IMAGES_PATH}/${photo.poster}`} controls muted loop playsInline preload="none" aria-label={photo.alt} />
          // eslint-disable-next-line @next/next/no-img-element -- served by the access-checked image route
          : zoom ? <ZoomImage src={src} alt={photo.alt} /> : <img src={src} alt={photo.alt} loading="lazy" />}
      </div>
      {(photo.caption || photo.credit) && (
        <figcaption>{photo.caption && <Styled text={photo.caption} />}{photo.credit && <small>〈{photo.credit}〉 {video ? '클립' : '스틸'}</small>}</figcaption>
      )}
    </figure>
  );
}

type Compare = { label: string; quote: string; text?: string; example?: string; kind?: 'no' | 'yes' };
const Compared = ({ items, source }: { items: Compare[]; source?: string }) => (
  <div className={styles.cmp} data-source={source}>
    {items.map((item) => (
      <CompareBox key={item.label} item={item} />
    ))}
  </div>
);
const CompareBox = ({ item }: { item: Compare }) => (
  <div className={item.kind && styles[item.kind]}>
    <b>{item.label}</b>
    <span className={styles.quote}><Styled text={item.quote} /></span>
    {item.text && <span><Styled text={item.text} /></span>}
    {item.example && <div className={styles.eg}><i>예시</i><span><Styled text={item.example} /></span></div>}
  </div>
);
/** 차례가 있는 단계. 그림 도식은 화면 폭만큼 통째로 커져 제목보다 글자가 커지므로 글로 그린다 (사용자 지적 2026-12-11). */
const Steps = ({ title, items, list }: { title?: string; items: string[][]; list?: boolean }) => (
  <>
    {title && <p className={styles.stepsTitle}><Styled text={title} /></p>}
    <ol className={list ? styles.stepList : styles.stepCards}>
      {items.map(([name, text]) => <li key={name}><b><Styled text={name} /></b><span><Styled text={text} /></span></li>)}
    </ol>
  </>
);
const PairTable = ({ heads, rows }: { heads: string[]; rows: string[][] }) => (
  <div className={styles.pairTable}>
    <div className={styles.pairHeads}>{heads.map((head) => <b key={head}><Styled text={head} /></b>)}</div>
    {rows.map(([who, left, right]) => (
      <div key={who} className={styles.pairRow}>
        <b><Styled text={who} /></b>
        <p data-head={heads[0]}><Styled text={left} /></p>
        <p data-head={heads[1]}><Styled text={right} /></p>
      </div>
    ))}
  </div>
);
const Bar = ({ parts }: { parts: { title: string; text: string; w: number; marks?: { at: number; text: string }[] }[] }) => (
  <div className={styles.bar} style={{ '--parts': parts.map((part) => `minmax(0, ${part.w}fr)`).join(' ') } as React.CSSProperties}>
    {parts.map((part) => (
      <div key={part.title}>
        <b><Styled text={part.title} /></b>
        <span><Styled text={part.text} /></span>
        {part.marks?.map((mark) => <i key={mark.text} style={{ '--at': `${mark.at}%` } as React.CSSProperties}><Styled text={mark.text} /></i>)}
      </div>
    ))}
  </div>
);
/** 상자마다 사진이 한 장씩 있으면 한 줄에 상자 하나와 그 사진을 나란히 (사용자 지시 2026-12-11). */
const Pairs = ({ items, photos }: { items: Compare[]; photos: BookPhoto[] }) => (
  <div className={styles.pairs}>
    {items.map((item, at) => (
      <div key={item.label} className={styles.pair}>
        <div className={styles.cmp}><CompareBox item={item} /></div>
        <Photo photo={photos[at]} />
      </div>
    ))}
  </div>
);
const Cards = ({ rows, ask }: { rows: string[][]; ask?: boolean }) => (
  <dl className={styles.cards} data-ask={ask ? '' : undefined} style={{ '--cols': rows.length === 4 ? 2 : rows.length } as React.CSSProperties}>
    {rows.map(([label, text]) => <div key={label}><dt><Styled text={label} /></dt><dd><Styled text={text} /></dd></div>)}
  </dl>
);

/** 예시: "✕ … / ○ …" and "… → …" as two boxes, a request to AI as a Prompt box, anything else as an example box. */
function Example({ title, text }: { title: string; text: string }) {
  const pair = /^✕\s*([\s\S]+?)\s*\/\s*○\s*([\s\S]+)$/.exec(text) ?? (title.startsWith('이렇게') ? /^([\s\S]+?)\s*→\s*([\s\S]+)$/.exec(text) : null);
  if (pair) return <Compared source={text} items={[{ label: '고치기 전', quote: pair[1], kind: 'no' }, { label: '고친 뒤', quote: pair[2], kind: 'yes' }]} />;
  if (title === '요청 예') return <figure className={styles.code}><figcaption>예시 · 요청 문구</figcaption><pre><code><Styled text={text} /></code></pre></figure>;
  return (
    <div className={styles.example}>
      <span className={styles.eyebrow}>예시</span>
      <b><Styled text={title} /></b>
      <p><Styled text={text} /></p>
    </div>
  );
}

export function plannedSlides({ section, index, figures, extras, media, terms }: {
  section: BookSection; index: number; figures: Record<string, string>; terms: BookTerm[];
  /** The section's other pictures, already drawn, for X0.. and M0.. */
  extras: ReactNode[]; media: ReactNode[];
}) {
  const number = String(index + 1).padStart(2, '0');
  const plan = section.slides ?? [];
  const named = new Set(plan.flatMap((slide) => slide.blocks).filter((block) => typeof block === 'string'));
  // A paragraph added later in EDIT has no place yet: it goes on the section's last slide.
  const rest = section.paragraphs.flatMap((_, at) => (named.has(`P${at}`) ? [] : [`P${at}`]));
  // 사진이 있는 절만 첫 장을 따로 둔다. 사진이 없으면 제목만 뜬 빈 장이 되어 첫 내용 장에 합친다(2026-12-11).
  const opening = Boolean(section.cover);

  const draw = (block: BookBlock, key: string): ReactNode => {
    if (typeof block !== 'string') {
      if ('cmp' in block) return <Compared key={key} items={block.cmp} />;
      if ('cards' in block) return <Cards key={key} rows={block.cards} />;
      if ('label' in block) return <p key={key} className={styles.stepsTitle}><Styled text={block.label} /></p>;
      if ('result' in block) return <div key={key} className={styles.result}><b><Styled text={block.result[0]} /></b><span><Styled text={block.result[1]} /></span></div>;
      if ('pairs' in block) return <PairTable key={key} {...block.pairs} />;
      if ('bar' in block) return <Bar key={key} parts={block.bar} />;
      if ('steps' in block) return <Steps key={key} {...block.steps} />;
      if ('example' in block) return <Example key={key} {...block.example} />;
      return <div key={key} className={`${styles.call} ${styles.tip}`}><b><Styled text={block.tip.title} /></b> <Styled text={block.tip.text} /></div>;
    }
    const at = Number(block.slice(1));
    const figure = section.figure && figures[section.figure.id];
    switch (block[0]) {
      case 'L': return <p key={key}><Styled text={section.lead} /></p>;
      case 'P': return section.paragraphs[at] ? <p key={key}><Styled text={section.paragraphs[at]} /></p> : null;
      case 'F': return figure ? <figure key={key} className={styles.bookFigure} role="img" aria-label={section.figure!.alt} dangerouslySetInnerHTML={{ __html: figure }} /> : null;
      case 'E': return section.example ? <Example key={key} {...section.example} /> : null;
      case 'K': return section.key ? <div key={key} className={styles.key}><Styled text={section.key} /></div> : null;
      case 'Q': return <Cards key={key} rows={section.rows ?? []} ask />;
      case 'R': return section.rowsStyle === 'cards'
        ? <dl key={key} className={styles.rowCards}>{section.rows?.map(([label, text]) => <div key={label}><dt><Styled text={label} /></dt><dd><Styled text={text} /></dd></div>)}</dl>
        : <Cards key={key} rows={section.rows ?? []} />;
      case 'X': return extras[at] ?? null;
      case 'M': return media[at] ?? null;
      default: return null;
    }
  };

  return [
    ...(opening ? [
      <Slide key={section.id} layout="cover" label={number} title={<Styled text={section.title} />} titleId={section.id} photos={section.cover && <Photo photo={section.cover} zoom={false} />}>
        <p className={styles.sectionLead}><Styled text={section.lead} /></p>
      </Slide>,
    ] : []),
    ...plan.map((slide, at) => {
      const last = at === plan.length - 1;
      const first = !opening && at === 0;
      const paired = slide.photos && slide.photos.length > 1 && slide.blocks.some((block) => typeof block !== 'string' && 'cmp' in block && block.cmp.length === slide.photos!.length) ? slide.photos : null;
      const hasNotes = last && (section.notes?.length ?? 0) > 0;
      return (
        <Slide
          key={`${section.id}-${at}`}
          layout={slide.photos && !paired ? 'side' : 'plain'}
          label={!slide.title ? number : <>{number} · <Styled text={first ? slide.title : section.title} /></>}
          title={<Styled text={first ? section.title : slide.title ?? section.title} />}
          titleId={first ? section.id : undefined}
          photos={!paired && slide.photos?.map((photo) => <Photo key={photo.src} photo={photo} />)}
          foot={(hasNotes || (last && terms.length > 0)) && (
            <>
              {hasNotes && <ol className={styles.notes} aria-label="주석">{section.notes!.map((note, n) => <li key={n}><Styled text={note} /></li>)}</ol>}
              {last && terms.length > 0 && <TermChips terms={terms.map(({ id, term, definition, caution }) => ({ id, term, definition, caution }))} />}
            </>
          )}
        >
          {[...(first && !named.has('L') ? ['L' as BookBlock] : []), ...slide.blocks, ...(last ? rest : [])].map((block, n) => (
            paired && typeof block !== 'string' && 'cmp' in block ? <Pairs key={n} items={block.cmp} photos={paired} /> : draw(block, String(n))
          ))}
        </Slide>
      );
    }),
  ];
}
