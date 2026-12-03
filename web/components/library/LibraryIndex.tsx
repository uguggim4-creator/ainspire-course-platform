import { redirect } from 'next/navigation';
import { LibraryView, type LibraryPart } from '@/components/library/LibraryView';
import { partStatuses } from '@/lib/access';
import { ADVANCED_PART_ID, ADVANCED_PATH, course, DIRECTING_PART_ID, materialPath, SITE_LINKS } from '@/lib/catalog';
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
/** Card text for the parts read as 회 guides (3강, 4강, 5강). */
const GUIDE_CARDS: Record<string, Pick<LibraryPart, 'tone' | 'points'>> = {
  'gen5-basic': { tone: 'teal', points: ['컷 · 화면 → 움직임 · 색 · 소리', '다듬기 → AI · Export'] },
  'gen5-part3': { tone: 'amber', points: ['Claude Code · Codex · 지시문', 'FFmpeg · FilmCraft · CapCut · Premiere MCP'] },
  'gen5-part4': { tone: 'violet', points: ['플랫폼별 금액 · 구도 Prompt · 캐릭터 시트', '장면 재현 · 제품샷 · 상세페이지 · 2D · 3D 캐릭터'] },
};

/** `only`: a part id, for /my/library/<slug> (the 강의 자료 sub menu). */
export async function LibraryIndex({ only }: { only?: string }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const [statuses, book, directing] = await Promise.all([partStatuses(session.userId), textbookContents(), textbookContents('direct')]);

  const parts: LibraryPart[] = statuses.flatMap(({ part, open }): LibraryPart[] => {
    const lessons = part.lessonIds.map((id) => ({ id, lesson: course.lessons.find((item) => item.id === id), content: getLessonContent(course.courseId, id) }));
    const guides = lessons.filter((item) => item.content?.guide);
    const hasBook = part.id === course.courseId && book;

    if (hasBook) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${book.chapters.length}장`, title: part.name, subtitle: book.subtitle,
        // 강별 자료 sit in the reading page's table of contents, not on the card.
        href: open ? bookChapterPath(1) : undefined, resume: true, tone: 'violet',
        points: ['영화·드라마 기획(1~6장) → 광고 기획(7~11장)', `교재 ${book.chapters.length}장 · 실습`], total: book.chapters.length,
      }];
    }
    if (part.id === ADVANCED_PART_ID) {
      return [{
        id: part.id, name: part.name, open, kind: '교재 · 10장', title: part.name, subtitle: '이야기의 본질부터 고쳐쓰기까지',
        href: open ? `${ADVANCED_PATH}/index.html` : undefined, resume: false, tone: 'violet',
        points: ['전제 · 인물 · 갈등 → 구조 · 장면 · 정보', '서브텍스트 · 고쳐쓰기 · 사진 · 영상 · 실습'], total: 10,
      }];
    }
    if (part.id === DIRECTING_PART_ID && directing) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${directing.chapters.length}장`, title: part.name, subtitle: directing.subtitle,
        href: open ? bookChapterPath(1, undefined, 'direct') : undefined, resume: false, tone: 'teal',
        points: ['샷 · 구도 · 조명 · 색 → 움직임 · 소리 · 편집 → 콘티', `교재 ${directing.chapters.length}장 · 사진 · 영상 · 실습`], total: directing.chapters.length,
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
