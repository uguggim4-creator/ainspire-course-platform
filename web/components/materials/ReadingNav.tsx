'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './materials.module.css';

/**
 * Readability round 2: marks the section being read in the table of contents
 * (aria-current="location"), keeps it in view in the phone chip row, and fills a
 * thin progress bar as the page scrolls. Reads the TOC links from the DOM so the
 * server-rendered pages stay as they are.
 */
export function ReadingNav({ tocLabel }: { tocLabel: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState('');

  useEffect(() => {
    const toc = document.querySelector<HTMLElement>(`nav[aria-label="${tocLabel}"]`);
    const links = toc ? [...toc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')] : [];
    const targets = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter((el): el is HTMLElement => Boolean(el));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current: HTMLAnchorElement | null = null;

    const mark = (id: string) => {
      const link = links.find((item) => item.hash === `#${id}`) ?? null;
      if (link === current) return;
      current?.removeAttribute('aria-current');
      current = link;
      if (!link || !toc) return;
      link.setAttribute('aria-current', 'location');
      setCount(`${links.indexOf(link) + 1}/${links.length}`);
      // Phone chip row scrolls sideways; on wide screens the column scrolls vertically.
      const row = toc.scrollWidth > toc.clientWidth;
      const box = toc.getBoundingClientRect();
      const at = link.getBoundingClientRect();
      if (row && (at.left < box.left || at.right > box.right)) {
        toc.scrollTo({ left: toc.scrollLeft + at.left - box.left - 16, behavior: reduce ? 'auto' : 'smooth' });
      } else if (!row && (at.top < box.top || at.bottom > box.bottom)) {
        toc.scrollTo({ top: toc.scrollTop + at.top - box.top - box.height / 3, behavior: reduce ? 'auto' : 'smooth' });
      }
    };

    // The last heading above the upper third of the screen is the one being read.
    const pick = () => {
      const line = window.innerHeight / 3;
      let id = targets[0]?.id;
      for (const target of targets) if (target.getBoundingClientRect().top <= line) id = target.id;
      if (id) mark(id);
    };
    const observer = new IntersectionObserver(pick, { rootMargin: '0px 0px -66% 0px' });
    targets.forEach((target) => observer.observe(target));

    // Phone: the sticky chip row hides while reading down and comes back on the way up.
    let lastY = window.scrollY;
    const headroom = () => {
      if (!toc) return;
      const y = window.scrollY;
      const row = toc.scrollWidth > toc.clientWidth || getComputedStyle(toc).display === 'flex';
      if (!row || Math.abs(y - lastY) < 8) return;
      toc.toggleAttribute('data-hidden', y > lastY && y > 120);
      lastY = y;
    };

    let frame = 0;
    const progress = () => {
      headroom();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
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
  }, [tocLabel]);

  return (
    <>
      <div className={styles.progress} aria-hidden="true"><div ref={bar} /></div>
      {count && <span className={styles.count} aria-hidden="true">{count}</span>}
    </>
  );
}
