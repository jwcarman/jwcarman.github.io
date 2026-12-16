import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '..', '..');
const pagesRepos: string[] = JSON.parse(readFileSync(join(root, 'src', 'data', 'pages-repos.json'), 'utf8'));
let topLevel: string[] = [];

beforeAll(() => {
  const build = spawnSync('npx', ['astro', 'build', '--outDir', 'dist-routes-test'], { cwd: root, encoding: 'utf8' });
  expect(build.status, build.stdout + build.stderr).toBe(0);
  topLevel = readdirSync(join(root, 'dist-routes-test'));
}, 120_000);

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
