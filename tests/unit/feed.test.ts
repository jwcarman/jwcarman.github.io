import { describe, expect, it } from 'vitest';
import { absolutizeUrls } from '../../src/lib/feed';

const site = new URL('https://jwcarman.org');

describe('absolutizeUrls', () => {
  it('makes root-relative links and image sources absolute', () => {
    expect(absolutizeUrls('<a href="/projects/#who">who</a><img src="/_astro/pic.png">', site)).toBe(
      '<a href="https://jwcarman.org/projects/#who">who</a><img src="https://jwcarman.org/_astro/pic.png">',
    );
  });
  it('leaves absolute and protocol-relative URLs alone', () => {
    const html = '<a href="https://github.com/jwcarman">x</a><img src="//cdn.example/a.png">';
    expect(absolutizeUrls(html, site)).toBe(html);
  });
});
