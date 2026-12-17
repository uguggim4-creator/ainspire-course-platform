/**
 * 피드백 탭: 영상 링크 읽기와 시각 표기. 서버와 화면이 함께 쓴다.
 * 유튜브와 Vimeo 링크만 받는다(사이트 안에서 재생되는 두 곳).
 */
export type VideoRef = { provider: 'youtube' | 'vimeo'; id: string; hash?: string };

export function parseVideo(input: string): VideoRef | null {
  let url: URL;
  try { url = new URL(input.trim()); } catch { return null; }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const parts = url.pathname.split('/').filter(Boolean);
  const yt = /^[\w-]{11}$/;
  if (host === 'youtu.be' && yt.test(parts[0] ?? '')) return { provider: 'youtube', id: parts[0] };
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const v = url.searchParams.get('v');
    if (v && yt.test(v)) return { provider: 'youtube', id: v };
    if (['shorts', 'embed', 'live'].includes(parts[0] ?? '') && yt.test(parts[1] ?? '')) return { provider: 'youtube', id: parts[1] };
    return null;
  }
  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] ?? '')) {
    const hash = parts[1] && /^[\da-f]+$/i.test(parts[1]) ? parts[1] : url.searchParams.get('h') ?? undefined;
    return { provider: 'vimeo', id: parts[0], ...(hash ? { hash } : {}) };
  }
  if (host === 'player.vimeo.com' && parts[0] === 'video' && /^\d+$/.test(parts[1] ?? '')) {
    const hash = url.searchParams.get('h') ?? undefined;
    return { provider: 'vimeo', id: parts[1], ...(hash ? { hash } : {}) };
  }
  return null;
}

export function embedSrc(video: VideoRef, origin?: string): string {
  if (video.provider === 'youtube') {
    const query = new URLSearchParams({ enablejsapi: '1', playsinline: '1', rel: '0', ...(origin ? { origin } : {}) });
    return `https://www.youtube-nocookie.com/embed/${video.id}?${query}`;
  }
  return `https://player.vimeo.com/video/${video.id}?${video.hash ? `h=${video.hash}&` : ''}dnt=1`;
}

export function watchUrl(video: VideoRef): string {
  return video.provider === 'youtube' ? `https://www.youtube.com/watch?v=${video.id}` : `https://vimeo.com/${video.id}${video.hash ? `/${video.hash}` : ''}`;
}

/** "1:23", "01:02:03", "83" → seconds. */
export function parseTime(text: string): number | null {
  const parts = text.trim().split(':');
  if (!parts.length || parts.length > 3 || parts.some((part) => !/^\d{1,3}$/.test(part))) return null;
  return parts.reduce((sum, part) => sum * 60 + Number(part), 0);
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${rest}` : `${m}:${rest}`;
}
