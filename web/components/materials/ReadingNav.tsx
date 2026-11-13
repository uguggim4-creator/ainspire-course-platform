'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export const LAST_READ_KEY = 'gen5:last-read';

/**
 * Keeps the reading progress bars, the right/mobile section outline
 * (aria-current="location"), and the mobile chapter chip scroll in sync.
 */
export function ReadingTracker({ resumeLabel }: { resumeLabel?: string }) {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (resumeLabel) {
      try {
        localStorage.setItem(LAST_READ_KEY, JSON.stringify({ href: pathname, label: resumeLabel }));
      } catch { /* storage unavailable */ }
    }

    // Center the active document chip in the mobile horizontal bar when needed.
    const docNav = document.querySelector<HTMLElement>('nav[data-doc-nav]');
    const hereChip = docNav?.querySelector<HTMLElement>('[data-chip-row] a[aria-current="page"]');
    const chipRow = docNav?.querySelector<HTMLElement>('[data-chip-row]');
    if (chipRow && hereChip && chipRow.scrollWidth > chipRow.clientWidth) {
      const box = chipRow.getBoundingClientRect();
      const place = hereChip.getBoundingClientRect();
      chipRow.scrollLeft += place.left - box.left - box.width / 3;
    }

    const outlines = [...document.querySelectorAll<HTMLElement>('[data-outline]')];
    const allLinks = outlines.flatMap((el) => [...el.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]);
    const ids = [...new Set(allLinks.map((link) => decodeURIComponent(link.hash.slice(1))).filter(Boolean))];
    const targets = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const bars = [...document.querySelectorAll<HTMLDivElement>('[data-read-progress]')];

    let activeId = '';

    const mark = (id: string) => {
      if (!id || id === activeId) return;
      activeId = id;
      for (const link of allLinks) {
        const match = decodeURIComponent(link.hash.slice(1)) === id;
        if (match) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      for (const root of outlines) {
        root.querySelectorAll<HTMLDetailsElement>('details[data-fold]').forEach((fold) => {
          const hasMatch = Boolean(fold.querySelector('a[aria-current="location"]'));
          fold.open = hasMatch;
          const parentLink = fold.querySelector<HTMLAnchorElement>('summary a[href^="#"]');
          if (hasMatch && parentLink && parentLink.getAttribute('aria-current') !== 'location') {
            parentLink.dataset.parentActive = '';
          } else if (parentLink) {
            delete parentLink.dataset.parentActive;
          }
        });
        // Keep the active item visible inside the desktop sticky outline rail.
        const currentLink = root.querySelector<HTMLElement>('a[aria-current="location"]');
        if (currentLink && root.scrollHeight > root.clientHeight) {
          const box = root.getBoundingClientRect();
          const place = currentLink.getBoundingClientRect();
          if (place.top < box.top + 24 || place.bottom > box.bottom - 24) {
            root.scrollTo({
              top: root.scrollTop + place.top - box.top - box.height / 3,
              behavior: reduce ? 'auto' : 'smooth',
            });
          }
        }
      }
    };

    const pick = () => {
      if (!targets.length) return;
      const line = window.innerHeight * 0.38;
      let id = targets[0].id;
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= line) id = target.id;
      }
      // If scrolled to the very bottom of the page, highlight the last visible target.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        id = targets[targets.length - 1].id;
      }
      mark(id);
    };

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        pick();
        const article = document.querySelector<HTMLElement>('article[data-read-article]');
        if (!article || !bars.length) return;
        const rect = article.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
        for (const bar of bars) bar.style.transform = `scaleX(${done})`;
      });
    };

    const openAllForPrint = () => {
      document.querySelectorAll<HTMLDetailsElement>('article details').forEach((item) => { item.open = true; });
    };

    const closeMobileOutline = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const mobile = target?.closest<HTMLDetailsElement>('details[data-mobile-outline]');
      if (mobile && target?.closest('a[href^="#"]')) mobile.open = false;
    };

    document.addEventListener('click', closeMobileOutline);
    window.addEventListener('beforeprint', openAllForPrint);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    pick();
    onScroll();

    return () => {
      document.removeEventListener('click', closeMobileOutline);
      window.removeEventListener('beforeprint', openAllForPrint);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname, resumeLabel]);

  return null;
}
