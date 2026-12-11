/**
 * 2강 영상 기본편 guides (lib/basic-guides.ts) are plain markdown from the
 * operator's lesson files. This reads the small part of markdown they use:
 * headings, lines, numbered/bulleted lists (one level of sub-bullets),
 * tables, checklists, ✅⚠💡 callouts, `> 도식: id | caption` diagrams and
 * `> 사진: id | caption` Premiere captures (storage book/images/basic/<id>.webp),
 * `> 영상: id | caption` short silent screen clips that loop (…/<id>.mp4) and
 * `> 영상(소리): id | caption` clips with sound, played on request.
 * `> 슬라이드: id=라벨, id=라벨 | caption` (no caption when it would repeat the heading) several pictures side by side, each
 * with its label (one prompt run through several models, 2026-12-02).
 * `> 영상비교: id=라벨, id=라벨` the same for clips with sound (…/<id>.mp4, 2026-12-11).
 * `> 첨부: id=라벨, id=라벨` small pictures in one row: what was attached to the Prompt (2026-12-11).
 * `> 그림:` lines mark pictures still to be made and are not shown.
 * A line starting with ※ is a small note under the table or picture above it
 * (base date, unit, source).
 * ``` fences hold text to copy as is: an instruction for the AI or a command
 * (3강 AI 영상 편집); the word after the opening fence is the label.
 * Every ## / ### heading ends in a fixed name, `## 준비 {#s1}`: the TOC link and
 * the feedback left on that section hang on it, so adding a heading never
 * moves them (2026-11-03). checkGuide() refuses a guide that breaks a rule.
 */
export type Item = { text: string; sub: string[] };
export type Block =
  | { t: 'h2' | 'h3'; text: string; id: string }
  | { t: 'p'; text: string }
  | { t: 'call'; kind: 'ok' | 'warn' | 'tip'; text: string }
  | { t: 'note'; text: string }
  | { t: 'ol' | 'ul'; items: Item[]; start?: number }
  | { t: 'checks'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'fig'; diagram: string; caption: string }
  | { t: 'shot'; src: string; caption: string }
  | { t: 'slides'; items: { src: string; label: string }[]; caption: string; small?: boolean }
  | { t: 'video'; src: string; caption: string; sound: boolean }
  | { t: 'code'; label: string; text: string };

export type Guide = { title: string; blocks: Block[] };

