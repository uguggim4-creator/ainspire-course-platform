'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import styles from './materials.module.css';

const MAX = 6;

/**
 * Student test round 3 (all three asked): tap a picture to see it full screen.
 * A native <dialog> so Esc, focus and the back gesture behave; tap again to close.
 * 크게 본 상태에서 스크롤(휴대폰은 두 손가락)로 더 확대하고 끌어서 옮긴다 (사용자 요청 2026-12-11).
 */
export function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const view = useRef({ scale: 1, x: 0, y: 0 });
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);

  /** Screen point → distance from the middle of the dialog, in its own px (the page itself is zoomed by --z). */
  function fromMiddle(x: number, y: number) {
    const box = dialog.current!;
    const rect = box.getBoundingClientRect();
    const unit = rect.width / box.offsetWidth || 1;
    return { x: (x - rect.left - rect.width / 2) / unit, y: (y - rect.top - rect.height / 2) / unit };
  }

  /** The slide (and the page) is zoomed, so 100vw in CSS is smaller than the screen here: size the dialog from what it measures. */
  function fit() {
    const box = dialog.current;
    if (!box) return;
    box.style.width = '';
    box.style.height = '';
    const unit = box.getBoundingClientRect().width / box.offsetWidth || 1;
    box.style.width = `${window.innerWidth / unit}px`;
    box.style.height = `${window.innerHeight / unit}px`;
  }

  function draw(scale: number, x: number, y: number) {
    const box = dialog.current;
    const img = image.current;
    if (!box || !img) return;
    // The picture's edge never comes further in than the screen's edge.
    const roomX = Math.max(0, (img.offsetWidth * scale - box.clientWidth) / 2);
    const roomY = Math.max(0, (img.offsetHeight * scale - box.clientHeight) / 2);
    view.current = { scale, x: Math.max(-roomX, Math.min(roomX, x)), y: Math.max(-roomY, Math.min(roomY, y)) };
    img.style.transform = `translate(-50%, -50%) translate(${view.current.x}px, ${view.current.y}px) scale(${scale})`;
    box.dataset.zoom = scale > 1 ? 'in' : 'fit';
  }

  /** Zooms while the spot under `at` stays where it is. */
  function zoomAt(at: { x: number; y: number }, factor: number) {
    const { scale, x, y } = view.current;
    const next = Math.max(1, Math.min(MAX, scale * factor));
    draw(next, at.x - ((at.x - x) * next) / scale, at.y - ((at.y - y) * next) / scale);
  }

  // React's own wheel handler is passive, so the page behind would scroll along.
  useEffect(() => {
    const box = dialog.current;
    if (!box) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const step = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
      zoomAt(fromMiddle(event.clientX, event.clientY), Math.exp(-Math.max(-200, Math.min(200, step)) * (event.ctrlKey ? 0.01 : 0.002)));
    };
    const onResize = () => { if (box.open) { fit(); draw(view.current.scale, view.current.x, view.current.y); } };
    box.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);
    return () => { box.removeEventListener('wheel', onWheel); window.removeEventListener('resize', onResize); };
  });

  function open() {
    const box = dialog.current;
    const img = image.current;
    if (!box || !img) return;
    fingers.current.clear();
    box.showModal();
    fit();
    // A wide picture is too small across a phone, so it starts larger, from the middle.
    draw(window.matchMedia('(max-width: 640px)').matches && img.naturalWidth > img.naturalHeight ? 2.3 : 1, 0, 0);
  }

  function onMove(event: PointerEvent) {
    const held = fingers.current;
    const before = held.get(event.pointerId);
    if (!before) return;
    const point = { x: event.clientX, y: event.clientY };
    const other = [...held].find(([id]) => id !== event.pointerId)?.[1];
    // A few px of shake is still a tap.
    if (!moved.current && !other && Math.hypot(point.x - before.x, point.y - before.y) < 5) return;
    moved.current = true;
    held.set(event.pointerId, point);
    const middle = (a: { x: number; y: number }) => (other ? fromMiddle((a.x + other.x) / 2, (a.y + other.y) / 2) : fromMiddle(a.x, a.y));
    const from = middle(before);
    const to = middle(point);
    draw(view.current.scale, view.current.x + to.x - from.x, view.current.y + to.y - from.y);
    if (other) zoomAt(to, Math.hypot(point.x - other.x, point.y - other.y) / (Math.hypot(before.x - other.x, before.y - other.y) || 1));
  }

  const release = (event: PointerEvent) => { fingers.current.delete(event.pointerId); };

  return (
    <>
      <button type="button" className={styles.zoom} aria-label={`${alt} 크게 보기`} onClick={open}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by the access-checked image routes */}
        <img src={src} alt={alt} loading="lazy" />
      </button>
      <dialog
        ref={dialog}
        className={styles.zoomed}
        aria-label={alt}
        onClick={() => { if (!moved.current) dialog.current?.close(); }}
        // Arrow keys would turn the slide behind the picture.
        onKeyDown={(event) => event.stopPropagation()}
        onPointerDown={(event) => {
          if (!fingers.current.size) moved.current = false;
          fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={onMove}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- same file, shown full screen. lazy: a closed dialog must not fetch every picture at page load (2026-12-17) */}
        <img ref={image} src={src} alt={alt} draggable={false} loading="lazy" />
        <span className={styles.zoomHint}><span className={styles.byMouse}>스크롤 : 확대</span><span className={styles.byTouch}>두 손가락 : 확대</span> · 끌기 : 이동 · 누르기 : 닫기</span>
      </dialog>
    </>
  );
}
