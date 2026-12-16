import { describe, expect, it } from 'vitest';
import { ogTitleSize, renderOgImage } from '../../src/lib/og-image';

describe('ogTitleSize', () => {
  it('sets a short title large', () => {
    expect(ogTitleSize('The Harness Is the Fence')).toBe(84);
  });
  it('steps down for a longer title', () => {
    expect(ogTitleSize('bulla 0.3.3: sweep again before you drop an old key')).toBe(68);
  });
  it('steps down again for a very long title', () => {
    expect(ogTitleSize('x'.repeat(90))).toBe(56);
  });
});

describe('renderOgImage', () => {
  it('renders a 1200 by 630 PNG', async () => {
    const png = await renderOgImage({ title: 'The Harness Is the Fence', date: new Date('2026-12-16T12:00:00Z'), minutes: 15 });
    expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
