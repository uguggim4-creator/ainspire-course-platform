/** One textbook chapter as slides, for both books (1강 기획편 /my/library/book, 연출편 /my/library/directing). */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { Deck, Slide } from '@/components/materials/Deck';
import { Diagram } from '@/components/materials/Diagrams';
import { ReadingLayout, type OutlineItem } from '@/components/materials/ReadingLayout';
import { CopyNotes, Note, TermChips } from '@/components/materials/ReadingTools';
import { Styled } from '@/components/materials/Styled';
import { ZoomImage } from '@/components/materials/ZoomImage';
import { partStatuses } from '@/lib/access';
import { BOOK_IMAGES_PATH, bookChapterPath, loadBook, loadChapter, loadExtras, loadFigures, loadMedia, type BookExtra, type BookKey, type BookMedia, type BookSection, type BookTerm } from '@/lib/book';
import { course, DIRECTING_PART_ID, LIBRARY_PATH, partBack } from '@/lib/catalog';
import { loadPlanningDocGroups } from '@/lib/reading-toc';
import { getSession } from '@/lib/session';
import { lines, packSlides, type Piece } from '@/lib/slides';
import { stripStyle } from '@/lib/text-style';
import { TEXTBOOK_PATH, textbookContents } from '@/lib/textbook';
import { Photo, plannedSlides } from './book-slides';
import styles from '@/components/materials/materials.module.css';

const chapterNumber = (value: string) => (/^\d{1,2}$/.test(value) ? Number(value) : NaN);

/** Which catalog part opens each book, and its name on the page (2026-12-02: 연출편 is its own part). */
const BOOK_PART: Record<BookKey, { partId: string; name: string }> = {
  plan: { partId: course.courseId, name: '기획편' },
  direct: { partId: DIRECTING_PART_ID, name: '연출편' },
};

export async function bookChapterMetadata(raw: string, key: BookKey): Promise<Metadata> {
  const number = chapterNumber(raw);
  const chapter = Number.isNaN(number) ? null : await loadChapter(number, key);
  return { title: chapter ? `${number}장 ${stripStyle(chapter.title)} · ${BOOK_PART[key].name}` : '교재' };
}

