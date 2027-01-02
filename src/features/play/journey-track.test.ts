import { describe, expect, it } from 'vitest';
import type { JourneyNode } from '@/data/api/types';
import { trackView } from './journey-track';

const n = (id: string, state: JourneyNode['state'], grade?: number): JourneyNode => ({
  skill_id: 's' as JourneyNode['skill_id'],
  label: id,
  state,
  position: { row: 0, col: 0 },
  quest: { id, name: id, goal: '', grade },
});

describe('trackView', () => {
  it('is not a track without grades (flag off)', () => {
    const v = trackView([n('a', 'available'), n('b', 'locked')]);
    expect(v.track).toBe(false);
    expect(v.main).toHaveLength(2);
    expect(v.earlier).toHaveLength(0);
  });
  it('splits grade and earlier grades, current is first open', () => {
    const v = trackView([n('a', 'mastered', 3), n('b', 'in_progress', 3), n('c', 'locked', 3), n('x', 'mastered', 2)]);
    expect(v.track).toBe(true);
    expect(v.grade).toBe(3);
    expect(v.main.map((x) => x.label)).toEqual(['a', 'b', 'c']);
    expect(v.earlier.map((x) => x.label)).toEqual(['x']);
    expect(v.currentId).toBe('b');
  });
  it('has no current when the grade is done', () => {
    expect(trackView([n('a', 'mastered', 1)]).currentId).toBeNull();
  });
});
