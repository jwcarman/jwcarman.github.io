import { describe, expect, it } from 'vitest';
import { llmsTxt, robotsTxt } from '../../src/lib/agents';
import { CATEGORIES } from '../../src/lib/categories';

const post = { id: 'the-fence', data: { title: 'The Fence', description: 'A drop in prompts means two things.', date: new Date('2026-12-16T14:40:00Z') } };
const who = {
  id: 'who',
  data: {
    name: 'who',
    pitch: 'Identity for Spring Boot',
    links: { github: 'https://github.com/jwcarman/who', docs: 'https://jwcarman.org/who/', llms: 'https://jwcarman.org/who/llms.txt' },
  },
};
const bare = { id: 'bulla', data: { name: 'bulla', pitch: 'Envelope encryption for Java', links: { github: 'https://github.com/jwcarman/bulla' } } };
const text = llmsTxt({
  site: 'https://jwcarman.org',
  tagline: 'I write about software.',
  posts: [post],
  groups: [
    { category: CATEGORIES[0], projects: [who] },
    { category: CATEGORIES[1], projects: [bare] },
  ],
});

describe('llmsTxt', () => {
  it('opens with the name and the tagline as a summary', () => {
    expect(text.startsWith('# James Carman\n\n> I write about software.\n')).toBe(true);
  });
  it('lists each post with its URL, description and date', () => {
    expect(text).toContain('## Writing\n\n- [The Fence](https://jwcarman.org/writing/the-fence/): A drop in prompts means two things. (December 16, 2026)\n');
  });
  it('lists projects under their category, linking docs, source and the project guide', () => {
    expect(text).toContain(
      '### Spring Boot\n\n- [who](https://jwcarman.org/who/): Identity for Spring Boot. Source: https://github.com/jwcarman/who. Guide for agents: https://jwcarman.org/who/llms.txt\n',
    );
  });
  it('links a project without docs to its source', () => {
    expect(text).toContain('### Java libraries\n\n- [bulla](https://github.com/jwcarman/bulla): Envelope encryption for Java.\n');
  });
  it('ends with the feed and the sitemap', () => {
    expect(text).toContain('## Optional\n\n- [Writing feed (RSS)](https://jwcarman.org/writing/rss.xml)\n- [Sitemap](https://jwcarman.org/sitemap-index.xml)\n');
  });
});

describe('robotsTxt', () => {
  it('lets every crawler in and points at the sitemap', () => {
    expect(robotsTxt('https://jwcarman.org')).toBe('User-agent: *\nAllow: /\n\nSitemap: https://jwcarman.org/sitemap-index.xml\n');
  });
});
