/**
 * Uploads 2강 영상 기본편 captures (*.webp) and short clips (*.mp4) to the private bucket
 * gen5-materials/book/images/basic/, served to members by /my/book-images/basic/….
 * Usage: node scripts/upload-basic-shots.mjs <folder> [subfolder]   (subfolder: basic, or plan for 기획편 slides; reads SUPABASE_* from .env.local)
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(readFileSync(join(web, '.env.local'), 'utf8').split(/\r?\n/)
  .map((line) => line.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const base = env.SUPABASE_URL.replace(/\/$/, '');
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const folder = resolve(process.argv[2]);
const sub = /^[a-z]+$/.test(process.argv[3] ?? '') ? process.argv[3] : 'basic';

const TYPES = { webp: 'image/webp', mp4: 'video/mp4' };
for (const name of readdirSync(folder).filter((file) => TYPES[file.split('.').pop()])) {
  const response = await fetch(`${base}/storage/v1/object/gen5-materials/book/images/${sub}/${name}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': TYPES[name.split('.').pop()], 'x-upsert': 'true', 'cache-control': 'max-age=86400' },
    body: readFileSync(join(folder, name)),
  });
  console.log(response.ok ? 'ok ' : `FAIL ${response.status}`, name);
}
