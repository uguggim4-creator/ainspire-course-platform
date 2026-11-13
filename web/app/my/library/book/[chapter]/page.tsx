import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Checks } from '@/components/materials/Checks';
import { ReadingNav } from '@/components/materials/ReadingNav';
import { readingFont } from '@/components/materials/readingFont';
import { CopyNotes, Note, TermChips, TextSize } from '@/components/materials/ReadingTools';
import { partStatuses } from '@/lib/access';
import { BOOK_IMAGES_PATH, bookChapterPath, loadBook, loadChapter, loadExtras, loadMedia, type BookExtra, type BookMedia, type BookSection, type BookTerm } from '@/lib/book';
import { Diagram } from '@/components/materials/Diagrams';
import { Styled } from '@/components/materials/Styled';
import { ZoomImage } from '@/components/materials/ZoomImage';
import { course, LIBRARY_PATH, materialPath } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { stripStyle } from '@/lib/text-style';
import { TEXTBOOK_PATH, textbookContents } from '@/lib/textbook';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ chapter: string }> };

const chapterNumber = (value: string) => (/^\d{1,2}$/.test(value) ? Number(value) : NaN);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const number = chapterNumber((await params).chapter);
  const chapter = Number.isNaN(number) ? null : await loadChapter(number);
  return { title: chapter ? `${number}장 ${stripStyle(chapter.title)} · 교재` : '교재' };
}

/**
 * 기획편 교재 inside the site (user request 2026-10-30: read here, not in a new
 * tab, and easy to read). Same reading layout as the lesson materials.
 */
export default async function BookChapterPage({ params }: Props) {
  const { chapter: raw } = await params;
  const number = chapterNumber(raw);
  if (Number.isNaN(number)) notFound();
  const session = await getSession();
  if (!session) redirect('/login');
  const open = (await partStatuses(session.userId)).some((status) => status.open && status.part.id === course.courseId);
  if (!open) redirect(LIBRARY_PATH);

  const [chapter, book, contents, media, extras] = await Promise.all([loadChapter(number), loadBook(), textbookContents(), loadMedia(), loadExtras()]);
  if (!chapter) notFound();
  const chapters = contents?.chapters ?? [];
  const part = book?.parts.find((item) => item.id === chapter.partId)?.title;
  const prev = chapters.find((item) => item.number === number - 1);
  const next = chapters.find((item) => item.number === number + 1);
  // 강별 자료 of 기획편, listed under the chapters in the left table of contents.
  const lessonMaterials = course.lessons.filter((lesson) => (getLessonContent(course.courseId, lesson.id)?.materials.length ?? 0) > 0);
  const terms = new Map((chapter.glossary ?? []).map((term) => [term.id, term]));

  return (
    <div className={`${styles.read} ${readingFont.variable}`}>
      <nav className={styles.toc} aria-label="교재 목차">
        <ReadingNav tocLabel="교재 목차" back={{ href: LIBRARY_PATH, label: '← 강의 자료' }} unit="" resumeLabel={`${number}장`} />
        {/* Chapters only, no list of sections (user request 2026-11-04); phone chips show the number alone. */}
        <div className={styles.tocGroup}>
          {chapters.map((item) => (
            <Link key={item.number} href={bookChapterPath(item.number)} aria-current={item.number === number ? 'page' : undefined}>
              <span>{item.number}장<span className={styles.wideOnly}> {item.title}</span></span>
            </Link>
          ))}
        </div>
        {lessonMaterials.length > 0 && (
          <details className={`${styles.tocGroup} ${styles.others} ${styles.wideOnly}`}>
            <summary className={styles.tocLabel}>영상별 자료</summary>
            {lessonMaterials.map((lesson) => <Link key={lesson.id} href={materialPath(lesson.id)}>{lesson.title}</Link>)}
          </details>
        )}
      </nav>

      <article className={styles.article}>
        <div className={styles.tools}><TextSize /></div>
        <header className={styles.head} data-edit="head">
          <span className={styles.eyebrow}>{part ?? '1강 기획편'}</span>
          <h1 className={styles.title}><Styled text={chapter.title} /></h1>
          <p className={styles.lead}><Styled text={chapter.intro} /></p>
          {chapter.outcome && <p className={styles.outcome}><b>핵심 포인트</b><Styled text={chapter.outcome} /></p>}
        </header>

        {chapter.sections.map((section) => (
          <Section key={section.id} section={section} media={media} terms={terms} hidden={extras.hide}
            extras={extras.add.filter((extra) => extra.chapter === number && extra.section === section.id)} />
        ))}

        {chapter.exercise && (
          <section className={styles.section} aria-labelledby="exercise">
            <span className={styles.eyebrow}>실습</span>
            <h2 id="exercise" className={styles.h2Tight}><Styled text={chapter.exercise.title} /></h2>
            <p><Styled text={chapter.exercise.intro} /></p>
            <p className={styles.note}>적은 내용은 이 기기에만 저장</p>
            <ol className={styles.fields}>
              {chapter.exercise.fields.map((field) => (
                <li key={field.id ?? field.label}>
                  <b>{field.label}</b>
                  {field.help && <span>{field.help}</span>}
                  {field.example && <em>예: {field.example}</em>}
                  <Note storageKey={`gen5:note:${chapter.id}:${field.id ?? field.label}`} label={`${field.label} 적기`} />
                </li>
              ))}
            </ol>
            <CopyNotes />
            <h3 className={styles.h3}>확인할 것</h3>
            <Checks storageKey={`gen5:book:${chapter.id}`} items={chapter.exercise.checklist.map((item) => (typeof item === 'string' ? item : item.text))} />
          </section>
        )}

        {(chapter.glossary?.length ?? 0) > 0 && (
          <details className={styles.more}>
            <summary>용어 {chapter.glossary!.length}개</summary>
            <dl className={styles.glossary}>
              {chapter.glossary!.map((term) => (
                <div key={term.id} id={`term-${term.id}`}><dt>{term.term}</dt><dd>{term.definition}{term.caution && <small>주의: {term.caution}</small>}</dd></div>
              ))}
            </dl>
          </details>
        )}

        {chapter.bridge && <p className={styles.bridge} data-edit="bridge"><Styled text={chapter.bridge} /></p>}
        <div className={styles.foot}>
          {prev ? <Link className={styles.pill} href={bookChapterPath(prev.number)}>← {prev.number}장</Link> : <span />}
          {next && <Link className={`${styles.pill} ${styles.primary}`} href={bookChapterPath(next.number)}>{next.number}장 {next.title} →</Link>}
        </div>
      </article>
    </div>
  );
}

