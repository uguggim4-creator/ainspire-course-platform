// 교재 도식 명세(content/book/figure-specs.json)를 SVG로 그려 content/book/figures.json에 넣는다.
// 명세에 없는 도식(손으로 맞춘 1장 1·2쪽 등)은 그대로 둔다.
// 명세: { title: 도식 위 한 문장, type: flow|stack|merge|compare|bar, ... } — docs/_book4/brief2.md 참고
// 사용: node scripts/build-book-figures.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'book');
const specs = JSON.parse(readFileSync(join(root, 'figure-specs.json'), 'utf8'));
const figures = JSON.parse(readFileSync(join(root, 'figures.json'), 'utf8'));

const INK = '#1a1530', SUB = '#5b5474', ACCENT = '#6020ff', SURFACE = '#f7f3ff', LINE = '#d9d1ec', ON_ACCENT_SUB = '#ece6ff';
const W = 680;
const NS = 'vector-effect="non-scaling-stroke"';
const T = 17, S = 13.5, LH = 19; // 칸 제목, 설명 글자 크기, 설명 줄 간격

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// 한글 한 글자 폭을 글자 크기와 같게, 영문·숫자·공백은 0.6으로 어림한다.
const textW = (s, size) => [...String(s)].reduce((a, c) => a + (/[ㄱ-힣·]/.test(c) ? size : size * 0.6), 0);
const fit = (s, size, max) => { let z = size; while (z > 11 && textW(s, z) > max) z -= 0.5; return z; };
// 띄어쓰기 단위로 max 폭에 맞춰 줄을 나눈다.
function wrap(s, size, max) {
  if (!s) return [];
  const lines = [];
  let cur = '';
  // 한 낱말이 칸보다 길면 가운뎃점(·) 뒤에서, 그래도 길면 글자 단위로 쪼갠다.
  const words = [];
  for (const w of String(s).split(' ')) {
    if (textW(w, size) <= max) { words.push(w); continue; }
    let piece = '';
    for (const part of w.split(/(?<=·)/)) {
      if (piece && textW(piece + part, size) > max) { words.push(piece); piece = ''; }
      piece += part;
      while (textW(piece, size) > max) { let k = piece.length; while (k > 1 && textW(piece.slice(0, k), size) > max) k--; words.push(piece.slice(0, k)); piece = piece.slice(k); }
    }
    if (piece) words.push(piece);
  }
  for (const word of words) {
    const glue = cur && !cur.endsWith('·') ? ' ' : '';
    const next = cur ? cur + glue + word : word;
    if (cur && textW(next, size) > max) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
const text = (x, y, s, { size = S, weight = 400, fill = SUB, anchor = 'middle' } = {}) =>
  `<text x="${x}" y="${+y.toFixed(1)}" text-anchor="${anchor}"${weight !== 400 ? ` font-weight="${weight}"` : ''} font-size="${+size.toFixed(1)}" fill="${fill}">${esc(s)}</text>`;
const marker = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="${ACCENT}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`;
const arrowLine = (x1, y1, x2, y2, id) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ACCENT}" stroke-width="1.2" ${NS} marker-end="url(#${id})"/>`;

// 칸 안 글자 높이(위아래 여백 제외)
const PAD = 14;
function boxLines(item, w) { return wrap(item.s, S, w - PAD * 2); }
function boxNeed(item, w) { const n = boxLines(item, w).length; return T + (n ? 10 + n * LH - (LH - S) : 0) + 34; }
// 칸 하나: 제목(t) + 설명(s). hot이면 보라 바탕.
function box(x, y, w, h, item, hot) {
  let out = hot
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${ACCENT}"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${SURFACE}" stroke="${LINE}" stroke-width="1" ${NS}/>`;
  const cx = x + w / 2;
  const tSize = fit(item.t, T, w - PAD * 2);
  const lines = boxLines(item, w);
  const blockH = tSize + (lines.length ? 10 + lines.length * LH - (LH - S) : 0);
  let ty = y + (h - blockH) / 2 + tSize * 0.82;
  out += text(cx, ty, item.t, { size: tSize, weight: 800, fill: hot ? '#ffffff' : INK });
  ty += 10;
  lines.forEach((l, i) => { ty += i ? LH : S * 0.95; out += text(cx, ty, l, { fill: hot ? ON_ACCENT_SUB : SUB }); });
  return out;
}

const draw = {
  flow(id, f) {
    const n = f.items.length, gap = 30, m = 16;
    const bw = (W - m * 2 - gap * (n - 1)) / n;
    const bh = Math.max(92, ...f.items.map((it) => boxNeed(it, bw)));
    let body = marker(id + 'a');
    f.items.forEach((it, i) => {
      const x = m + i * (bw + gap);
      body += box(x, 0, bw, bh, it, i === n - 1);
      if (i < n - 1) body += arrowLine(x + bw + 4, bh / 2, x + bw + gap - 4, bh / 2, id + 'a');
    });
    return { h: bh, body };
  },
  // 위에서 아래로 이어지는 단. 한 단은 가로로 긴 줄: 왼쪽에 이름(t), 오른쪽에 설명(s).
  // 세로로 쌓은 칸은 슬라이드 높이에 맞춰 줄어들면 글자가 작아져서, 단 높이를 낮게 잡는다.
  stack(id, f) {
    const n = f.items.length, x = 16, bw = W - 32, nameW = 170, gap = 14;
    const sx = x + nameW + 18, sMax = bw - nameW - 36;
    let body = marker(id + 'a'), y = 0;
    f.items.forEach((it, i) => {
      const hot = i === n - 1;
      const lines = wrap(it.s, 15, sMax);
      const bh = Math.max(48, lines.length * 21 + 24);
      body += hot
        ? `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${ACCENT}"/>`
        : `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${SURFACE}" stroke="${LINE}" stroke-width="1" ${NS}/>`;
      body += `<line x1="${x + nameW}" y1="${y + 12}" x2="${x + nameW}" y2="${y + bh - 12}" stroke="${hot ? '#8f6bff' : LINE}" stroke-width="1" ${NS}/>`;
      body += text(x + 20, y + bh / 2 + 6, it.t, { size: fit(it.t, 17, nameW - 30), weight: 800, fill: hot ? '#ffffff' : INK, anchor: 'start' });
      const top = y + (bh - (lines.length * 21 - 6)) / 2 + 12;
      lines.forEach((l, k) => { body += text(sx, top + k * 21, l, { size: 15, fill: hot ? ON_ACCENT_SUB : INK, anchor: 'start' }); });
      if (i < n - 1) body += arrowLine(x + nameW / 2, y + bh + 1, x + nameW / 2, y + bh + gap - 1, id + 'a');
      y += bh + gap;
    });
    return { h: y - gap, body };
  },
  // 위 줄의 칸들이 아래 한 칸으로 모인다. 슬라이드는 가로가 넓어서, 세로로 쌓으면 도식이 작아진다.
  merge(id, f) {
    const n = f.items.length, gap = 16, m = 16;
    const bw = (W - m * 2 - gap * (n - 1)) / n;
    const bh = Math.max(84, ...f.items.map((it) => boxNeed(it, bw)));
    const ow = 360, ox = (W - ow) / 2, oy = bh + 46, oh = Math.max(70, boxNeed(f.out, ow));
    let body = marker(id + 'a');
    f.items.forEach((it, i) => {
      const x = m + i * (bw + gap), cx = x + bw / 2;
      body += box(x, 0, bw, bh, it, false);
      const ex = ox + ow * ((i + 0.5) / n);
      body += `<path d="M${cx} ${bh + 3} C ${cx} ${bh + 26}, ${ex} ${oy - 24}, ${ex} ${oy - 6}" fill="none" stroke="${ACCENT}" stroke-width="1.2" ${NS} marker-end="url(#${id}a)"/>`;
    });
    body += box(ox, oy, ow, oh, f.out, true);
    return { h: oy + oh, body };
  },
  mergeSide(id, f) {
    const n = f.items.length, bw = 250, gap = 18, x = 16;
    const hs = f.items.map((it) => Math.max(64, boxNeed(it, bw)));
    const H = hs.reduce((a, b) => a + b, 0) + gap * (n - 1), cy = H / 2;
    const ow = 250, ox = W - 16 - ow, oh = Math.max(100, boxNeed(f.out, ow));
    let body = marker(id + 'a'), y = 0;
    f.items.forEach((it, i) => {
      const my = y + hs[i] / 2;
      body += box(x, y, bw, hs[i], it, false);
      const sx = x + bw + 4, ex = ox - 8;
      body += Math.abs(my - cy) < 1
        ? arrowLine(sx, my, ex, cy, id + 'a')
        : `<path d="M${sx} ${my} C ${(sx + ex) / 2} ${my}, ${(sx + ex) / 2} ${cy}, ${ex} ${cy}" fill="none" stroke="${ACCENT}" stroke-width="1.2" ${NS} marker-end="url(#${id}a)"/>`;
      y += hs[i] + gap;
    });
    body += box(ox, cy - oh / 2, ow, oh, f.out, true);
    return { h: Math.max(H, oh), body };
  },
  compare(id, f) {
    const cw = 316, gap = 16, x1 = (W - cw * 2 - gap) / 2, x2 = x1 + cw + gap;
    const lineSets = [f.left, f.right].map((side) => side.lines.map((l) => wrap(l, 15, cw - 56)));
    const rowsH = (set) => set.reduce((a, ls) => a + ls.length * 21 + 12, 0);
    const ch = 60 + Math.max(...lineSets.map(rowsH)) + 8;
    const card = (x, side, set, hot) => {
      let s = `<rect x="${x}" y="0" width="${cw}" height="${ch}" rx="14" fill="${hot ? SURFACE : '#ffffff'}" stroke="${hot ? ACCENT : LINE}" stroke-width="1.2" ${NS}/>`;
      const tw = Math.min(textW(side.t, 15), cw - 64);
      s += `<rect x="${x + 18}" y="16" width="${tw + 28}" height="28" rx="14" fill="${hot ? ACCENT : INK}"/>`;
      s += text(x + 32, 35.5, side.t, { size: fit(side.t, 15, cw - 64), weight: 800, fill: '#ffffff', anchor: 'start' });
      let ly = 76;
      set.forEach((ls) => {
        s += `<circle cx="${x + 26}" cy="${ly - 5}" r="2.6" fill="${hot ? ACCENT : SUB}"/>`;
        ls.forEach((l, i) => { s += text(x + 38, ly + i * 21, l, { size: 15, fill: INK, anchor: 'start' }); });
        ly += ls.length * 21 + 12;
      });
      return s;
    };
    return { h: ch, body: card(x1, f.left, lineSets[0], false) + card(x2, f.right, lineSets[1], true) };
  },
  // 짝 표: 줄마다 한 인물(who)과 그 인물의 왼쪽 → 오른쪽 한 쌍.
  // heads는 두 칸 이름, rows는 {who, a, b} (who 없이 [a, b]도 됨).
  pairs(id, f) {
    const x = 16, cw = 290, mid = W - 32 - cw * 2, x2 = x + cw + mid, gap = 14;
    let body = marker(id + 'a');
    body += `<rect x="${x}" y="0" width="${cw}" height="30" rx="15" fill="${INK}"/>` + text(x + cw / 2, 20, f.heads[0], { size: 15, weight: 800, fill: '#ffffff' });
    body += `<rect x="${x2}" y="0" width="${cw}" height="30" rx="15" fill="${ACCENT}"/>` + text(x2 + cw / 2, 20, f.heads[1], { size: 15, weight: 800, fill: '#ffffff' });
    let y = 44;
    for (const r of f.rows) {
      const { who, a, b } = Array.isArray(r) ? { a: r[0], b: r[1] } : r;
      if (who) { body += text(x + 4, y + 15, who, { size: 15, weight: 800, fill: ACCENT, anchor: 'start' }); y += 24; }
      const la = wrap(a, 15, cw - 28), lb = wrap(b, 15, cw - 28);
      const rh = Math.max(la.length, lb.length) * 21 + 26;
      const lines = (ls, cx) => ls.map((l, k) => text(cx, y + rh / 2 + 5.5 - ((ls.length - 1) * 21) / 2 + k * 21, l, { size: 15, fill: INK })).join('');
      body += `<rect x="${x}" y="${y}" width="${cw}" height="${rh}" rx="12" fill="#ffffff" stroke="${LINE}" stroke-width="1" ${NS}/>` + lines(la, x + cw / 2);
      body += `<rect x="${x2}" y="${y}" width="${cw}" height="${rh}" rx="12" fill="${SURFACE}" stroke="${ACCENT}" stroke-width="1" ${NS}/>` + lines(lb, x2 + cw / 2).replace(/fill="#1a1530"/g, 'font-weight="700" fill="#1a1530"');
      body += arrowLine(x + cw + 8, y + rh / 2, x2 - 8, y + rh / 2, id + 'a');
      y += rh + gap;
    }
    return { h: y - gap, body };
  },
  bar(id, f) {
    const m = 16, bw = W - m * 2, top = 40;
    const total = f.segments.reduce((a, s) => a + (s.w ?? 1), 0);
    const widths = f.segments.map((s) => ((s.w ?? 1) / total) * bw - 6);
    const bh = Math.max(92, ...f.segments.map((s, i) => boxNeed(s, widths[i])));
    // 표시 선을 먼저 그려 칸 뒤로 숨긴다(칸 사이 틈과 칸 위로만 보인다).
    let body = '', acc = 0;
    for (const mk of f.marks ?? []) {
      const x = m + (mk.at / total) * bw;
      body += `<line x1="${x}" y1="20" x2="${x}" y2="${top + bh}" stroke="${ACCENT}" stroke-width="1.6" ${NS}/>`;
    }
    f.segments.forEach((seg, i) => {
      body += box(m + (acc / total) * bw + 3, top, widths[i], bh, seg, false);
      acc += seg.w ?? 1;
    });
    for (const mk of f.marks ?? []) {
      const x = m + (mk.at / total) * bw, tw = textW(mk.t, 13);
      body += `<rect x="${x - tw / 2 - 12}" y="0" width="${tw + 24}" height="26" rx="13" fill="${ACCENT}"/>`;
      body += text(x, 17.5, mk.t, { size: 13, weight: 700, fill: '#ffffff' });
    }
    return { h: top + bh + 8, body };
  },
};

function render(id, f) {
  if (!draw[f.type]) throw new Error(`${id}: 모르는 도식 종류 ${f.type}`);
  const key = id.replace(/[^a-z0-9]/gi, '');
  const { h, body } = draw[f.type](key, f);
  const top = f.title ? 52 : 16;
  let head = '';
  if (f.title) {
    head = text(16, 28, f.title, { size: fit(f.title, 18, W - 32), weight: 800, fill: INK, anchor: 'start' });
    head += `<line x1="16" y1="40" x2="${W - 16}" y2="40" stroke="${LINE}" stroke-width="1" ${NS}/>`;
  }
  return `<svg viewBox="0 0 ${W} ${Math.ceil(top + h + 16)}" xmlns="http://www.w3.org/2000/svg" font-family="Paperlogy, sans-serif">${head}<g transform="translate(0 ${top})">${body}</g></svg>`;
}

let n = 0;
for (const [id, f] of Object.entries(specs)) { figures[id] = render(id, f); n++; }
writeFileSync(join(root, 'figures.json'), JSON.stringify(figures, null, 2) + '\n');
console.log(`도식 ${n}개 그림 → figures.json (전체 ${Object.keys(figures).length}개)`);
