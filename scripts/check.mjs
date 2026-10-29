import { readdirSync, readFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const targets = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['node_modules', 'local', 'exports', 'secrets', 'output'].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (['.mjs', '.json'].includes(extname(entry.name))) targets.push(path);
  }
}
walk(root);
let errors = 0;
for (const path of targets.sort()) {
  const relative = path.slice(root.length);
  if (path.endsWith('.json')) {
    try { JSON.parse(readFileSync(path, 'utf8')); }
    catch (error) { console.error(`JSON 구문 오류: ${relative}: ${error.message}`); errors++; }
  } else {
    const result = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
    if (result.status !== 0) {
      console.error(`JavaScript 구문 오류: ${relative}`);
      console.error(result.stderr || result.error?.message || 'Unknown error');
      errors++;
    }
  }
}
console.log(JSON.stringify({ checkedFiles: targets.length, syntaxErrors: errors, networkRequestsPerformed: false }, null, 2));
process.exitCode = errors ? 1 : 0;
