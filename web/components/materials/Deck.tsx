'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import styles from './materials.module.css';

/**
 * 4기 교안 모양의 슬라이드 넘기기 (사용자 지시 2026-12-02: 1강 교재와 2~4강 교안 모두, 앞으로도).
 * Children are <Slide> sections. On a wide screen one 16:9 slide shows at a time
 * (← → keys, buttons, page count, progress bar) and a slide whose content is taller
 * than the frame is zoomed down to fit. On a phone the slides stack as cards.
 * A #hash (outline link, feedback link) opens the slide that holds that id.
 */
export function Deck({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [count, setCount] = useState(0);
  // 처음 열 때: 첫 장과 다음 두 장의 그림을 받는 동안 로딩 화면을 보이고, 다 받으면 서서히 보인다(사용자 지시 2026-12-17).
  const [loaded, setLoaded] = useState(0);
  const [total, setTotal] = useState(0);
  const [ready, setReady] = useState(false);
  const now = useRef(0);

  /** Fetches the pictures of the given slides in the background (they are not drawn yet). */
  const preload = (list: (HTMLElement | undefined)[]) => list.flatMap((slide) => [...(slide?.querySelectorAll<HTMLImageElement>('img') ?? [])])
    .map((img) => img.getAttribute('src')).filter((src): src is string => Boolean(src))
    .filter((src, i, all) => all.indexOf(src) === i)
    .map((src) => { const img = new Image(); img.decoding = 'async'; img.src = src; return img.decode().catch(() => undefined); });

  const slides = () => [...(root.current?.querySelectorAll<HTMLElement>(':scope > [data-stage] > [data-slide]') ?? [])];

  const fit = useCallback((slide: HTMLElement | undefined) => {
    const body = slide?.querySelector<HTMLElement>('[data-slide-inner]');
    if (!slide || !body) return;
    body.style.zoom = '1';
    if (!window.matchMedia('(min-width: 900px)').matches) return;
    const room = slide.clientHeight;
    const need = body.scrollHeight;
    if (need > room) body.style.zoom = String(Math.max(0.55, room / need));
  }, []);

  const markOutline = useCallback((slide: HTMLElement | undefined) => {
    if (!slide) return;
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-outline] a[href^="#"]')];
    const ids = new Set([...slide.querySelectorAll<HTMLElement>('[id]')].map((el) => el.id));
    const hit = links.find((link) => ids.has(decodeURIComponent(link.hash.slice(1))));
    if (!hit) return;
    const id = decodeURIComponent(hit.hash.slice(1));
    for (const link of links) {
      if (decodeURIComponent(link.hash.slice(1)) === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }, []);

  const show = useCallback((index: number) => {
    const all = slides();
    if (!all.length) return;
    const next = Math.max(0, Math.min(all.length - 1, index));
    all.forEach((slide, n) => {
      slide.dataset.active = n === next ? 'true' : 'false';
      // 앞뒤 한 장만 미리 그려 둔다. 나머지 장은 그리지 않아 그림을 한꺼번에 받지 않는다(2026-12-17).
      if (Math.abs(n - next) === 1) slide.dataset.near = ''; else delete slide.dataset.near;
    });
    now.current = next;
    setAt(next);
    // Clips with sound load only for this slide and the next, and stop when the slide is left (2026-12-11).
    if (window.matchMedia('(min-width: 900px)').matches) all.forEach((slide, n) => {
      for (const clip of slide.querySelectorAll<HTMLVideoElement>('video:not([autoplay])')) {
        if (n === next || n === next + 1) { if (clip.preload === 'none' && !clip.poster) clip.preload = 'metadata'; }
        else clip.pause();
      }
    });
    requestAnimationFrame(() => { fit(all[next]); markOutline(all[next]); });
    // 다음 두 장의 그림은 지금 장을 보는 동안 미리 받는다(모든 장을 한꺼번에 받지는 않는다).
    preload([all[next + 1], all[next + 2]]);
  }, [fit, markOutline]);

  const openHash = useCallback(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return false;
    const target = document.getElementById(id);
    const index = slides().findIndex((slide) => slide.contains(target));
    if (index < 0) return false;
    document.querySelector<HTMLDetailsElement>('details[data-doc-menu]')?.removeAttribute('open');
    show(index);
    // Wide screen: the browser has jumped to the hidden anchor; put the page back so the top bar and slide show.
    if (window.matchMedia('(min-width: 900px)').matches) [0, 120, 400].forEach((ms) => setTimeout(() => window.scrollTo(0, 0), ms));
    else target?.scrollIntoView();
    return true;
  }, [show]);

  useEffect(() => {
    setCount(slides().length);
    if (!openHash()) show(0);
    {
      const all = slides();
      const jobs = preload([all[now.current], all[now.current + 1], all[now.current + 2]]);
      setTotal(jobs.length);
      jobs.forEach((job) => job.then(() => setLoaded((n) => n + 1)));
      // 너무 오래 걸리면 기다리지 않고 보여 준다.
      const wait = setTimeout(() => setReady(true), 2500);
      Promise.all(jobs).then(() => { clearTimeout(wait); setReady(true); });
    }
    const onKey = (event: KeyboardEvent) => {
      const el = event.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (event.altKey || event.ctrlKey || event.metaKey || document.fullscreenElement) return;
      if (!window.matchMedia('(min-width: 900px)').matches) return;
      if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); show(now.current + 1); }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); show(now.current - 1); }
    };
    const onResize = () => fit(slides().find((slide) => slide.dataset.active === 'true'));
    const onHash = () => { openHash(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHash);
    // Phones stack the slides, so there a clip loads as it comes near the screen.
    const near = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting || window.matchMedia('(min-width: 900px)').matches) return;
      (target as HTMLVideoElement).preload = 'metadata';
      near.unobserve(target);
    }), { rootMargin: '600px 0px' });
    slides().forEach((slide) => slide.querySelectorAll('video[preload="none"]:not([poster])').forEach((clip) => near.observe(clip)));
    // Images load after the first fit and can make a slide taller.
    const onLoad = (event: Event) => {
      const img = event.target as HTMLImageElement;
      if (img.tagName !== 'IMG') return;
      img.dataset.loaded = '';
      // 모델 비교 그림이 세로(3:4, 9:16)면 한 줄에 네 장을 놓는다(2026-12-02, 2×2는 너무 작았다).
      const grid = img.closest<HTMLElement>('[data-slides-grid]');
      if (grid && img.naturalHeight > img.naturalWidth * 1.1) grid.dataset.portrait = 'true';
      onResize();
    };
    root.current?.addEventListener('load', onLoad, true);
    root.current?.addEventListener('loadedmetadata', onResize, true);
    // 캐시로 먼저 불러온 그림은 load가 이미 지나갔으니 한 번 살핀다.
    root.current?.querySelectorAll<HTMLImageElement>('img').forEach((img) => { if (img.complete && img.naturalWidth) onLoad({ target: img } as unknown as Event); });
    const node = root.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHash);
      node?.removeEventListener('load', onLoad, true);
      node?.removeEventListener('loadedmetadata', onResize, true);
      near.disconnect();
    };
  }, [fit, openHash, show]);

  return (
    <div ref={root} className={styles.deck} data-deck data-ready={ready ? '' : undefined}>
      <div className={styles.stage} data-stage>{children}</div>
      {!ready && (
        <div className={styles.deckLoading} role="status" aria-label="교안을 불러오는 중">
          {/* eslint-disable-next-line @next/next/no-img-element -- small brand mark */}
          <img src="/brand-mark.png" alt="" width={44} height={44} />
          <strong>AInspire</strong>
          <span className={styles.deckLoadingBar}><span style={{ transform: `scaleX(${total ? Math.max(0.08, loaded / total) : 0.08})` }} /></span>
        </div>
      )}
      <div className={styles.deckBar}>
        <button type="button" className={styles.deckBtn} onClick={() => show(at - 1)} disabled={at === 0} aria-label="이전 슬라이드">‹</button>
        <span className={styles.deckCount}>{count ? `${at + 1} / ${count} · ${Math.round(((at + 1) / count) * 100)}%` : ''}</span>
        <button type="button" className={styles.deckBtn} onClick={() => show(at + 1)} disabled={at >= count - 1} aria-label="다음 슬라이드">›</button>
      </div>
      <div className={styles.deckProgress} aria-hidden="true"><div style={{ transform: `scaleX(${count ? (at + 1) / count : 0})` }} /></div>
    </div>
  );
}

