/**
 * 2강 영상 기본편 guides (lib/basic-guides.ts) are plain markdown from the
 * operator's lesson files. This reads the small part of markdown they use:
 * headings, lines, numbered/bulleted lists (one level of sub-bullets),
 * tables, checklists, ✅⚠💡 callouts, `> 도식: id | caption` diagrams and
 * `> 사진: id | caption` Premiere captures (storage book/images/basic/<id>.webp),
 * `> 영상: id | caption` short silent screen clips that loop (…/<id>.mp4) and
 * `> 영상(소리): id | caption` clips with sound, played on request.
 * `> 그림:` lines mark pictures still to be made and are not shown.
 * ``` fences hold text to copy as is: an instruction for the AI or a command
 * (3강 AI 영상 편집); the word after the opening fence is the label.
 */
export type Item = { text: string; sub: string[] };
export type Block =
  | { t: 'h2' | 'h3'; text: string; id: string }
  | { t: 'p'; text: string }
  | { t: 'call'; kind: 'ok' | 'warn' | 'tip'; text: string }
  | { t: 'ol' | 'ul'; items: Item[]; start?: number }
  | { t: 'checks'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'fig'; diagram: string; caption: string }
  | { t: 'shot'; src: string; caption: string }
  | { t: 'video'; src: string; caption: string; sound: boolean }
  | { t: 'code'; label: string; text: string };

export type Guide = { title: string; blocks: Block[] };

const CALLS = { '✅': 'ok', '⚠': 'warn', '💡': 'tip' } as const;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

export function parseGuide(markdown: string): Guide {
  const lines = markdown.split('\n');
  const blocks: Block[] = [];
  let title = '';
  let heads = 0;

  for (let at = 0; at < lines.length; at++) {
    const line = lines[at];
    const last = blocks[blocks.length - 1];
    if (!line.trim()) continue;

    const fence = line.match(/^```(.*)$/);
    if (fence) {
      const body: string[] = [];
      for (at++; at < lines.length && !lines[at].startsWith('```'); at++) body.push(lines[at]);
      blocks.push({ t: 'code', label: fence[1].trim(), text: body.join('\n') });
      continue;
    }

    const heading = line.match(/^(#{1,3}) (.+)$/);
    if (heading) {
      if (heading[1] === '#') title = heading[2];
      else blocks.push({ t: heading[1] === '##' ? 'h2' : 'h3', text: heading[2], id: `s${++heads}` });
      continue;
    }

    if (line.startsWith('> ')) {
      const figure = line.match(/^> 도식: ([\w-]+) \| (.+)$/);
      if (figure) blocks.push({ t: 'fig', diagram: figure[1], caption: figure[2] });
      const shot = line.match(/^> 사진: ([\w-]+) \| (.+)$/);
      if (shot) blocks.push({ t: 'shot', src: `basic/${shot[1]}.webp`, caption: shot[2] });
      const video = line.match(/^> 영상(\(소리\))?: ([\w-]+) \| (.+)$/);
      if (video) blocks.push({ t: 'video', src: `basic/${video[2]}.mp4`, caption: video[3], sound: Boolean(video[1]) });
      continue; // `> 그림:` — not made yet
    }

    if (line.startsWith('|')) {
      const rows: string[][] = [];
      for (; at < lines.length && lines[at].startsWith('|'); at++) {
        if (!/^\|[\s|:-]+\|?$/.test(lines[at])) rows.push(cells(lines[at]));
      }
      at--;
      blocks.push({ t: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }

    const check = line.match(/^- \[ \] (.+)$/);
    if (check) {
      if (last?.t === 'checks') last.items.push(check[1]);
      else blocks.push({ t: 'checks', items: [check[1]] });
      continue;
    }

    const sub = line.match(/^\s{2,}- (.+)$/);
    if (sub && (last?.t === 'ol' || last?.t === 'ul')) {
      last.items[last.items.length - 1].sub.push(sub[1]);
      continue;
    }

    const item = line.match(/^(\d+)\. (.+)$/) ?? line.match(/^(-) (.+)$/);
    if (item) {
      const kind = item[1] === '-' ? 'ul' : 'ol';
      if (last?.t === kind) last.items.push({ text: item[2], sub: [] });
      // A numbered list cut by a picture or code block goes on from its own number.
      else blocks.push({ t: kind, items: [{ text: item[2], sub: [] }], ...(kind === 'ol' && Number(item[1]) > 1 ? { start: Number(item[1]) } : {}) });
      continue;
    }

    const mark = Object.keys(CALLS).find((key) => line.startsWith(key)) as keyof typeof CALLS | undefined;
    if (mark) {
      blocks.push({ t: 'call', kind: CALLS[mark], text: line.slice(mark.length).trim() });
      continue;
    }

    blocks.push({ t: 'p', text: line });
  }

  return { title, blocks };
}

/** The guide's first line (one-line summary under the title), for the panel next to the video. */
export function guideSummary(guide: Guide): string[] {
  return guide.blocks
    .filter((block): block is { t: 'p'; text: string } => block.t === 'p')
    .slice(0, 2)
    .map((block) => block.text.replace(/\*\*/g, ''));
}
