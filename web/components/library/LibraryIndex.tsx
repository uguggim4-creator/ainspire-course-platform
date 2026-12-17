import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LibraryView, type LibraryPart } from '@/components/library/LibraryView';
import { partStatuses } from '@/lib/access';
import { ADVANCED_PART_ID, course, DIRECTING_PART_ID, LIBRARY_PATH, libraryPartPath, SITE_LINKS, weekLabel, weekPath, weeks, type Week } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { getSession } from '@/lib/session';
import { textbookContents } from '@/lib/textbook';
import styles from '@/components/dashboard/dashboard.module.css';

/**
 * 강의 자료 tab: one card per week, W01~W10 (사용자 지시 2026-12-07). A week
 * with one part opens that part's chapter cards; a week with two parts opens
 * /my/library/wN, one card per part (`week`). Weeks with no part yet are
 * shown as 공개 예정 and do not open.
 */
/** Card text for the parts read as 회 guides. */
const GUIDE_CARDS: Record<string, Pick<LibraryPart, 'tone' | 'points'>> = {
  'gen5-basic': { tone: 'teal', points: ['컷 · 화면 → 움직임 · 색 · 소리', '다듬기 → AI · Export'] },
  'gen5-part3': { tone: 'amber', points: ['Claude Code · Codex · 지시문', 'FFmpeg · FilmCraft · CapCut · Premiere MCP'] },
  'gen5-part4': { tone: 'violet', points: ['플랫폼별 금액 · 이미지 모델 비교', '영상 모델 비교 · 플랫폼 사용법과 레퍼런스'] },
};

/** `week`: show that week's parts as cards (/my/library/wN) instead of the week cards. */
export async function LibraryIndex({ week }: { week?: Week }) {
  const session = await getSession();
  if (!session) redirect('/login');
  const [statuses, book, directing] = await Promise.all([partStatuses(session.userId), textbookContents(), textbookContents('direct')]);

  const upcomingIds = new Set(statuses.filter((status) => status.upcoming && !status.read).map(({ part }) => part.id));
  const parts: LibraryPart[] = statuses.flatMap(({ part, read: open }): LibraryPart[] => {
    const lessons = part.lessonIds.map((id) => ({ id, lesson: course.lessons.find((item) => item.id === id), content: getLessonContent(course.courseId, id) }));
    const guides = lessons.filter((item) => item.content?.guide);
    const hasBook = part.id === course.courseId && book;

    if (hasBook) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${book.chapters.length}장`, title: part.name, subtitle: book.subtitle,
        href: open ? libraryPartPath('planning') : undefined, resume: false, tone: 'violet',
        points: ['영화·드라마 기획(1~6장) → 광고 기획(7~11장)', `교재 ${book.chapters.length}장 · 실습`], total: book.chapters.length,
      }];
    }
    if (part.id === ADVANCED_PART_ID) {
      return [{
        id: part.id, name: part.name, open, kind: '교재 · 10장', title: part.name, subtitle: '이야기의 본질부터 고쳐쓰기까지',
        href: open ? libraryPartPath('advanced') : undefined, resume: false, tone: 'violet',
        points: ['전제 · 인물 · 갈등 → 구조 · 장면 · 정보', '서브텍스트 · 고쳐쓰기 · 사진 · 영상 · 실습'], total: 10,
      }];
    }
    if (part.id === DIRECTING_PART_ID && directing) {
      return [{
        id: part.id, name: part.name, open, kind: `교재 · ${directing.chapters.length}장`, title: part.name, subtitle: directing.subtitle,
        href: open ? libraryPartPath('directing') : undefined, resume: false, tone: 'teal',
        points: ['샷 · 구도 · 조명 · 색 → 움직임 · 소리 · 편집 → 콘티', `교재 ${directing.chapters.length}장 · 사진 · 영상 · 실습`], total: directing.chapters.length,
      }];
    }
    const card = GUIDE_CARDS[part.id];
    if (guides.length && card) {
      const rounds = guides.filter((item) => !item.id.endsWith('c')).length;
      return [{
        id: part.id, name: part.name, open, kind: `교안 · ${rounds}장${guides.length > rounds ? ' + 부록' : ''}`,
        title: part.name, ...card, subtitle: card.points.join(' → '),
        href: open && part.slug ? libraryPartPath(part.slug) : undefined, resume: false,
      }];
    }
    return [];
  });

  const weekCards: LibraryPart[] = weeks.filter((item) => !item.classOnly).map((item) => {
    const inside = item.partIds.flatMap((id) => parts.filter((part) => part.id === id));
    const label = weekLabel(item);
    if (!inside.length || inside.every((part) => upcomingIds.has(part.id))) {
      return { id: `w${item.n}`, name: label, open: false, soon: true, num: label, kind: `공개 예정 · ${item.date}`, title: item.title, subtitle: item.title, resume: false, tone: 'violet', points: [] };
    }
    const open = inside.some((part) => part.open);
    return {
      id: `w${item.n}`, name: `${label} ${item.title}`, open, num: label, title: item.title, subtitle: item.title,
      kind: `${item.date} · ${inside.length === 1 ? inside[0].kind : `${inside.length}편`}`,
      href: open ? weekPath(item) : undefined, resume: false, tone: inside[0].tone,
      points: inside.length === 1 ? inside[0].points : inside.map((part) => `${part.name} · ${part.kind}`),
    };
  });

  const anyOpen = statuses.some((status) => status.read || status.granted); // buyers see the 공개 예정 cards before 12.18 too
  const shown = week ? week.partIds.flatMap((id) => parts.filter((part) => part.id === id)) : weekCards;

  return (
    <div className={styles.dash}>
      <header className={styles.span2} style={{ padding: '8px 4px 4px' }}>
        {week && <Link href={LIBRARY_PATH} className={styles.muted} style={{ fontSize: 14 }}>← 강의 자료</Link>}
        <h1 style={{ margin: week ? '6px 0 0' : 0, fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>{week ? `${weekLabel(week)} ${week.title}` : '강의 자료'}</h1>
      </header>
      <div className={styles.span2} style={{ display: 'grid', gap: 14 }}>
        {anyOpen
          ? <LibraryView parts={shown} imwebHref={SITE_LINKS.imweb} />
          : <p className={styles.muted}>열린 편이 없어 볼 수 있는 자료가 없어요.</p>}
      </div>
    </div>
  );
}
