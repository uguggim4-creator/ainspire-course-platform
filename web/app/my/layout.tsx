import { redirect } from 'next/navigation';
import { AppFrame, type MenuItem } from '@/components/frame/AppFrame';
import { ChatGate } from '@/components/materials/ChatGate';
import { WelcomePopup } from '@/components/frame/WelcomePopup';
import { partStatuses } from '@/lib/access';
import { chatSlot } from '@/lib/chat/slot';
import { CINEGUIDE_PATH, CLASSROOM_PATH, FEEDBACK_PATH, LIBRARY_PATH, libraryPartPath, parts, SITE_LINKS, weekLabel, weekPath, weeks } from '@/lib/catalog';
import { maskEmail } from '@/lib/mask';
import { getSession } from '@/lib/session';

/** Everything after login sits in the 2안 frame: 홈 (dashboard), 강의실, 강의 자료, outside links. */
export default async function MyLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/login'); // /my is the default after login, so no ?next
  const statuses = await partStatuses(session.userId);

  // 강의 자료 opens into its weeks (사용자 지시 2026-12-07): one link per week with an open part.
  const openIds = new Set(statuses.filter((status) => status.read).map(({ part }) => part.id)); // 자료가 먼저 열린 주차 포함
  const librarySub = weeks.filter((week) => !week.classOnly && week.partIds.some((id) => openIds.has(id)))
    .map((week) => ({ id: `w${week.n}`, label: `${weekLabel(week)} ${week.title}`, href: weekPath(week), pages: parts.flatMap((part) => (part.slug && week.partIds.includes(part.id) ? [libraryPartPath(part.slug)] : [])) }));

  const menu: MenuItem[] = [
    { href: '/my', long: '홈', short: '홈', icon: 'dash' },
    { href: CLASSROOM_PATH, long: '강의실', short: '강의실', icon: 'class' },
    { href: LIBRARY_PATH, long: '강의 자료', short: '자료', icon: 'mats', sub: librarySub },
    ...(openIds.size ? [{ href: CINEGUIDE_PATH, long: 'CineGuide', short: 'CineGuide', icon: 'cine' } as const, { href: FEEDBACK_PATH, long: '피드백', short: '피드백', icon: 'feedback' } as const] : []),
    ...(SITE_LINKS.faq ? [{ href: SITE_LINKS.faq, long: 'FAQ', short: 'FAQ', icon: 'faq', external: true } as const] : []),
    ...(SITE_LINKS.ask ? [{ href: SITE_LINKS.ask, long: '질문하기', short: '질문', icon: 'ask', external: true } as const] : []),
    { href: SITE_LINKS.imweb, long: 'AInspire 홈', short: '아임웹', icon: 'out', external: true },
    ...(SITE_LINKS.openChat ? [{ href: SITE_LINKS.openChat, long: '오픈채팅방', short: '오픈채팅', icon: 'chat', external: true } as const] : []),
  ];

  return (
    <AppFrame menu={menu} displayName={session.displayName} email={session.email ? maskEmail(session.email) : null} upsellHref={statuses.some((status) => !status.open && !status.upcoming && status.part.imwebGroups.length) ? SITE_LINKS.imweb : null}>
      {children}
      {statuses.some((status) => status.granted) && <WelcomePopup />}
      {statuses.some((status) => status.read) && (
        <ChatGate classroomPath={CLASSROOM_PATH} libraryPath={LIBRARY_PATH} librarySlugs={statuses.flatMap(({ part }) => (part.slug ? [part.slug] : []))}>{chatSlot('home', session.userId)}</ChatGate>
      )}
    </AppFrame>
  );
}