export async function renderBookChapter(raw: string, key: BookKey) {
  const number = chapterNumber(raw);
  if (Number.isNaN(number)) notFound();
  const session = await getSession();
  if (!session) redirect('/login');
  const open = (await partStatuses(session.userId)).some((status) => status.open && status.part.id === BOOK_PART[key].partId);
  if (!open) redirect(LIBRARY_PATH);

  const [chapter, book, contents, media, extras, docGroups, figures] = await Promise.all([
    loadChapter(number, key),
    loadBook(key),
    textbookContents(key),
    loadMedia(key),
    loadExtras(key),
    loadPlanningDocGroups({ chapter: number }, key),
    loadFigures(key),
  ]);
  if (!chapter) notFound();

  const chapters = contents?.chapters ?? [];
  const planned = chapter.sections.some((section) => section.slides);
  // 용어가 없는 장은 "다음 장" 한 줄만 남은 빈 슬라이드가 되어, 마지막 실습 장 아래에 적는다(2026-12-11).
  const bridgeHere = Boolean(planned && chapter.bridge && chapter.exercise && !chapter.glossary?.length);
  const part = book?.parts.find((item) => item.id === chapter.partId)?.title;
  const prev = chapters.find((item) => item.number === number - 1);
  const next = chapters.find((item) => item.number === number + 1);
  const terms = new Map((chapter.glossary ?? []).map((term) => [term.id, term]));

  const outline: OutlineItem[] = [
    ...chapter.sections.map((section, idx) => ({
      id: section.id,
      badge: String(idx + 1).padStart(2, '0'),
      label: stripStyle(section.title),
    })),
    ...(chapter.exercise ? [{ id: 'exercise', badge: '실습', label: stripStyle(chapter.exercise.title) }] : []),
    ...((chapter.glossary?.length ?? 0) > 0 ? [{ id: 'glossary', badge: '용어', label: '핵심 용어' }] : []),
  ];

  return (
    <ReadingLayout
      back={partBack(BOOK_PART[key].partId)}
      partTitle={BOOK_PART[key].name}
      groups={docGroups}
      outline={outline}
      resumeLabel={`${number}장`}
      slides
    >
      <Deck>
        <Slide center layout={chapter.cover && 'full'} photos={chapter.cover && <Photo photo={chapter.cover} zoom={false} />} label={`${BOOK_PART[key].name}${part ? ` · ${part}` : ''} · ${String(number).padStart(2, '0')}장`} title={<Styled text={chapter.title} />} titleId="chapter">
          <div data-edit="head">
            <p className={styles.slideLead}><Styled text={chapter.intro} /></p>
            {chapter.outcome && <p className={styles.outcome}><b>핵심 포인트</b><Styled text={chapter.outcome} /></p>}
          </div>
        </Slide>

        {chapter.sections.flatMap((section, index) =>
          sectionSlides({
            section,
            index,
            figures,
            media,
            terms,
            hidden: extras.hide,
            extras: extras.add.filter((extra) => extra.chapter === number && extra.section === section.id),
          }),
        )}

        {chapter.exercise && (() => {
          // 질문이 많으면 슬라이드 한 장에 3개씩 나눈다(글씨가 작아지지 않게, 2026-12-02 질문지로 바꾸며).
          const exercise = chapter.exercise;
          const total = exercise.fields.length;
          const PER = planned ? Math.ceil(total / Math.ceil(total / 3)) : 3; // 4개면 3+1 대신 2+2
          const groups = Array.from({ length: Math.ceil(exercise.fields.length / PER) }, (_, i) => exercise.fields.slice(i * PER, i * PER + PER));
          return groups.map((fields, page) => (
            <Slide
              key={`exercise-${page}`}
              label={groups.length > 1 ? `실습 · ${page + 1}/${groups.length}` : '실습'}
              title={<Styled text={exercise.title} />}
              titleId={page === 0 ? 'exercise' : `exercise-${page + 1}`}
              layout={planned ? 'plain' : undefined}
              foot={page === groups.length - 1 && bridgeHere && <p className={styles.bridge} data-edit="bridge"><Styled text={chapter.bridge!} /></p>}
            >
              {page === 0 && <p><Styled text={exercise.intro} /></p>}
              <ol className={styles.fields} style={{ counterReset: `field ${page * PER}` }}>
                {fields.map((field) => (
                  <li key={field.id ?? field.label}>
                    <b>{field.label}</b>
                    {field.help && <span>{field.help}</span>}
                    {field.example && <em>예: {field.example}</em>}
                    <Note storageKey={`gen5:note:${chapter.id}:${field.id ?? field.label}`} label={`${field.label} 적기`} />
                  </li>
                ))}
              </ol>
              {page === groups.length - 1 && (
                <div className={styles.exerciseFoot}>
                  <CopyNotes />
                  <span className={styles.note}>적은 내용은 이 기기에만 저장</span>
                </div>
              )}
            </Slide>
          ));
        })()}

        {((chapter.glossary?.length ?? 0) > 0 || (chapter.bridge && !bridgeHere)) && (
          <Slide label="정리" title={(chapter.glossary?.length ?? 0) > 0 ? '핵심 용어' : '다음 장'} titleId="glossary" layout={planned ? 'plain' : undefined}>
            {(chapter.glossary?.length ?? 0) > 0 && (
              <dl className={styles.glossary}>
                {chapter.glossary!.map((term) => (
                  <div key={term.id} id={`term-${term.id}`}><dt>{term.term}</dt><dd>{term.definition}{term.caution && <small>주의: {term.caution}</small>}</dd></div>
                ))}
              </dl>
            )}
            {chapter.bridge && <p className={styles.bridge} data-edit="bridge"><Styled text={chapter.bridge} /></p>}
          </Slide>
        )}
      </Deck>

      <div className={styles.foot}>
        {prev ? <Link className={styles.pill} href={bookChapterPath(prev.number, undefined, key)}>← {prev.number}장 {prev.title}</Link> : <span />}
        {next && <Link className={`${styles.pill} ${styles.primary}`} href={bookChapterPath(next.number, undefined, key)}>{next.number}장 {next.title} →</Link>}
      </div>
    </ReadingLayout>
  );
}

