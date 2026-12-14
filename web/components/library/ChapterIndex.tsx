import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Icon } from '@/components/frame/Icon';
import { partStatuses } from '@/lib/access';
import { ADVANCED_PATH, ADVANCED_PART_ID, course, DIRECTING_PART_ID, LIBRARY_PATH, lessonLabel, lessonName, materialPath, weekLabel, weekOfPart, weekPath, type Part, type Week } from '@/lib/catalog';
import { bookChapterPath, loadBook, loadChapter, type BookKey } from '@/lib/book';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import dash from '@/components/dashboard/dashboard.module.css';
import styles from './library.module.css';

/**
 * /my/library/<part slug>: one card per chapter of that part, like the 심화 이론
 * index (사용자 지시 2026-12-04). A chapter card opens its slides.
 */
type Card = { key: string; num: string; title: string; points: string[]; foot: string; href: string; /** A stored HTML page, not a page of this app. */ file?: boolean };

const TONES: Record<string, 'violet' | 'teal' | 'amber'> = { [DIRECTING_PART_ID]: 'teal', 'gen5-basic': 'teal', 'gen5-part3': 'amber', 'gen5-part4': 'violet' };

async function bookCards(key: BookKey): Promise<Card[]> {
  const book = await loadBook(key);
  if (!book) return [];
  const chapters = await Promise.all(book.chapters.map((_, index) => loadChapter(index + 1, key)));
  return chapters.flatMap((chapter) => {
    if (!chapter) return [];
    const fields = chapter.exercise?.fields.length ?? 0;
    const terms = chapter.glossary?.length ?? 0;
    const checks = chapter.exercise?.checklist.length ?? 0;
    return [{
      key: String(chapter.number), num: String(chapter.number).padStart(2, '0'), title: chapter.title,
      points: [`절 ${chapter.sections.length}개${fields ? ` · 실습 ${fields}칸` : ''}`, [terms && `용어 ${terms}개`, checks && `체크 ${checks}개`].filter(Boolean).join(' · ')].filter(Boolean),
      foot: '교재', href: bookChapterPath(chapter.number, undefined, key),
    }];
  });
}

function guideCards(part: Part): Card[] {
  return part.lessonIds.flatMap((id) => {
    const lesson = course.lessons.find((item) => item.id === id);
    if (!lesson || !getLessonContent(course.courseId, id)?.guide) return [];
    const label = lessonLabel(lesson);
    return [{
      key: id, num: label === '부록' ? '부록' : label.replace(/장$/, '').padStart(2, '0'), title: lessonName(lesson),
      points: lesson.question ? [lesson.question] : [], foot: '교안', href: materialPath(id),
    }];
  });
}

/** 3주차 HTML 교재(/my/advanced/adv-NN.html)의 장. 교재 파일의 목록에서 옮김(사용자 지시 2026-12-11); 장마다 절 5개 · 실습 3칸 · 체크 3개. */
const ADVANCED_CHAPTERS = [
  { title: '이야기의 본질', terms: 10, slides: 59 },
  { title: '전제와 로그라인', terms: 9, slides: 66 },
  { title: '인물 ① 욕망·필요·결핍', terms: 7, slides: 59 },
  { title: '인물 ② 압력 아래의 선택과 변화', terms: 8, slides: 60 },
  { title: '갈등 설계', terms: 9, slides: 55 },
  { title: '구조', terms: 14, slides: 60 },
  { title: '장면과 비트', terms: 8, slides: 61 },
  { title: '정보 설계', terms: 7, slides: 56 },
  { title: '서브텍스트와 절제', terms: 11, slides: 59 },
  { title: '통합 워크숍', terms: 5, slides: 68 },
];

function advancedCards(): Card[] {
  return ADVANCED_CHAPTERS.map(({ title, terms, slides }, index) => {
    const num = String(index + 1).padStart(2, '0');
    return { key: num, num, title, points: ['절 5개 · 실습 3칸', `용어 ${terms}개 · 체크 3개`], foot: `교재 · 슬라이드 ${slides}장`, href: `${ADVANCED_PATH}/adv-${num}.html`, file: true };
  });
}

