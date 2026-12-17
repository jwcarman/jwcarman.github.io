import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..', '..');
const pagesRepos: string[] = JSON.parse(readFileSync(join(root, 'src', 'data', 'pages-repos.json'), 'utf8'));
const outDir = mkdtempSync(join(tmpdir(), 'jwcarman-org-routes-'));
let topLevel: string[] = [];

function productionEnv(): NodeJS.ProcessEnv {
  const vitestOnly = new Set(['NODE_ENV', 'MODE', 'DEV', 'PROD', 'SSR', 'BASE_URL']);
  return Object.fromEntries(Object.entries(process.env).filter(([key]) => !vitestOnly.has(key)));
}

beforeAll(() => {
  const build = spawnSync('npx', ['astro', 'build', '--outDir', outDir], {
    cwd: root,
    encoding: 'utf8',
    // Vitest sets NODE_ENV, MODE, DEV, PROD, SSR and BASE_URL for its own runs, and Astro would
    // read them as a dev build; build the way the deploy does.
    env: { ...productionEnv(), MAVEN_CENTRAL_URL: 'off', NPM_REGISTRY_URL: 'off' },
  });
  expect(build.status, build.stdout + build.stderr).toBe(0);
  topLevel = readdirSync(outDir);
}, 120_000);

afterAll(() => {
  rmSync(outDir, { recursive: true, force: true });
});

describe('top-level routes', () => {
  it('knows which project repos publish docs under jwcarman.org', () => {
    expect(pagesRepos).toContain('who');
    expect(pagesRepos).not.toContain('jwcarman.github.io');
  });

  it('never shadow a project docs site', () => {
    expect(topLevel).toEqual(expect.arrayContaining(['writing', 'projects']));
    expect(topLevel.filter((entry) => pagesRepos.includes(entry))).toEqual([]);
  });
});

describe('analytics', () => {
  const pages = ['index.html', join('writing', 'index.html'), join('projects', 'index.html')];

  it('loads the Cloudflare Web Analytics beacon, and no other script, on every page', () => {
    for (const page of pages) {
      const html = readFileSync(join(outDir, page), 'utf8');
      const scripts = html.match(/<script\b[^>]*>/g) ?? [];
      expect(scripts, page).toHaveLength(1);
      expect(scripts[0], page).toContain('src="https://static.cloudflareinsights.com/beacon.min.js"');
      expect(scripts[0], page).toContain('affb443fd82540ddaef22bf23665499e');
    }
  });
});
