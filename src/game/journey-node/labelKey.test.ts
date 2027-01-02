import { describe, expect, it } from 'vitest';
import { nodeLabelKey, nodeStars } from './labelKey';

const q = { id: 'a', name: 'A', goal: 'g' };
describe('nodeLabelKey', () => {
  it('keeps today captions without track fields', () => {
    expect(nodeLabelKey({ state: 'locked' })).toBe('locked');
    expect(nodeLabelKey({ state: 'locked', locked_reason: 'grade' })).toBe('lockedGrade');
    expect(nodeLabelKey({ state: 'mastered', quest: q })).toBe('mastered');
    expect(nodeLabelKey({ state: 'available' })).toBe('available');
  });
  it('maps the quest track states', () => {
    expect(nodeLabelKey({ state: 'locked', locked_reason: 'previous_quest' })).toBe('lockedPrevious');
    expect(nodeLabelKey({ state: 'mastered', quest: { ...q, done_by_level: true } })).toBe('doneByLevel');
  });
});
describe('nodeStars', () => {
  it('prefers the quest stars and clamps', () => {
    expect(nodeStars({ level: 2, quest: { ...q, stars: 4 } })).toBe(4);
    expect(nodeStars({ level: 2, quest: q })).toBe(2);
    expect(nodeStars({ quest: { ...q, stars: 9 } })).toBe(5);
    expect(nodeStars({})).toBe(0);
  });
});