function Section({ section, media, terms, hidden, extras }: { section: BookSection; media: Record<string, BookMedia>; terms: Map<string, BookTerm>; hidden: Record<string, string>; extras: BookExtra[] }) {
  const items = (section.media ?? []).filter((item) => !hidden[item.id]).map((item) => media[item.id]).filter(Boolean);
  const sectionTerms = (section.terms ?? []).map((id) => terms.get(id)).filter((term): term is BookTerm => Boolean(term));
  return (
    <section className={styles.section} aria-labelledby={section.id}>
      <h2 id={section.id}><Styled text={section.title} /></h2>
      <p className={styles.sectionLead}><Styled text={section.lead} /></p>
      {section.paragraphs.map((text, index) => <p key={index}><Styled text={text} /></p>)}
      {section.key && <div className={styles.key}><Styled text={section.key} /></div>}
      {extras.map((extra, index) => <ExtraFigure key={extra.title ?? extra.diagram ?? extra.images?.[0]?.src ?? index} extra={extra} />)}
      {section.example && (
        <div className={styles.example}>
          <span className={styles.eyebrow}>예시</span>
          <b><Styled text={section.example.title} /></b>
          <p><Styled text={section.example.text} /></p>
        </div>
      )}
      {items.map((item) => (
        <figure key={item.id} className={styles.figure}>
          <div className={styles.figHead}><b>{item.title}</b></div>
          {item.videoSrc
            ? <video src={`${TEXTBOOK_PATH}/${item.videoSrc}`} poster={`${TEXTBOOK_PATH}/${item.src}`} controls muted playsInline preload="none" />
            : <ZoomImage src={`${TEXTBOOK_PATH}/${item.src}`} alt={item.alt ?? item.title} />}
          <figcaption>{item.caption}</figcaption>
        </figure>
      ))}
      {(section.rows?.length ?? 0) > 0 && (
        <dl className={styles.rows}>
          {section.rows!.map(([label, text]) => <div key={label}><dt><Styled text={label} /></dt><dd><Styled text={text} /></dd></div>)}
        </dl>
      )}
      {section.details && (
        <details className={styles.more}>
          <summary><Styled text={section.details.title} /></summary>
          {section.details.paragraphs.map((text, index) => <p key={index}><Styled text={text} /></p>)}
        </details>
      )}
      {sectionTerms.length > 0 && <TermChips terms={sectionTerms.map(({ id, term, definition, caution }) => ({ id, term, definition, caution }))} />}
    </section>
  );
}

/** Site-only figure (이미지_계획.md): stacked images/videos or a diagram, with a "볼 곳" caption. */
function ExtraFigure({ extra }: { extra: BookExtra }) {
  const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);
  const hasVideo = extra.images?.some((image) => isVideo(image.src)) ?? false;
  return (
    <figure className={styles.figure}>
      {/* Student test round 2: know what to look at before the pictures. */}
      {extra.title && (
        <div className={styles.figHead}>
          <b>{extra.title}</b>
          {extra.look && <span className={styles.look}><b className={styles.lookLabel}>볼 곳</b>{extra.look}</span>}
        </div>
      )}
      {extra.diagram ? <Diagram id={extra.diagram} /> : (
        <div className={styles.stack}>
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
