import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const major = Number(process.versions.node.split('.')[0]);
const required = [
  'AGENTS.md', 'README.md', 'CODEX_START.md', 'package.json',
  'docs/IMPLEMENTATION_PLAN.md', 'docs/IMWEB_VALIDATION.md',
  'docs/ACCEPTANCE_TESTS.md', 'docs/ARCHITECTURE.md', 'docs/STATUS.md',
  'config/courses.example.json', 'config/imweb-capability-evidence.example.json',
  'src/entitlements.mjs', 'src/group-plan.mjs',
];
const missing = required.filter(name => !existsSync(resolve(root, name)));
const capabilityPath = resolve(root, 'config/imweb-capability-evidence.example.json');
let templateStatus = 'not_available';
if (existsSync(capabilityPath)) {
  const data = JSON.parse(readFileSync(capabilityPath, 'utf8'));
  templateStatus = data.status ?? 'not_run';
}
const result = {
  mode: 'offline-starter',
  nodeVersion: process.versions.node,
  nodeVersionSupported: major >= 22,
  requiredFilesPresent: missing.length === 0,
  missingFiles: missing,
  externalDependenciesRequired: false,
  externalNetworkRequestsPerformed: false,
  secretsRead: false,
  liveProviderAdaptersImplemented: false,
  liveGroupWritesAvailable: false,
  livePaymentsAvailable: false,
  capabilityTemplateStatus: templateStatus,
  nextStep: 'CODEX_START.md를 읽고 P0의 실제 상품 대응과 공식 API 검증 준비를 진행하세요.',
};
console.log(JSON.stringify(result, null, 2));
if (major < 22 || missing.length > 0) process.exitCode = 1;
if (process.argv.includes('--production')) {
  console.error('운영 준비 검증은 완료되지 않았습니다. 이 시작 패키지는 실서비스 어댑터를 제공하지 않습니다.');
  process.exitCode = 2;
}
