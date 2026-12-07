import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Icon } from '@/components/frame/Icon';
import { partStatuses } from '@/lib/access';
import { ADVANCED_PATH, ADVANCED_PART_ID, course, DIRECTING_PART_ID, LIBRARY_PATH, lessonLabel, lessonName, materialPath, weekLabel, weekOfPart, weekPath, type Part } from '@/lib/catalog';
import { bookChapterPath, loadBook, loadChapter, type BookKey } from '@/lib/book';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import dash from '@/components/dashboard/dashboard.module.css';
import styles from './library.module.css';

/**
 * /my/library/<part slug>: one card per chapter of that part, like the 2강 기획 심화편
 * index (사용자 지시 2026-12-04). A chapter card opens its slides.
 */
type Card = { key: string; num: string; title: string; points: string[]; foot: string; href: string };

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

export async function ChapterIndex({ part }: { part: Part }) {
  const session = await getSession();
  if (!session) redirect('/login');
  if (part.id === ADVANCED_PART_ID) redirect(`${ADVANCED_PATH}/index.html`);
  const status = (await partStatuses(session.userId)).find((item) => item.part.id === part.id);
  if (!status?.open) redirect(LIBRARY_PATH);

  const cards = part.id === course.courseId ? await bookCards('plan')
    : part.id === DIRECTING_PART_ID ? await bookCards('direct')
    : guideCards(part);
  const tone = TONES[part.id] ?? 'violet';
  const week = weekOfPart(part.id);
  const back = week && week.partIds.length > 1 ? { href: weekPath(week), label: `← ${weekLabel(week)} ${week.title}` } : { href: LIBRARY_PATH, label: '← 강의 자료' };

  return (
    <div className={dash.dash}>
      <header className={dash.span2} style={{ padding: '8px 4px 4px' }}>
        <Link href={back.href} className={dash.muted} style={{ fontSize: 14 }}>{back.label}</Link>
        {week && <p className={dash.muted} style={{ margin: '6px 0 0', fontSize: 14 }}>{weekLabel(week)} · {week.title}</p>}
        <h1 style={{ margin: '6px 0 0', fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>{part.name}</h1>
      </header>
      <div className={`${dash.span2} ${styles.grid}`}>
        {cards.map((card) => (
          <Link key={card.key} className={styles.card} href={card.href}>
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
    </div>
  );
}
