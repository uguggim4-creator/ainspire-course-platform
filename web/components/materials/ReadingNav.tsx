'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import styles from './materials.module.css';

/**
 * Readability round 2: marks the section being read in the table of contents
 * (aria-current="location"), keeps it in view in the phone chip row, and fills a
 * thin progress bar as the page scrolls. Reads the TOC links from the DOM so the
 * server-rendered pages stay as they are.
 */
type Props = {
  tocLabel: string;
  back: { href: string; label: string };
  /** What the counter counts, e.g. '단계' (links marked data-step); '' shows just 3/9. */
  unit: string;
  /** Book chapters: remember the place on this device for 이어 읽기. */
  resumeLabel?: string;
};

export const LAST_READ_KEY = 'gen5:last-read';

export function ReadingNav({ tocLabel, back, unit, resumeLabel }: Props) {
  const bar = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState('');
  // Client-side moves between chapters keep this component mounted: start over per page.
  const pathname = usePathname();

  useEffect(() => {
    const toc = document.querySelector<HTMLElement>(`nav[aria-label="${tocLabel}"]`);
    // Guide pages carry a wide tree and a narrow chip row (data-view); follow the one on screen.
    const view = window.matchMedia('(max-width: 900px)').matches ? 'wide' : 'narrow';
    const links = toc ? [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].filter((link) => !link.closest(`[data-view="${view}"]`)) : [];
    const steps = links.filter((link) => link.dataset.step !== undefined);
    const targets = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter((el): el is HTMLElement => Boolean(el));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Book: the table of contents lists chapters, so the place to come back to is the chapter.
    if (resumeLabel) {
      try { localStorage.setItem(LAST_READ_KEY, JSON.stringify({ href: pathname, label: resumeLabel })); } catch { /* not saved */ }
      const here = toc?.querySelector<HTMLElement>('a[aria-current="page"]');
      if (toc && here && toc.scrollWidth > toc.clientWidth) toc.scrollLeft += here.getBoundingClientRect().left - toc.getBoundingClientRect().left - toc.clientWidth / 3;
    }
    let current: HTMLAnchorElement | null = null;

    const mark = (id: string) => {
      const link = links.find((item) => item.hash === `#${id}`) ?? null;
      if (link === current) return;
      current?.removeAttribute('aria-current');
      current = link;
      if (!link || !toc) return;
      link.setAttribute('aria-current', 'location');
      // Guide tree: the section being read is unfolded, the others fold back.
      toc.querySelectorAll<HTMLDetailsElement>('details[data-fold]').forEach((fold) => { fold.open = fold.contains(link); });
      const index = links.indexOf(link);
      const step = steps.filter((item) => links.indexOf(item) <= index).length;
      setCount(step ? `${step}/${steps.length}${unit}` : '');
      // Phone chip row scrolls sideways; on wide screens the column scrolls vertically.
      const row = toc.scrollWidth > toc.clientWidth;
      const box = toc.getBoundingClientRect();
      const place = link.getBoundingClientRect();
      const lead = toc.querySelector<HTMLElement>('[data-lead]')?.getBoundingClientRect().width ?? 0;
      if (row && (place.left < box.left + lead || place.right > box.right)) {
        toc.scrollTo({ left: toc.scrollLeft + place.left - box.left - lead - 8, behavior: reduce ? 'auto' : 'smooth' });
      } else if (!row && (place.top < box.top || place.bottom > box.bottom)) {
        toc.scrollTo({ top: toc.scrollTop + place.top - box.top - box.height / 3, behavior: reduce ? 'auto' : 'smooth' });
      }
    };

    // The last heading above the middle of the screen is the one being read (students found 1/3 too late).
    const pick = () => {
      const line = window.innerHeight * 0.5;
      let id = targets[0]?.id;
      for (const target of targets) if (target.getBoundingClientRect().top <= line) id = target.id;
      if (id) mark(id);
    };
    const observer = new IntersectionObserver(pick, { rootMargin: '0px 0px -50% 0px' });
    targets.forEach((target) => observer.observe(target));


    let frame = 0;
    // Students saw the row stay on an old section after jumps, so it is re-checked on every scroll frame.
    const progress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        pick();
        const article = toc?.parentElement?.querySelector('article');
        if (!article || !bar.current) return;
        const rect = article.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
        bar.current.style.transform = `scaleX(${done})`;
      });
    };
    // Printing: show folded explanations on paper.
    const openAll = () => document.querySelectorAll<HTMLDetailsElement>('article details').forEach((item) => { item.open = true; });
    window.addEventListener('beforeprint', openAll);
    window.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    pick();
    progress();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', progress);
      window.removeEventListener('resize', progress);
      window.removeEventListener('beforeprint', openAll);
      cancelAnimationFrame(frame);
    };
  }, [tocLabel, pathname, unit, resumeLabel]);

  return (
    <>
      <div className={styles.navLead} data-lead>
        <Link className={styles.back} href={back.href}>{back.label}</Link>
        {count && <span className={styles.count} aria-hidden="true">{count}</span>}
      </div>
      <div className={styles.progress} aria-hidden="true"><div ref={bar} /></div>
    </>
  );
}
