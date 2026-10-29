/**
 * Turns the Vimeo share links the operator pastes (e.g.
 * https://vimeo.com/1213775307?fl=ip&fe=ec&share=copy, or an unlisted
 * https://vimeo.com/1213775307/abc123def) into a player embed URL.
 *
 * The embed URL is only rendered inside the access-checked classroom, but it
 * is still visible to anyone who can open that page. Real protection comes
 * from the Vimeo side: "Hide from Vimeo" + embed allowed only on our domains.
 */
export function vimeoEmbedUrl(shareUrl: string | undefined): string | null {
  if (!shareUrl) return null;
  let url: URL;
  try {
    url = new URL(shareUrl);
  } catch {
    return null;
  }
  if (!/(^|\.)vimeo\.com$/.test(url.hostname)) return null;

  const parts = url.pathname.split('/').filter(Boolean);
  // vimeo.com/<id>[/<hash>]  or  player.vimeo.com/video/<id>?h=<hash>
  const idIndex = parts[0] === 'video' ? 1 : 0;
  const id = parts[idIndex];
  if (!id || !/^\d+$/.test(id)) return null;
  const hash = parts[idIndex + 1] ?? url.searchParams.get('h') ?? undefined;

  const embed = new URL(`https://player.vimeo.com/video/${id}`);
  if (hash && /^[0-9a-f]+$/i.test(hash)) embed.searchParams.set('h', hash);
  embed.searchParams.set('title', '0');
  embed.searchParams.set('byline', '0');
  embed.searchParams.set('portrait', '0');
  embed.searchParams.set('dnt', '1');
  return embed.toString();
}

/** Playback position as "12:30" or "1:02:05". */
export function clock(seconds: number): string {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0');
  return `${h ? `${h}:` : ''}${m}:${String(s % 60).padStart(2, '0')}`;
}
