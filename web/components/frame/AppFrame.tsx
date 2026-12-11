'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logout } from '@/app/login/actions';
import { ThemeToggle } from './ThemeToggle';
import { BrandSymbol, BrandWord } from './BrandLogo';
import { Icon, type IconName } from './Icon';
import styles from './frame.module.css';

/** A sub link under a menu item (강의 자료 → each week). `pages`: the chapter lists of that week's parts, which keep the menu with this link lit. */
export type SubItem = { id: string; label: string; href: string; pages: string[] };
export type MenuItem = { href: string; long: string; short: string; icon: IconName; external?: boolean; sub?: SubItem[] };

type Props = {
  menu: MenuItem[];
  displayName: string;
  /** Masked email of the linked Imweb account, when known (sessions from before 2026-11-03 have none). */
  email: string | null;
  /** Imweb link shown while some part is still locked for this member. */
  upsellHref: string | null;
  children: React.ReactNode;
};

/**
 * 2안 app frame: the menu sits on the outer window and the page on an inset
 * panel with a breadcrumb. On phones the menu becomes a bottom tab bar + 더보기.
 */
export function AppFrame({ menu, displayName, email, upsellHref, children }: Props) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMoreOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isCurrent = (item: MenuItem) => !item.external && (item.href === '/my' ? pathname === '/my' : pathname.startsWith(item.href));
  const subCurrent = (sub: SubItem) => pathname === sub.href || sub.pages.includes(pathname);
  const external = (item: MenuItem) => (item.external ? { target: '_blank', rel: 'noopener' } : {});
  const link = (item: MenuItem) => {
    // With a part picked, the part's sub link is the current one, not the parent.
    const activeSub = isCurrent(item) ? item.sub?.find(subCurrent) : undefined;
    return (
      <div key={item.href} className={styles.item}>
        <Link href={item.href} aria-current={isCurrent(item) && !activeSub ? 'page' : undefined} data-open={isCurrent(item) && item.sub?.length ? '' : undefined} onClick={() => setMoreOpen(false)} {...external(item)}>
          <Icon name={item.icon} />
          <span className={styles.long}>{item.long}</span><span className={styles.short}>{item.short}</span>
          {item.external && <><span className={styles.ext} aria-hidden="true">↗</span><span className={styles.sr}> (새 창)</span></>}
        </Link>
        {isCurrent(item) && item.sub && item.sub.length > 0 && (
          <div className={styles.sub}>
            {item.sub.map((sub) => (
              <Link key={sub.id} href={sub.href} aria-current={sub === activeSub ? 'page' : undefined}>{sub.label}</Link>
            ))}
          </div>
        )}
      </div>
    );
  };
  // Phone tab bar: the plain links, no sub links.
  const tab = (item: MenuItem) => (
    <Link key={item.href} href={item.href} aria-current={isCurrent(item) ? 'page' : undefined} onClick={() => setMoreOpen(false)}>
      <Icon name={item.icon} />
      <span className={styles.long}>{item.long}</span><span className={styles.short}>{item.short}</span>
    </Link>
  );
  const inside = menu.filter((item) => !item.external);
  const outside = menu.filter((item) => item.external);
  const here = inside.find(isCurrent);
  // Reading a book chapter or a 교안 (anything under 강의 자료/…): the page's own
  // table of contents is the only menu; its "←" link (the part's chapter list) brings the site menu back.
  const partPage = menu.some((item) => item.sub?.some(subCurrent));
  const reading = pathname.startsWith('/my/library/') && !partPage;

  if (reading) {
    return <div className={`${styles.app} ${styles.focus}`}><div className={styles.panel}>{children}</div></div>;
  }

  return (
    <>
      <div className={styles.app}>
        <nav className={styles.side} aria-label="메뉴">
          <Link href="/my" className={styles.brand}><BrandSymbol /><span><BrandWord /><small>CLASS / 05</small></span></Link>
          <p className={styles.group}>메뉴</p>
          <div className={styles.menu}>{inside.map(link)}</div>
          <p className={styles.group}>바로가기</p>
          <div className={styles.menu}>{outside.map(link)}</div>
          <div className={styles.sideFoot}>
            {upsellHref && (
              // One violet pill, no box or heading (user 2026-11-03); payment happens on Imweb in a new tab.
              <a className={`${styles.pill} ${styles.primary} ${styles.upsell}`} href={upsellHref} target="_blank" rel="noopener">
                강의 신청 <span aria-hidden="true">↗</span><span className={styles.sr}> (아임웹, 새 창)</span>
              </a>
            )}
            <p className={styles.group}>내 계정</p>
            <div className={styles.account}>
              <span className={styles.avatar} aria-hidden="true">{displayName.trim().slice(0, 1)}</span>
              <span className={styles.who} title={email ?? undefined}><strong>{displayName}</strong><small>{email ?? '5기 수강생'}</small></span>
              <ThemeToggle className={styles.iconButton} iconOnly />
              <form action={logout}><button type="submit" className={styles.iconButton} aria-label="로그아웃" title="로그아웃"><Icon name="logout" /></button></form>
            </div>
          </div>
        </nav>

        <div className={styles.panel}>
          <div className={styles.crumb}>
            <span>AInspire 5기</span>
            <span aria-hidden="true">›</span>
            {here && <span className={styles.here}><Icon name={here.icon} />{here.long}</span>}
          </div>
          {children}
        </div>
      </div>

      <nav className={styles.tabbar} aria-label="메뉴">
        {inside.slice(0, 4).map(tab)}
        <button type="button" aria-haspopup="dialog" onClick={() => setMoreOpen(true)}><Icon name="more" /><span>더보기</span></button>
      </nav>

      {moreOpen && (
        <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="more-title"
          onClick={(event) => { if (event.target === event.currentTarget) setMoreOpen(false); }}>
          <div className={styles.box}>
            <h3 id="more-title">더보기</h3>
            <div className={styles.actions}>
              {[...inside.slice(4), ...outside].map((item) => (
                <Link key={item.href} className={styles.pill} href={item.href} onClick={() => setMoreOpen(false)} {...external(item)}>{item.long}</Link>
              ))}
              {upsellHref && <a className={`${styles.pill} ${styles.primary}`} href={upsellHref} target="_blank" rel="noopener">강의 신청</a>}
              <ThemeToggle className={styles.pill} />
              <form action={logout}><button type="submit" className={styles.pill}>로그아웃</button></form>
              <button type="button" className={styles.pill} autoFocus onClick={() => setMoreOpen(false)}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
