import { describe, expect, it } from 'vitest';
import { gradeServed, nextGrade } from './grades';
import type { World } from '@/data/api/types';

const w = (ready: boolean | undefined, grade_max: number | undefined) => ({ ready, grade_max }) as World;

describe('gradeServed', () => {
  it('grades 1-4 are always offered, even with no worlds', () => {
    for (const g of [1, 2, 3, 4]) expect(gradeServed(g, undefined)).toBe(true);
  });
  it('5 and 6 are disabled when no ready world serves them', () => {
    const worlds = [w(true, 4), w(false, 6), w(undefined, 6)];
    expect(gradeServed(5, worlds)).toBe(false);
    expect(gradeServed(6, worlds)).toBe(false);
    expect(gradeServed(5, undefined)).toBe(false);
  });
  it('enabled when a ready world serves them', () => {
    const worlds = [w(true, 5), w(true, 4)];
    expect(gradeServed(5, worlds)).toBe(true);
    expect(gradeServed(6, worlds)).toBe(false);
    expect(gradeServed(6, [w(true, 6)])).toBe(true);
  });
});

describe('nextGrade', () => {
  it('grade 4 child is not promotable to 5 until served', () => {
    expect(nextGrade(4, [w(true, 4)])).toBeNull();
    expect(nextGrade(4, [w(true, 5)])).toBe(5);
  });
  it('grades below 4 promote freely', () => {
    expect(nextGrade(2, [])).toBe(3);
  });
  it('hidden at grade 6', () => {
    expect(nextGrade(6, [w(true, 6)])).toBeNull();
  });
});
