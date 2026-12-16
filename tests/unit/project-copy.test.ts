import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(process.cwd(), 'src', 'content', 'projects');

describe('project cards', () => {
  it.each(readdirSync(DIR).filter((file) => file.endsWith('.md')))('%s uses no em or en dashes', (file) => {
    expect(readFileSync(join(DIR, file), 'utf8')).not.toMatch(/[–—]/);
  });
});