/** One slide: 4기 deck head (small purple label, big title, short purple rule) and body. */
export function Slide({ label, title, titleId, center, layout, photos, foot, look, children }: {
  label?: ReactNode; title?: ReactNode; titleId?: string; center?: boolean; children?: ReactNode;
  /** 3주차 배치(2026-12-11). cover: 절 첫 장, full: 사진이 전체 배경인 장 첫 장, side: 글 오른쪽에 사진, plain: 글만 있는 넓은 장. */
  layout?: 'cover' | 'full' | 'side' | 'plain';
  photos?: ReactNode;
  /** side·plain: 주석과 용어. 내용 길이와 상관없이 슬라이드 맨 아래에 놓인다. */
  foot?: ReactNode;
  /** 1주차 교안(2026-12-17): 표·Prompt·단계 모양을 따로 다듬은 장. */
  look?: 'gen';
}) {
  const fills = layout === 'side' || layout === 'plain';
  return (
    <section className={styles.slide} data-slide data-center={center ? '' : undefined} data-layout={layout} data-photo={photos ? '' : undefined} data-look={look} aria-labelledby={titleId}>
      <div className={styles.slideInner} data-slide-inner>
        {label && <div className={styles.stepLabel}>{label}</div>}
        {title && <h2 id={titleId} className={styles.slideTitle}>{title}</h2>}
        {title && !center && <div className={styles.divider} />}
        {photos && layout === 'side'
          ? <div className={styles.sideWrap}><div className={styles.sideText}>{children}</div><div className={styles.photoCol}>{photos}</div></div>
          : fills ? <div className={styles.slideBody}>{children}</div>
          : <>{children}{photos && <div className={styles.photoCol}>{photos}</div>}</>}
        {foot && <div className={styles.slideFoot}>{foot}</div>}
      </div>
    </section>
  );
}
