/**
 * Where each 2강·3강·4강 guide lives (2026-11-03: moved into the repo so every
 * edit is a git commit). One file per 회: content/guides/basic/1회_….md → b1,
 * 부록_… → bc; content/guides/ai/1회_….md → a1; content/guides/gen/1회_….md → g1 (4강, 2026-11-16).
 * Read by scripts/build-basic-guides.mjs and the local editor (app/edit).
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const GUIDE_DIRS = [['b', 'content/guides/basic'], ['a', 'content/guides/ai'], ['g', 'content/guides/gen'], ['n', 'content/guides/anim']] as const;

export function guideFiles(web: string): { id: string; file: string }[] {
  return GUIDE_DIRS.flatMap(([prefix, dir]) =>
    readdirSync(join(web, dir)).filter((name) => name.endsWith('.md')).sort().flatMap((name) => {
      const round = name.match(/^(\d)회_/);
      const id = round ? `${prefix}${round[1]}` : name.startsWith('부록_') ? `${prefix}c` : null;
      return id ? [{ id, file: `${dir}/${name}` }] : [];
    }));
}
