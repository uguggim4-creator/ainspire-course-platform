'use client';

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { embedSrc, formatTime, type VideoRef } from '@/lib/feedback-video';
import styles from './feedback.module.css';

/** 영상 조종: 시점으로 이동, 지금 시점 읽기. 유튜브와 Vimeo의 플레이어 API를 같은 모양으로 감싼다. */
type Control = { seek(seconds: number): void; current(): Promise<number | null> };
const Ctx = createContext<Control>({ seek() {}, current: async () => null });
export const usePlayer = () => useContext(Ctx);

type YTPlayer = { seekTo(s: number, allow: boolean): void; playVideo(): void; getCurrentTime(): number };
type VimeoPlayer = { setCurrentTime(s: number): Promise<number>; play(): Promise<void>; getCurrentTime(): Promise<number> };
declare global {
  interface Window {
    YT?: { Player: new (el: HTMLIFrameElement, opts?: object) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const scripts = new Map<string, Promise<void>>();
function load(src: string, ready?: (done: () => void) => void): Promise<void> {
  let job = scripts.get(src);
  if (!job) {
    job = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onerror = () => { scripts.delete(src); reject(new Error(src)); };
      if (ready) ready(resolve); else script.onload = () => resolve();
      document.head.appendChild(script);
    });
    scripts.set(src, job);
  }
  return job;
}

export function FeedbackPlayer({ video, title, children }: { video: VideoRef; title: string; children?: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const api = useRef<{ yt?: YTPlayer; vimeo?: VimeoPlayer }>({});
  const src = useMemo(() => embedSrc(video), [video]);

  useEffect(() => {
    let off = false;
    const el = frame.current;
    if (!el) return;
    if (video.provider === 'youtube') {
      load('https://www.youtube.com/iframe_api', (done) => {
        const before = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => { before?.(); done(); };
      }).then(() => {
        // 메서드는 onReady 뒤에야 생긴다.
        if (!off && window.YT) new window.YT.Player(el, { events: { onReady: (event: { target: YTPlayer }) => { if (!off) api.current.yt = event.target; } } });
      }).catch(() => {});
    } else {
      load('https://player.vimeo.com/api/player.js').then(() => {
        const V = (window as unknown as { Vimeo?: { Player: new (el: HTMLIFrameElement) => VimeoPlayer } }).Vimeo;
        if (!off && V) api.current.vimeo = new V.Player(el);
      }).catch(() => {});
    }
    return () => { off = true; api.current = {}; };
  }, [video]);

  const control = useMemo<Control>(() => ({
    seek(seconds) {
      const { yt, vimeo } = api.current;
      if (yt) { yt.seekTo(seconds, true); yt.playVideo(); }
      else if (vimeo) vimeo.setCurrentTime(seconds).then(() => vimeo.play()).catch(() => {});
      frame.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    async current() {
      const { yt, vimeo } = api.current;
      try {
        if (yt) return Math.floor(yt.getCurrentTime());
        if (vimeo) return Math.floor(await vimeo.getCurrentTime());
      } catch { /* player not ready */ }
      return null;
    },
  }), []);

  return (
    <Ctx.Provider value={control}>
      <div className={styles.player}>
        <iframe ref={frame} src={src} title={title} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      {children}
    </Ctx.Provider>
  );
}

/** 누르면 영상이 그 시점으로 간다. */
export function TimeChip({ seconds }: { seconds: number }) {
  const player = usePlayer();
  return <button type="button" className={styles.chip} onClick={() => player.seek(seconds)}>{formatTime(seconds)}</button>;
}
