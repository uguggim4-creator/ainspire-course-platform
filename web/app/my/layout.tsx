import { redirect } from 'next/navigation';
import { AppFrame, type MenuItem } from '@/components/frame/AppFrame';
import { ChatGate } from '@/components/materials/ChatGate';
import { partStatuses } from '@/lib/access';
import { chatSlot } from '@/lib/chat/slot';
import { ADVANCED_PART_ID, CLASSROOM_PATH, course, DIRECTING_PART_ID, LIBRARY_PATH, libraryPartPath, SITE_LINKS } from '@/lib/catalog';
import { getLessonContent } from '@/lib/lesson-content';
import { maskEmail } from '@/lib/mask';
import { getSession } from '@/lib/session';

/** Everything after login sits in the 2안 frame: 홈 (dashboard), 강의실, 강의 자료, outside links. */
export default async function MyLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login'); // /my is the default after login, so no ?next
  const statuses = await partStatuses(session.userId);

  // 강의 자료 opens into its parts (기획편 교재, 영상 기본편 교안); picking one filters the cards.
  const librarySub = statuses.filter((status) => status.open)
    .filter(({ part }) => part.id === course.courseId || part.id === ADVANCED_PART_ID || part.id === DIRECTING_PART_ID || part.lessonIds.some((id) => getLessonContent(course.courseId, id)?.guide))
    .flatMap(({ part }) => (part.slug ? [{ id: part.id, label: part.name, href: libraryPartPath(part.slug) }] : []));

  const menu: MenuItem[] = [
    { href: '/my', long: '홈', short: '홈', icon: 'dash' },
    { href: CLASSROOM_PATH, long: '강의실', short: '강의실', icon: 'class' },
    { href: LIBRARY_PATH, long: '강의 자료', short: '자료', icon: 'mats', sub: librarySub },
    ...(SITE_LINKS.faq ? [{ href: SITE_LINKS.faq, long: 'FAQ', short: 'FAQ', icon: 'faq', external: true } as const] : []),
    ...(SITE_LINKS.ask ? [{ href: SITE_LINKS.ask, long: '질문하기', short: '질문', icon: 'ask', external: true } as const] : []),
    { href: SITE_LINKS.imweb, long: 'AInspire 홈', short: '아임웹', icon: 'out', external: true },
    ...(SITE_LINKS.openChat ? [{ href: SITE_LINKS.openChat, long: '오픈채팅방', short: '오픈채팅', icon: 'chat', external: true } as const] : []),
  ];

  return (
    <AppFrame menu={menu} displayName={session.displayName} email={session.email ? maskEmail(session.email) : null} upsellHref={statuses.some((status) => !status.open) ? SITE_LINKS.imweb : null}>
      {children}
      {statuses.some((status) => status.open) && (
        <ChatGate classroomPath={CLASSROOM_PATH} libraryPath={LIBRARY_PATH} librarySlugs={statuses.flatMap(({ part }) => (part.slug ? [part.slug] : []))}>{chatSlot('home', session.userId)}</ChatGate>
      )}
    </AppFrame>
  );
}
