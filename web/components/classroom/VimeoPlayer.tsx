'use client';

import { useEffect, useRef } from 'react';

type Timing = { seconds: number; duration: number };
type Player = {
  ready(): Promise<void>;
  setCurrentTime(seconds: number): Promise<number>;
  on(event: 'timeupdate' | 'pause' | 'seeked' | 'ended', callback: (timing: Timing) => void): void;
  off(event: string): void;
};
declare global {
  interface Window { Vimeo?: { Player: new (element: HTMLIFrameElement) => Player } }
}

let sdk: Promise<void> | null = null;
function loadSdk(): Promise<void> {
  sdk ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://player.vimeo.com/api/player.js';
    script.onload = () => resolve();
    script.onerror = () => { sdk = null; reject(new Error('vimeo_sdk')); };
    document.head.appendChild(script);
  });
  return sdk;
}

const SAVE_EVERY_MS = 10_000;

type Props = { src: string; title: string; lessonId: string; resumeAt: number | null };

/**
 * Vimeo embed with 이어서 보기: starts at `resumeAt`, and saves the position
 * every 10 seconds of playback and on pause, seek, end, and page close.
 */
export function VimeoPlayer({ src, title, lessonId, resumeAt }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let player: Player | null = null;
    let cancelled = false;
    let latest: Timing | null = null;
    let sentAt = 0;

    const save = (beacon = false) => {
      if (!latest || latest.duration <= 0) return;
      sentAt = Date.now();
      const body = JSON.stringify({ lessonId, position: latest.seconds, duration: latest.duration });
      if (beacon && navigator.sendBeacon) navigator.sendBeacon('/api/progress', new Blob([body], { type: 'application/json' }));
      else fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
    };
    const onHide = () => { if (document.visibilityState === 'hidden') save(true); };
    const onPageHide = () => save(true);
    // The load event can pass before React attaches onLoad, so show the frame once the player is ready or after 2.5 s.
    const reveal = () => { if (frame.current) frame.current.dataset.loaded = ''; };
    const fallback = setTimeout(reveal, 2500);

    loadSdk().then(async () => {
      if (cancelled || !frame.current || !window.Vimeo) return;
      player = new window.Vimeo.Player(frame.current);
      await player.ready();
      reveal();
      if (resumeAt) await Promise.race([player.setCurrentTime(resumeAt), new Promise((resolve) => setTimeout(resolve, 3000))]);
      if (cancelled) return;
      player.on('timeupdate', (timing) => {
        latest = timing;
        if (Date.now() - sentAt >= SAVE_EVERY_MS) save();
      });
      player.on('pause', (timing) => { latest = timing; save(); });
      player.on('seeked', (timing) => { latest = timing; save(); });
      player.on('ended', (timing) => { latest = { seconds: timing.duration, duration: timing.duration }; save(); });
    }).catch((error) => console.error('vimeo player', error));

    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      save(true);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
      for (const event of ['timeupdate', 'pause', 'seeked', 'ended']) player?.off(event);
    };
  }, [lessonId, resumeAt]);

  return (
    <iframe ref={frame} src={src} title={title} allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
      onLoad={(event) => { event.currentTarget.dataset.loaded = ''; }} />
  );
}
