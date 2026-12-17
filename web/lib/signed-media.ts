import 'server-only';

/**
 * Signed Storage addresses for a 교안's pictures and videos (사용자 결정 2026-12-17 "서명 주소로 바꾸기").
 * The page checks access once, then hands out these addresses so the browser fetches each file
 * straight from Storage's CDN. Before, every picture went through /my/book-images, which re-checked
 * access (about 0.7–0.8 s a picture on production).
 *
 * An address works for anyone holding it until it expires (SIGN_SECONDS). The same address is reused
 * while it has more than half its life left, so the browser and the CDN keep their copies.
 * On any failure the caller falls back to the access-checked route.
 */
const BUCKET = 'gen5-materials';
const SIGN_SECONDS = 24 * 60 * 60;
const REUSE_MS = (SIGN_SECONDS * 1000) / 2;
const signed = new Map<string, { url: string; until: number }>(); // storage path → address

/** Storage path ("book/images/basic/a.webp") → signed address, for every path it could sign. */
export async function signMedia(paths: string[]): Promise<Record<string, string>> {
  const base = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const out: Record<string, string> = {};
  if (!base || !key) return out;
  const now = Date.now();
  const missing: string[] = [];
  for (const path of new Set(paths)) {
    const hit = signed.get(path);
    if (hit && hit.until - now > REUSE_MS) out[path] = hit.url;
    else missing.push(path);
  }
  if (!missing.length) return out;
  try {
    const response = await fetch(`${base}/storage/v1/object/sign/${BUCKET}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ expiresIn: SIGN_SECONDS, paths: missing }),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`sign ${response.status}`);
    const rows = (await response.json()) as { path: string | null; signedURL: string | null; error: string | null }[];
    for (const row of rows) {
      if (!row.path || !row.signedURL || row.error) continue;
      const url = `${base}/storage/v1${row.signedURL}`;
      signed.set(row.path, { url, until: now + SIGN_SECONDS * 1000 });
      out[row.path] = url;
    }
  } catch (error) {
    console.error(JSON.stringify({ scope: 'media', event: 'sign_failed', count: missing.length, error: String(error) }));
  }
  return out;
}
