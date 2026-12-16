import { describe, expect, it } from 'vitest';
import type { CategoryId } from '../../src/lib/categories';
import { featuredProjects, groupProjects, type ProjectLike } from '../../src/lib/projects';

function project(name: string, category: CategoryId, extra: { featured?: boolean; sort?: number } = {}): ProjectLike {
  return { id: name, data: { name, category, featured: extra.featured ?? false, sort: extra.sort } };
}

describe('groupProjects', () => {
  it('returns groups in CATEGORIES order', () => {
    const result = groupProjects([project('codec', 'java'), project('who', 'spring-boot')]);

    expect(result.map((group) => group.category.id)).toEqual(['spring-boot', 'java']);
  });

  it('omits categories with no projects', () => {
    const result = groupProjects([project('nessy', 'agents')]);

    expect(result).toHaveLength(1);
    expect(result[0]?.category.heading).toBe('Agents & A2UI');
  });

  it('orders featured first, then sort ascending, then name', () => {
    const result = groupProjects([
      project('b', 'java'),
      project('a', 'java'),
      project('z', 'java', { featured: true }),
      project('m', 'java', { sort: 1 }),
    ]);

    expect(result[0]?.projects.map((p) => p.data.name)).toEqual(['z', 'm', 'a', 'b']);
  });

  it('is stable for equal keys', () => {
    const result = groupProjects([project('beta', 'java'), project('alpha', 'java')]);

    expect(result[0]?.projects.map((p) => p.data.name)).toEqual(['alpha', 'beta']);
  });
});

describe('featuredProjects', () => {
  it('returns only featured projects, by sort then name, across categories', () => {
    const result = featuredProjects([
      project('who', 'spring-boot', { featured: true, sort: 1 }),
      project('codec', 'java'),
      project('roux', 'app-foundations', { featured: true, sort: 1 }),
      project('nessy', 'agents', { featured: true }),
    ]);

    expect(result.map((entry) => entry.data.name)).toEqual(['roux', 'who', 'nessy']);
  });
});
