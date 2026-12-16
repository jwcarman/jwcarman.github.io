import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const projectRoot = resolve(import.meta.dirname, '..', '..');
const skipped = new Set(['node_modules', 'dist', '.git', '.astro', '.superpowers', 'test-results', 'playwright-report']);
const tempDirs: string[] = [];

function buildWithFile(relativePath: string, contents: string): { status: number | null; output: string } {
  const dir = mkdtempSync(join(tmpdir(), 'jwcarman-org-build-'));
  tempDirs.push(dir);
  cpSync(projectRoot, dir, {
    recursive: true,
    filter: (source) => !skipped.has(basename(source)),
  });
  symlinkSync(join(projectRoot, 'node_modules'), join(dir, 'node_modules'));
  const target = join(dir, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
  const result = spawnSync('npx', ['astro', 'build'], { cwd: dir, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('project content validation', () => {
  it('fails the build for an unknown category', { timeout: 120_000 }, () => {
    const result = buildWithFile(
      'src/content/projects/bad.md',
      [
        '---',
        'name: bad',
        'pitch: A project with a misspelled category.',
        'category: springboot',
        'language: Java',
        'links:',
        '  github: https://github.com/jwcarman/bad',
        '---',
        '',
      ].join('\n'),
    );

    expect(result.status).not.toBe(0);
    expect(result.output).toContain('bad.md');
    expect(result.output).toContain('category');
  });

  it('fails the build when the github link is missing', { timeout: 120_000 }, () => {
    const result = buildWithFile(
      'src/content/projects/nogithub.md',
      [
        '---',
        'name: nogithub',
        'pitch: A project without a GitHub link.',
        'category: java',
        'language: Java',
        'links:',
        '  docs: https://jwcarman.github.io/nogithub/',
        '---',
        '',
      ].join('\n'),
    );

    expect(result.status).not.toBe(0);
    expect(result.output).toContain('nogithub.md');
    expect(result.output).toContain('github');
  });

});

describe('writing content validation', () => {
  it('fails the build when a post names a project that does not exist', { timeout: 120_000 }, () => {
    const result = buildWithFile(
      'src/content/writing/badref/index.md',
      ['---', 'title: Bad reference', 'description: Names a missing project.', 'date: 2026-12-01', 'projects: [nosuchproject]', '---', '', 'Body.', ''].join('\n'),
    );

    expect(result.status).not.toBe(0);
    expect(result.output).toContain('nosuchproject');
  });

  it('fails the build when a post has no description', { timeout: 120_000 }, () => {
    const result = buildWithFile(
      'src/content/writing/nodesc/index.md',
      ['---', 'title: No description', 'date: 2026-12-01', '---', '', 'Body.', ''].join('\n'),
    );

    expect(result.status).not.toBe(0);
    expect(result.output).toContain('description');
  });
});