const CALLS = { '✅': 'ok', '⚠': 'warn', '💡': 'tip' } as const;
const HEADING_ID = /\s*\{#([a-z0-9-]+)\}$/;
const MEDIA_LINE = /^> (도식: [\w-]+|사진: [\w-]+|영상(\(소리\))?: [\w-]+) \| .+$|^> (슬라이드|영상비교|첨부): [\w-]+=(?:[^,|]|,(?! ))+(, [\w-]+=(?:[^,|]|,(?! ))+)*( \| .+)?$|^> 그림:/;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

export function parseGuide(markdown: string): Guide {
  const lines = markdown.split('\n');
  const blocks: Block[] = [];
  let title = '';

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
      else {
        const named = heading[2].match(HEADING_ID);
        blocks.push({ t: heading[1] === '##' ? 'h2' : 'h3', text: named ? heading[2].slice(0, named.index).trimEnd() : heading[2], id: named?.[1] ?? '' });
      }
      continue;
    }

    if (line.startsWith('> ')) {
      const figure = line.match(/^> 도식: ([\w-]+) \| (.+)$/);
      if (figure) blocks.push({ t: 'fig', diagram: figure[1], caption: figure[2] });
      const shot = line.match(/^> 사진: ([\w-]+) \| (.+)$/);
      if (shot) blocks.push({ t: 'shot', src: `basic/${shot[1]}.webp`, caption: shot[2] });
      const slides = line.match(/^> (슬라이드|영상비교|첨부): (.+?)(?: \| (.+))?$/);
      if (slides) blocks.push({ t: 'slides', items: slides[2].split(', ').map((pair) => { const [id, label] = pair.split('='); return { src: `basic/${id.trim()}.${slides[1] === '영상비교' ? 'mp4' : 'webp'}`, label: label.trim() }; }), caption: slides[3] ?? '', ...(slides[1] === '첨부' ? { small: true } : {}) });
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

    if (line.startsWith('※')) {
      blocks.push({ t: 'note', text: line.slice(1).trim() });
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

/**
 * What would break the page or move feedback, with line numbers. The build
 * (scripts/build-basic-guides.mjs) and the local editor refuse a guide with any.
 */
export function checkGuide(markdown: string): string[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const errors: string[] = [];
  const ids = new Map<string, number>();
  let title = false;
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at];
    const where = `${at + 1}줄`;
    if (line.startsWith('```')) {
      const open = at;
      for (at++; at < lines.length && !lines[at].startsWith('```'); at++);
      if (at >= lines.length) errors.push(`${open + 1}줄: 코드 블록이 닫히지 않음`);
      continue;
    }
    if (/^# .+/.test(line)) title = true;
    const heading = line.match(/^(##|###) (.+)$/);
    if (heading) {
      const named = heading[2].match(HEADING_ID);
      if (!named) errors.push(`${where}: 제목에 {#이름} 없음`);
      else if (ids.has(named[1])) errors.push(`${where}: {#${named[1]}} 이름 중복 (${ids.get(named[1])}줄)`);
      else ids.set(named[1], at + 1);
    } else if (/^#{2,}/.test(line)) errors.push(`${where}: 제목은 ## 또는 ###`);
    if (line.startsWith('> ') && !MEDIA_LINE.test(line)) errors.push(`${where}: 사진·영상 줄 형식 오류`);
    if (line.startsWith('|')) {
      const width = cells(line).length;
      for (at++; at < lines.length && lines[at].startsWith('|'); at++) {
        if (cells(lines[at]).length !== width) errors.push(`${at + 1}줄: 표 칸 수가 첫 줄과 다름`);
      }
      at--;
    }
  }
  if (!title) errors.push('# 제목 줄 없음');
  return errors;
}

/**
 * The guide cut at each ## / ### heading, for editing one section at a time.
 * 'top' is the title and lines before the first heading. Joining the texts
 * with a line break gives the guide back exactly.
 */
export function splitSections(markdown: string): { id: string; text: string }[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const sections = [{ id: 'top', start: 0 }];
  let fence = false;
  lines.forEach((line, at) => {
    if (line.startsWith('```')) fence = !fence;
    const named = !fence && /^(##|###) /.test(line) ? line.match(HEADING_ID) : null;
    if (named) sections.push({ id: named[1], start: at });
  });
  return sections.map((section, n) => ({ id: section.id, text: lines.slice(section.start, sections[n + 1]?.start ?? lines.length).join('\n') }));
}

/**
 * A ## group whose ### steps each compare pictures (2장 이미지 모델 비교): every
 * ### is a topic of its own, with its own slide title and chat section.
 */
export const isTopicGroup = (blocks: Block[]) =>
  blocks[0]?.t === 'h3' && blocks.some((block) => block.t === 'slides');

/** Fixed section names in a guide, in order. */
export const headingIds = (markdown: string) =>
  parseGuide(markdown).blocks.flatMap((block) => (block.t === 'h2' || block.t === 'h3' ? [block.id] : []));

/** Media names a guide uses (`> 사진: id`, `> 영상: id`). */
export const mediaIds = (markdown: string) =>
  parseGuide(markdown).blocks.flatMap((block) => (block.t === 'shot' || block.t === 'video' ? [block.src] : block.t === 'slides' ? block.items.map((item) => item.src) : []));

/** The guide's first line (one-line summary under the title), for the panel next to the video. */
export function guideSummary(guide: Guide): string[] {
  return guide.blocks
    .filter((block): block is { t: 'p'; text: string } => block.t === 'p')
    .slice(0, 2)
    .map((block) => block.text.replace(/^\{\{[^}]*\}\}/, '').replace(/\*\*/g, ''));
}
