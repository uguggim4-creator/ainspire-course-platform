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
import { ZoomImage } from '@/components/materials/ZoomImage';
import { course, LIBRARY_PATH, materialPath } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { TEXTBOOK_PATH, textbookContents } from '@/lib/textbook';
import styles from '@/components/materials/materials.module.css';

type Props = { params: Promise<{ chapter: string }> };

const chapterNumber = (value: string) => (/^\d{1,2}$/.test(value) ? Number(value) : NaN);
const pad = (number: number) => String(number).padStart(2, '0');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const number = chapterNumber((await params).chapter);
  const chapter = Number.isNaN(number) ? null : await loadChapter(number);
  return { title: chapter ? `${pad(number)}장 ${chapter.title} · 교재` : '교재' };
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
  if (!session) redirect(`/login?next=${encodeURIComponent(bookChapterPath(number))}`);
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
  // About 500 Korean characters a minute (readability round 2).
  const text = chapter.sections.flatMap((section) => [section.lead, ...section.paragraphs, section.key ?? '', section.example?.text ?? '', ...(section.details?.paragraphs ?? [])]);
  const minutes = Math.max(1, Math.round(text.join('').replace(/\s/g, '').length / 500));

  return (
    <div className={`${styles.read} ${readingFont.variable}`}>
      <nav className={styles.toc} aria-label="교재 목차">
        <ReadingNav tocLabel="교재 목차" back={{ href: LIBRARY_PATH, label: '← 강의 자료' }} unit="절" resumeLabel={`${pad(number)}장`} />
        <div className={styles.tocGroup}>
          <span className={styles.tocLabel}>{pad(number)}장 · 이 장의 절</span>
          {chapter.sections.map((section) => <a key={section.id} href={`#${section.id}`} data-step>{section.title}</a>)}
          {chapter.exercise && <a href="#exercise">실습 · {chapter.exercise.title}</a>}
        </div>
        <details className={`${styles.tocGroup} ${styles.others} ${styles.wideOnly}`}>
          <summary className={styles.tocLabel}>다른 장 보기</summary>
          {chapters.map((item) => (
            <Link key={item.number} href={bookChapterPath(item.number)} aria-current={item.number === number ? 'page' : undefined}>
              {pad(item.number)} {item.title}
            </Link>
          ))}
        </details>
        {lessonMaterials.length > 0 && (
          <details className={`${styles.tocGroup} ${styles.others} ${styles.wideOnly}`}>
            <summary className={styles.tocLabel}>강별 자료</summary>
            {lessonMaterials.map((lesson) => <Link key={lesson.id} href={materialPath(lesson.id)}>{lesson.title}</Link>)}
          </details>
        )}
      </nav>

      <article className={styles.article}>
        <div className={styles.tools}><TextSize /></div>
        <header className={styles.head}>
          <span className={styles.eyebrow}>1강 기획편 · 교재 {pad(number)}장{part ? ` · ${part}` : ''}</span>
          <h1 className={styles.title}>{chapter.title}</h1>
          <p className={styles.lead}>{chapter.intro}</p>
          <p className={styles.meta}>약 {minutes}분 · 절 {chapter.sections.length}개{chapter.exercise ? ' · 실습 1개' : ''}</p>
          {chapter.outcome && <p className={styles.outcome}><b>이 장을 마치면</b>{chapter.outcome}</p>}
        </header>

        {chapter.sections.map((section) => (
          <Section key={section.id} section={section} media={media} terms={terms} hidden={extras.hide}
            extras={extras.add.filter((extra) => extra.chapter === number && extra.section === section.id)} />
        ))}

        {chapter.exercise && (
          <section className={styles.section} aria-labelledby="exercise">
            <span className={styles.eyebrow}>실습</span>
            <h2 id="exercise" className={styles.h2Tight}>{chapter.exercise.title}</h2>
            <p>{chapter.exercise.intro}</p>
            {chapter.exercise.fields.some((field) => field.example) && (
              <section className={styles.result} aria-label="완성 예시">
                <span className={styles.eyebrow}>완성 예시 · {extras.results[String(number)] ?? chapter.exercise.title}</span>
                <dl>
                  {chapter.exercise.fields.filter((field) => field.example).map((field) => (
                    <div key={field.id ?? field.label}><dt>{field.label}</dt><dd>{field.example}</dd></div>
                  ))}
                </dl>
                <small>교재 예제로 채운 모습이에요. 아래 칸에 내 기획으로 적어 보세요.</small>
              </section>
            )}
            <p className={styles.note}>항목마다 "적어 보기"를 누르면 바로 적을 수 있어요. 적은 내용은 이 기기에만 저장돼요. 지금 적기 어렵다면 읽기만 하고 넘어가도 돼요.</p>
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
            <summary>이 장의 용어 {chapter.glossary!.length}개</summary>
            <dl className={styles.glossary}>
              {chapter.glossary!.map((term) => (
                <div key={term.id} id={`term-${term.id}`}><dt>{term.term}</dt><dd>{term.definition}{term.caution && <small>주의: {term.caution}</small>}</dd></div>
              ))}
            </dl>
          </details>
        )}
        {(chapter.sources?.length ?? 0) > 0 && (
          <details className={styles.more}>
            <summary>출처</summary>
            <ul className={styles.sources}>{chapter.sources!.map((source) => <li key={source}>{source}</li>)}</ul>
            {chapter.sourceNote && <p className={styles.note}>{chapter.sourceNote}</p>}
          </details>
        )}

        {chapter.bridge && <p className={styles.bridge}>{chapter.bridge}</p>}
        <div className={styles.foot}>
          {prev ? <Link className={styles.pill} href={bookChapterPath(prev.number)}>← {pad(prev.number)}장</Link> : <span />}
          {next && <Link className={`${styles.pill} ${styles.primary}`} href={bookChapterPath(next.number)}>{pad(next.number)}장 {next.title} →</Link>}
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
      <h2 id={section.id}>{section.title}</h2>
      {sectionTerms.length > 0 && <TermChips terms={sectionTerms.map(({ id, term, definition, caution }) => ({ id, term, definition, caution }))} />}
      <p className={styles.sectionLead}>{section.lead}</p>
      {section.paragraphs.map((text, index) => <p key={index}>{text}</p>)}
      {section.key && <div className={styles.key}>{section.key}</div>}
      {extras.map((extra) => <ExtraFigure key={extra.title} extra={extra} />)}
      {section.example && (
        <div className={styles.example}>
          <span className={styles.eyebrow}>예시</span>
          <b>{section.example.title}</b>
          <p>{section.example.text}</p>
        </div>
      )}
      {items.map((item) => (
        <figure key={item.id} className={styles.figure}>
          <div className={styles.figHead}><b>{item.title}</b></div>
          {item.videoSrc
            ? <video src={`${TEXTBOOK_PATH}/${item.videoSrc}`} poster={`${TEXTBOOK_PATH}/${item.src}`} controls muted playsInline preload="none" />
            : <ZoomImage src={`${TEXTBOOK_PATH}/${item.src}`} alt={item.alt ?? item.title} />}
          <figcaption>{item.caption}{item.source && <small>{item.source}</small>}</figcaption>
        </figure>
      ))}
      {(section.rows?.length ?? 0) > 0 && (
        <dl className={styles.rows}>
          {section.rows!.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
        </dl>
      )}
      {section.details && (
        <details className={styles.more}>
          <summary>{section.details.title}</summary>
          {section.details.paragraphs.map((text, index) => <p key={index}>{text}</p>)}
        </details>
      )}
    </section>
  );
}

/** Site-only figure (이미지_계획.md): stacked images or a diagram, with a "볼 곳" caption. */
function ExtraFigure({ extra }: { extra: BookExtra }) {
  return (
    <figure className={styles.figure}>
      {/* Student test round 2: know what to look at before the pictures. */}
      <div className={styles.figHead}>
        <b>{extra.title}</b>
        <span className={styles.look}><b className={styles.lookLabel}>볼 곳</b>{extra.look}</span>
      </div>
      {extra.diagram ? <Diagram id={extra.diagram} /> : (
        <div className={styles.stack}>
          {extra.images?.map((image) => (
            <div key={image.src} className={styles.shot}>
              <ZoomImage src={`${BOOK_IMAGES_PATH}/${image.src}`} alt={image.alt} />
              {image.label && <span className={styles.tag}>{image.label}</span>}
            </div>
          ))}
        </div>
      )}
      <figcaption>
        {extra.why}
        {extra.ai && <small>AI 생성 이미지</small>}
      </figcaption>
    </figure>
  );
}
