'use client';

import { useRef } from 'react';
import styles from './materials.module.css';

/**
 * Student test round 3 (all three asked): tap a picture to see it full screen.
 * A native <dialog> so Esc, focus and the back gesture behave; tap again to close.
 */
export function ZoomImage({ src, alt }: { src: string; alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={styles.zoom} aria-label={`${alt} 크게 보기`} onClick={() => {
        const box = dialog.current;
        if (!box) return;
        box.showModal();
        // Start in the middle of a wide picture.
        box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- served by the access-checked image routes */}
        <img src={src} alt={alt} loading="lazy" />
      </button>
      <dialog ref={dialog} className={styles.zoomed} onClick={() => dialog.current?.close()} aria-label={alt}>
        {/* eslint-disable-next-line @next/next/no-img-element -- same file, shown full screen */}
        <img src={src} alt={alt} />
        <span className={styles.zoomHint}>옆으로 밀어 보기 · 눌러서 닫기</span>
      </dialog>
    </>
  );
}
