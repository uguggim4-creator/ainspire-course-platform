import path from 'node:path';
import type { NextConfig } from 'next';

// The shared entitlement core lives one level up (../src), so the workspace
// root for bundling and file tracing is the repository root, not web/.
const repoRoot = path.resolve(process.cwd(), '..');

const nextConfig: NextConfig = {
  turbopack: { root: repoRoot },
  outputFileTracingRoot: repoRoot,
};

export default nextConfig;
