import { describe, expect, it } from 'vitest';
import { legalArrow, legalMove, movesAreLegal, pathOf } from './legal';

const b = { cols: 8, rows: 8 };
describe('legalMove', () => {
  it('pawn goes forward in its file only', () => {
    expect(legalMove('pawn', { x: 2, y: 2 }, { x: 2, y: 3 }, b)).toBe(true);
    expect(legalMove('pawn', { x: 2, y: 3 }, { x: 2, y: 2 }, b)).toBe(false);
    expect(legalMove('pawn', { x: 2, y: 2 }, { x: 3, y: 3 }, b)).toBe(false);
  });
  it('knight: L only, elbow on a corner of the L', () => {
    expect(legalMove('knight', { x: 2, y: 1 }, { x: 3, y: 3 }, b)).toBe(true);
    expect(legalMove('knight', { x: 2, y: 1 }, { x: 2, y: 3 }, b)).toBe(false);
    expect(legalArrow('knight', { x: 2, y: 1 }, { x: 3, y: 3 }, b, { x: 2, y: 3 })).toBe(true);
    expect(legalArrow('knight', { x: 2, y: 1 }, { x: 3, y: 3 }, b, { x: 4, y: 4 })).toBe(false);
  });
  it('bishop diagonal, rook straight, queen both, king one step', () => {
    expect(legalMove('bishop', { x: 3, y: 1 }, { x: 6, y: 4 }, b)).toBe(true);
    expect(legalMove('bishop', { x: 3, y: 1 }, { x: 6, y: 3 }, b)).toBe(false);
    expect(legalMove('rook', { x: 1, y: 1 }, { x: 5, y: 1 }, b)).toBe(true);
    expect(legalMove('rook', { x: 1, y: 1 }, { x: 5, y: 2 }, b)).toBe(false);
    expect(legalMove('queen', { x: 1, y: 1 }, { x: 4, y: 4 }, b)).toBe(true);
    expect(legalMove('queen', { x: 1, y: 1 }, { x: 3, y: 4 }, b)).toBe(false);
    expect(legalMove('king', { x: 4, y: 4 }, { x: 5, y: 5 }, b)).toBe(true);
    expect(legalMove('king', { x: 4, y: 4 }, { x: 6, y: 4 }, b)).toBe(false);
  });
  it('stays on the board', () => expect(legalMove('rook', { x: 1, y: 1 }, { x: 9, y: 1 }, b)).toBe(false));
});

describe('movesAreLegal and pathOf', () => {
  const knight = { cols: 4, rows: 4, cells: [{ x: 2, y: 1, label: { fr: 'img:chess-knight' } }], after: { arrows: [{ from: { x: 2, y: 1 }, to: { x: 3, y: 3 }, via: { x: 2, y: 3 } }] } };
  it('parcours.007: knight b1 goes up two then right one to c3', () => {
    expect(movesAreLegal(knight)).toBe(true);
    expect(pathOf(knight)!.pts).toEqual([{ x: 2, y: 1 }, { x: 2, y: 3 }, { x: 3, y: 3 }]);
  });
  it('refuses an illegal drawn move', () => {
    const bad = { ...knight, after: { arrows: [{ from: { x: 2, y: 1 }, to: { x: 3, y: 4 } }] } };
    expect(movesAreLegal(bad)).toBe(false);
    expect(movesAreLegal({ ...knight, cells: [{ x: 2, y: 1, label: { fr: 'img:chess-rook' } }], after: { arrows: [{ from: { x: 2, y: 1 }, to: { x: 3, y: 3 } }] } })).toBe(false);
  });
});