/** A textbook section as one or more slides: text first, then each picture, rows, more and terms. */
function sectionSlides({ section, index, figures, media, terms, hidden, extras }: { section: BookSection; index: number; figures: Record<string, string>; media: Record<string, BookMedia>; terms: Map<string, BookTerm>; hidden: Record<string, string>; extras: BookExtra[] }) {
  const items = (section.media ?? []).filter((item) => !hidden[item.id]).map((item) => media[item.id]).filter(Boolean);
  const sectionTerms = (section.terms ?? []).map((id) => terms.get(id)).filter((term): term is BookTerm => Boolean(term));
  const mediaFigures = items.map((item) => (
    <figure key={item.id} className={styles.figure}>
      <div className={styles.figHead}><b>{item.title}</b></div>
      {item.videoSrc
        ? <video src={`${TEXTBOOK_PATH}/${item.videoSrc}`} poster={`${TEXTBOOK_PATH}/${item.src}`} controls muted playsInline preload="none" />
        : <ZoomImage src={`${TEXTBOOK_PATH}/${item.src}`} alt={item.alt ?? item.title} />}
      <figcaption>{item.caption}</figcaption>
    </figure>
  ));
  if (section.slides) {
    return plannedSlides({ section, index, figures, terms: sectionTerms, extras: extras.map((extra, at) => <ExtraFigure key={`x${at}`} extra={extra} />), media: mediaFigures });
  }
  const figure = section.figure && figures[section.figure.id];
  const pieces: Piece<ReactNode>[] = [
    // 도식 중심 절: the diagram first and large, the short text under it.
    ...(figure ? [{ weight: 9, node: <figure key="fig" className={styles.bookFigure} role="img" aria-label={section.figure!.alt} dangerouslySetInnerHTML={{ __html: figure }} /> }] : []),
    { weight: lines(section.lead), node: <p key="lead" className={figure ? styles.figureText : styles.sectionLead}><Styled text={section.lead} /></p> },
    ...section.paragraphs.map((text, at) => ({ weight: lines(text) + 0.4, node: <p key={`p${at}`}><Styled text={text} /></p> })),
    ...(section.key ? [{ weight: lines(section.key) + 1.2, node: <div key="key" className={styles.key}><Styled text={section.key} /></div> }] : []),
    ...extras.map((extra, at) => ({ weight: 10, fresh: true, node: <ExtraFigure key={`x${at}`} extra={extra} /> })),
    ...(section.example ? [{ weight: lines(section.example.text) + 2.5, node: (
      <div key="ex" className={styles.example}>
        <span className={styles.eyebrow}>예시</span>
        <b><Styled text={section.example.title} /></b>
        <p><Styled text={section.example.text} /></p>
      </div>
    ) }] : []),
    ...mediaFigures.map((node) => ({ weight: 10, fresh: true, node })),
    ...((section.rows?.length ?? 0) > 0 ? [{ weight: section.rowsStyle === 'cards' ? 4 : section.rows!.reduce((sum, [label, text]) => sum + Math.max(lines(text, 34), lines(label, 26)) + 1.1, 0), node: (
      <dl key="rows" className={section.rowsStyle === 'cards' ? styles.rowCards : styles.rows}>
        {section.rows!.map(([label, text]) => <div key={label}><dt><Styled text={label} /></dt><dd><Styled text={text} /></dd></div>)}
      </dl>
    ) }] : []),
    ...(section.details ? [{ weight: 2, node: (
      <details key="more" className={styles.more}>
        <summary><Styled text={section.details.title} /></summary>
        {section.details.paragraphs.map((text, at) => <p key={at}><Styled text={text} /></p>)}
      </details>
    ) }] : []),
    ...((section.notes?.length ?? 0) > 0 ? [{ weight: section.notes!.reduce((sum, note) => sum + lines(note, 90), 0.8), node: (
      <ol key="notes" className={styles.notes} aria-label="주석">
        {section.notes!.map((note, at) => <li key={at}><Styled text={note} /></li>)}
      </ol>
    ) }] : []),
    ...(sectionTerms.length > 0 ? [{ weight: 1.5, node: <TermChips key="terms" terms={sectionTerms.map(({ id, term, definition, caution }) => ({ id, term, definition, caution }))} /> }] : []),
  ];
  const layer = section.layer ? (section.layer === 'ai' ? 'AI 기획론' : '기획론') : '';
  return packSlides(pieces).map((page, at) => (
    <Slide
      key={`${section.id}-${at}`}
      label={[String(index + 1).padStart(2, '0'), layer, at ? '이어서' : ''].filter(Boolean).join(' · ')}
      title={<Styled text={section.title} />}
      titleId={at ? undefined : section.id}
    >
      {page}
    </Slide>
  ));
}

/** Site-only figure: side-by-side comparison grid (2–3 items) or single shot / diagram. */
function ExtraFigure({ extra }: { extra: BookExtra }) {
  const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);
  const hasVideo = extra.images?.some((image) => isVideo(image.src)) ?? false;
  const count = Math.min(extra.images?.length ?? 1, 3);
  return (
    <figure className={styles.figure} data-grid={count > 1 ? count : undefined}>
      {extra.title && (
        <div className={styles.figHead}>
          <b>{extra.title}</b>
          {extra.look && <span className={styles.look}><b className={styles.lookLabel}>볼 곳</b>{extra.look}</span>}
        </div>
      )}
      {extra.diagram ? <Diagram id={extra.diagram} /> : (
        <div className={styles.stack} data-count={count}>
          {extra.images?.map((image) => (
            <div key={image.src} className={styles.shot}>
              {isVideo(image.src) ? (
                <video
                  src={`${BOOK_IMAGES_PATH}/${image.src}`}
                  poster={image.poster ? `${BOOK_IMAGES_PATH}/${image.poster}` : undefined}
                  controls
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={image.alt}
                />
              ) : (
                <ZoomImage src={`${BOOK_IMAGES_PATH}/${image.src}`} alt={image.alt} />
              )}
              {image.label && <span className={styles.tag}>{image.label}</span>}
            </div>
          ))}
        </div>
      )}
      <figcaption>
        <Styled text={extra.why} />
        {extra.ai && <small>{hasVideo ? 'AI 생성 영상' : 'AI 생성 이미지'}</small>}
      </figcaption>
    </figure>
  );
}
