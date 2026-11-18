import { redirect } from 'next/navigation';
import { LibraryView, type LibraryPart } from '@/components/library/LibraryView';
import { partStatuses } from '@/lib/access';
import { course, materialPath, SITE_LINKS } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { bookChapterPath } from '@/lib/book';
import { textbookContents } from '@/lib/textbook';
import styles from '@/components/dashboard/dashboard.module.css';

/**
 * 강의 자료 tab: one card per part that has something to read (기획편 교재,
 * 영상 기본편 교안). The card opens the first page; chapters and 회 are in the
 * reading page's left table of contents. Locked parts get no link.
 */
/** Card text for the parts read as 회 guides (2강, 3강, 4강). */
const GUIDE_CARDS: Record<string, Pick<LibraryPart, 'tone' | 'points'>> = {
  'gen5-basic': { tone: 'teal', points: ['컷 · 화면 → 움직임 · 색 · 소리', '다듬기 → AI · Export'] },
  'gen5-part3': { tone: 'amber', points: ['Claude Code · Codex · 지시문', 'FFmpeg · FilmCraft · CapCut · Premiere MCP'] },
  'gen5-part4': { tone: 'violet', points: ['Text to Image · Reference · 부분 수정', 'Image to Video · Upscale · 음성 · 음악'] },
};

/** `only`: a part id, for /my/library/<slug> (the 강의 자료 sub menu). */
export async function LibraryIndex({ only }: { only?: string }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const [statuses, book] = await Promise.all([partStatuses(session.userId), textbookContents()]);

  const parts: LibraryPart[] = statuses.flatMap(({ part, open }): LibraryPart[] => {
    const lessons = part.lessonIds.map((id) => ({ id, lesson: course.lessons.find((item) => item.id === id), content: getLessonContent(course.courseId, id) }));
    const guides = lessons.filter((item) => item.content?.guide);
    const hasBook = part.id === course.courseId && book;

    if (hasBook) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${book.chapters.length}장`, title: part.name, subtitle: book.subtitle,
        // 강별 자료 sit in the reading page's left table of contents, not on the card.
        href: open ? bookChapterPath(1) : undefined, resume: true, tone: 'violet',
        points: ['기획(1~6장) → 연출(7~13장) → 완성(14~15장)', `교재 ${book.chapters.length}장 · 사진 · 영상 · 실습`], total: book.chapters.length,
      }];
    }
    const card = GUIDE_CARDS[part.id];
    if (guides.length && card) {
      const rounds = guides.filter((item) => !item.id.endsWith('c')).length;
      return [{
        id: part.id, name: part.name, open, kind: `교안 · ${rounds}장${guides.length > rounds ? ' + 부록' : ''}`,
        title: part.name, ...card, subtitle: card.points.join(' → '),
        href: open ? materialPath(guides[0].id) : undefined, resume: false,
      }];
    }
    return [];
  });

  return (
    <div className={styles.dash}>
      <header className={styles.span2} style={{ padding: '8px 4px 4px' }}>
        <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>강의 자료</h1>
      </header>
      <div className={styles.span2} style={{ display: 'grid', gap: 14 }}>
        {statuses.some((status) => status.open)
          ? <LibraryView parts={only ? parts.filter((part) => part.id === only) : parts} imwebHref={SITE_LINKS.imweb} />
          : <p className={styles.muted}>열린 편이 없어 볼 수 있는 자료가 없어요.</p>}
      </div>
    </div>
  );
}