const partCards = async (part: Part): Promise<Card[]> => (part.id === course.courseId ? bookCards('plan')
  : part.id === DIRECTING_PART_ID ? bookCards('direct')
  : part.id === ADVANCED_PART_ID ? advancedCards()
  : guideCards(part));

function CardGrid({ cards, tone }: { cards: Card[]; tone: 'violet' | 'teal' | 'amber' }) {
  return (
    <div className={`${dash.span2} ${styles.grid}`}>
      {cards.map((card) => (
        <Link key={card.key} className={styles.card} href={card.href} prefetch={card.file ? false : undefined}>
          <span className={styles.cardTop} aria-hidden="true">
            <span className={`${styles.ic} ${styles[tone]}`}><Icon name="read" /></span>
            <span className={styles.num}>{card.num}</span>
          </span>
          <strong className={styles.title}>{card.title}</strong>
          <span className={styles.points}>{card.points.map((point) => <span key={point}>{point}</span>)}</span>
          <span className={styles.foot}><span className={styles.footText}>{card.foot}</span></span>
        </Link>
      ))}
    </div>
  );
}

const H1 = { margin: '6px 0 0', fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 } as const;

export async function ChapterIndex({ part }: { part: Part }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const status = (await partStatuses(session.userId)).find((item) => item.part.id === part.id);
  if (!status?.open) redirect(LIBRARY_PATH);

  const cards = await partCards(part);
  const tone = TONES[part.id] ?? 'violet';
  const week = weekOfPart(part.id);
  // One line: "1주차 초보자 가이드 : AI 생성 기본" (사용자 지시 2026-12-11). The part name is left out when the week has the same name.
  const title = week ? `${weekLabel(week)} ${week.title}${week.title === part.name ? '' : ` : ${part.name}`}` : part.name;
  const back = week && week.partIds.length > 1 ? { href: weekPath(week), label: `← ${weekLabel(week)}` } : { href: LIBRARY_PATH, label: '← 강의 자료' };

  return (
    <div className={dash.dash}>
      <header className={dash.span2} style={{ padding: '8px 4px 4px' }}>
        <Link href={back.href} className={dash.muted} style={{ fontSize: 14 }}>{back.label}</Link>
        <h1 style={H1}>{title}</h1>
      </header>
      <CardGrid cards={cards} tone={tone} />
    </div>
  );
}

/**
 * /my/library/wN for a week with two or more parts: every chapter card of the
 * week on one page, under its part's name (사용자 지시 2026-12-14, no card per
 * part in between). Parts the member has not opened are left out.
 */
export async function WeekChapterIndex({ week }: { week: Week }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const statuses = await partStatuses(session.userId);
  const open = week.partIds.flatMap((id) => statuses.filter((item) => item.part.id === id && item.open).map((item) => item.part));
  if (!open.length) redirect(LIBRARY_PATH);
  const groups = await Promise.all(open.map(async (part) => ({ part, cards: await partCards(part) })));

  return (
    <div className={dash.dash}>
      <header className={dash.span2} style={{ padding: '8px 4px 4px' }}>
        <Link href={LIBRARY_PATH} className={dash.muted} style={{ fontSize: 14 }}>← 강의 자료</Link>
        <h1 style={H1}>{weekLabel(week)} {week.title}</h1>
      </header>
      {groups.map(({ part, cards }) => (
        <section key={part.id} className={dash.span2} style={{ display: 'grid', gap: 12 }} aria-labelledby={`part-${part.id}`}>
          <h2 id={`part-${part.id}`} style={{ margin: '10px 4px 0', fontSize: 18, fontWeight: 700 }}>{part.name}</h2>
          <CardGrid cards={cards} tone={TONES[part.id] ?? 'violet'} />
        </section>
      ))}
    </div>
  );
}
