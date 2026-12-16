// Builds a throwaway copy of the site with the test fixture posts added, then serves it.
// Usage: node tests/e2e/serve-fixture-site.mjs <port> <include-future: true|false>
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { preview } from 'vite';

const [port, includeFuture] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '..', '..');
const skipped = new Set(['node_modules', 'dist', '.git', '.astro', '.superpowers', 'test-results', 'playwright-report']);
const dir = mkdtempSync(join(tmpdir(), 'jwcarman-org-e2e-'));

cpSync(root, dir, { recursive: true, filter: (source) => !skipped.has(basename(source)) });
symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'));
cpSync(join(root, 'tests', 'fixtures', 'writing'), join(dir, 'src', 'content', 'writing'), { recursive: true });

const build = spawnSync('npx', ['astro', 'build'], {
  cwd: dir,
  stdio: 'inherit',
  env: { ...process.env, INCLUDE_FUTURE_POSTS: includeFuture, ANALYTICS: 'off' },
});
if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

await preview({ root: dir, appType: 'mpa', preview: { port: Number(port), strictPort: true }, build: { outDir: join(dir, 'dist') } });
