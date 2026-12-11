/**
 * Uploads 2강 기획 심화편 (the finished HTML textbook: index.html, adv-NN.html,
 * assets/, media/, book-images/) to the private bucket gen5-materials/advanced/,
 * served to members by /my/advanced/….
 *
 * The pages were made as "1강 기획편 · 기획 심화"; the part is 2강 기획 심화편 since
 * 2026-12-03, so the HTML labels are renamed here and the back link is made
 * relative. The source folder is left as it was.
 *
 * CineGuide(/my/cineguide)도 같은 방식으로 올린다: --prefix=cineguide (이름 바꾸기는 하지 않음).
 *
 * Usage: node scripts/upload-advanced.mjs <folder> [--only-html] [--prefix=advanced]   (reads SUPABASE_* from .env.local)
 * Files already in the bucket with the same size are skipped (HTML/CSS/JS are always sent).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(readFileSync(join(web, '.env.local'), 'utf8').split(/\r?\n/)
  .map((line) => line.match(/^([A-Z_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const base = env.SUPABASE_URL.replace(/\/$/, '');
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const folder = resolve(process.argv[2]);
const onlyHtml = process.argv.includes('--only-html');
const PREFIX = process.argv.find((arg) => arg.startsWith('--prefix='))?.slice(9) || 'advanced';

const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', woff2: 'font/woff2', woff: 'font/woff',
};
const TEXT = /\.(html|css|js)$/;

/** Labels written for the old place in the course → the part's name now. */
const RENAMES = [
  ['https://class5.ainspire.co.kr/my/', '/my/'], // same site: keep links on whichever address it is opened from
  ['1강 기획편 · 기획 심화 · 심화 ', '2강 기획 심화편 · '], // slide label "… · 심화 01장"
  ['1강 기획편 · 기획 심화 ', '2강 기획 심화편 · '], // top bar "… 01 이야기의 본질"
  ['1강 기획편 · 심화 ', '2강 기획 심화편 · '], // index line
  ['>1강 기획편<', '>교재<'], // menu head over the three books
  ['>기획편 · 01–11<', '>1강 기획편 · 01–11<'],
  ['>기획 심화 · 01–10<', '>2강 기획 심화편 · 01–10<'],
  ['>기획 심화<', '>2강 기획 심화편<'], // index heading
  ['<title>기획 심화 · ', '<title>2강 기획 심화편 · '],
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

async function existing() {
  // Storage list is per folder; collect name → size for every folder we are about to fill.
  const sizes = new Map();
  const folders = new Set(walk(folder).map((file) => dirname(relative(folder, file)).split('\\').join('/')));
  for (const sub of folders) {
    const prefix = sub === '.' ? PREFIX : `${PREFIX}/${sub}`;
    for (let offset = 0; ; offset += 1000) {
      const response = await fetch(`${base}/storage/v1/object/list/gen5-materials`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({ prefix, limit: 1000, offset }),
      });
      const rows = response.ok ? await response.json() : [];
      for (const row of rows) if (row.metadata?.size !== undefined) sizes.set(`${prefix}/${row.name}`, row.metadata.size);
      if (rows.length < 1000) break;
    }
  }
  return sizes;
}

const files = walk(folder).filter((file) => TYPES[file.split('.').pop().toLowerCase()]).filter((file) => !onlyHtml || TEXT.test(file));
const sizes = await existing();
let sent = 0;
let skipped = 0;
let failed = 0;

async function upload(file) {
  const path = `${PREFIX}/${relative(folder, file).split('\\').join('/')}`;
  let body = readFileSync(file);
  if (PREFIX === 'advanced' && /\.html$/.test(file)) {
    let text = body.toString('utf8');
    for (const [from, to] of RENAMES) text = text.split(from).join(to);
    body = Buffer.from(text, 'utf8');
  } else if (!TEXT.test(file) && sizes.get(path) === body.length) {
    skipped += 1;
    return;
  }
  const response = await fetch(`${base}/storage/v1/object/gen5-materials/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': TYPES[file.split('.').pop().toLowerCase()], 'x-upsert': 'true' },
    body,
  });
  if (response.ok) sent += 1;
  else { failed += 1; console.log(`FAIL ${response.status}`, path, (await response.text()).slice(0, 200)); }
}

const queue = [...files];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) {
    await upload(queue.shift());
    const done = sent + skipped + failed;
    if (done % 50 === 0) console.log(`${done}/${files.length}`);
  }
}));
console.log(`sent ${sent}, skipped ${skipped}, failed ${failed}, of ${files.length}`);
