import { describe, expect, it } from 'vitest';
import { formatDate, includeFuturePosts, isVisible, newestFirst, postsAbout, readingMinutes, type PostLike } from '../../src/lib/writing';

function post(title: string, date: string, projects: string[] = []): PostLike {
  return { id: title, data: { title, date: new Date(date), projects: projects.map((id) => ({ id })) } };
}

const now = new Date('2026-12-16T12:00:00Z');

describe('isVisible', () => {
  it('shows past posts', () => {
    expect(isVisible(new Date('2026-12-15T00:00:00Z'), now, false)).toBe(true);
  });
  it('hides future posts', () => {
    expect(isVisible(new Date('2026-12-17T00:00:00Z'), now, false)).toBe(false);
  });
  it('shows future posts when asked to', () => {
    expect(isVisible(new Date('2026-12-17T00:00:00Z'), now, true)).toBe(true);
  });
  it('shows a post dated exactly now', () => {
    expect(isVisible(now, now, false)).toBe(true);
  });
});

describe('newestFirst', () => {
  it('orders by date, newest first', () => {
    const result = newestFirst([post('old', '2026-01-01'), post('new', '2026-12-01'), post('mid', '2026-06-01')]);
    expect(result.map((p) => p.data.title)).toEqual(['new', 'mid', 'old']);
  });
  it('puts the later of two posts on the same day first when they carry times', () => {
    const result = newestFirst([post('alpha', '2026-12-16T00:00:00Z'), post('zulu', '2026-12-16T12:00:00Z')]);
    expect(result.map((p) => p.data.title)).toEqual(['zulu', 'alpha']);
  });
  it('breaks date ties by title', () => {
    const result = newestFirst([post('beta', '2026-12-01'), post('alpha', '2026-12-01')]);
    expect(result.map((p) => p.data.title)).toEqual(['alpha', 'beta']);
  });
});

describe('postsAbout', () => {
  it('returns nothing for a project no post names', () => {
    expect(postsAbout([post('a', '2026-12-01', ['codec'])], 'who')).toEqual([]);
  });
  it('returns the first three posts naming the project', () => {
    const sorted = newestFirst([
      post('p1', '2026-12-04', ['who']),
      post('p2', '2026-12-03', ['who']),
      post('p3', '2026-12-02', ['who', 'codec']),
      post('p4', '2026-12-01', ['who']),
    ]);
    expect(postsAbout(sorted, 'who').map((p) => p.data.title)).toEqual(['p1', 'p2', 'p3']);
  });
});

describe('readingMinutes', () => {
  it('rounds up at 230 words a minute', () => {
    expect(readingMinutes(Array(460).fill('word').join(' '))).toBe(2);
  });
  it('is at least one minute', () => {
    expect(readingMinutes('word')).toBe(1);
  });
  it('ignores fenced code blocks', () => {
    const code = ['```java', Array(1000).fill('token').join(' '), '```'].join('\n');
    expect(readingMinutes(`word\n\n${code}`)).toBe(1);
  });
});

describe('formatDate', () => {
  it('formats a front-matter date as the same calendar day in any time zone', () => {
    expect(formatDate(new Date('2026-11-20'))).toBe('November 20, 2026');
  });
});

describe('includeFuturePosts', () => {
  it('includes future posts in the dev server so scheduled posts can be previewed', () => {
    expect(includeFuturePosts({ DEV: true })).toBe(true);
  });
  it('includes them when INCLUDE_FUTURE_POSTS is true', () => {
    expect(includeFuturePosts({ DEV: false, INCLUDE_FUTURE_POSTS: 'true' })).toBe(true);
  });
  it('leaves them out of a production build', () => {
    expect(includeFuturePosts({ DEV: false })).toBe(false);
  });
});
