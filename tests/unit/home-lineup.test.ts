import { describe, expect, it } from 'vitest';
import { homeLineup } from '../../src/lib/writing';

const post = (id: string, day: number, kind: 'article' | 'note' = 'article') => ({
  id,
  data: { title: id, date: new Date(Date.UTC(2026, 11, day)), projects: [], kind },
});

describe('homeLineup', () => {
  it('leads with the newest article even when a note is newer', () => {
    const { lead, rest } = homeLineup([post('old', 1), post('article', 10), post('note', 12, 'note')]);
    expect(lead?.id).toBe('article');
    expect(rest.map((p) => p.id)).toEqual(['note', 'old']);
  });

  it('fills the row with the next three posts, articles and notes alike, newest first', () => {
    const { lead, rest } = homeLineup([
      post('a', 20),
      post('n1', 19, 'note'),
      post('b', 18),
      post('n2', 17, 'note'),
      post('c', 16),
    ]);
    expect(lead?.id).toBe('a');
    expect(rest.map((p) => p.id)).toEqual(['n1', 'b', 'n2']);
  });

  it('has no lead when there are only notes', () => {
    const { lead, rest } = homeLineup([post('n1', 2, 'note'), post('n2', 1, 'note')]);
    expect(lead).toBeUndefined();
    expect(rest.map((p) => p.id)).toEqual(['n1', 'n2']);
  });

  it('has nothing to show without posts', () => {
    expect(homeLineup([])).toEqual({ lead: undefined, rest: [] });
  });
});
