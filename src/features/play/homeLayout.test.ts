import { describe, expect, it } from 'vitest';
import { capCards, capMenu, pickHomeWorlds, HOME_MAX_CARDS, HOME_MAX_MENU, HOME_MAX_WORLDS } from './homeLayout';
import type { StoryCard, World, WorldId } from '@/data/api/types';

const world = (id: string) => ({ id }) as unknown as World;
const card = (id: string) => ({ id }) as unknown as StoryCard;

describe('home length bounds', () => {
  it('never shows more than 4 worlds, whatever the count', () => {
    for (const n of [0, 1, 4, 12, 50]) {
      expect(pickHomeWorlds(Array.from({ length: n }, (_, i) => world(`w${i}`))).length).toBe(Math.min(n, HOME_MAX_WORLDS));
    }
  });
  it('puts the last played world first, even from far down the list', () => {
    const ws = Array.from({ length: 12 }, (_, i) => world(`w${i}`));
    const r = pickHomeWorlds(ws, 'w9' as WorldId);
    expect(r[0].id).toBe('w9');
    expect(r.map((w) => w.id)).toEqual(['w9', 'w0', 'w1', 'w2']);
  });
  it('keeps list order when the last played world is unknown', () => {
    expect(pickHomeWorlds([world('a'), world('b')], 'zz' as WorldId).map((w) => w.id)).toEqual(['a', 'b']);
  });
  it('caps cards at 4 and the menu at 4', () => {
    expect(capCards(Array.from({ length: 200 }, (_, i) => card(`c${i}`))).length).toBe(HOME_MAX_CARDS);
    expect(capMenu([1, 2, 3, 4, 5, 6]).length).toBe(HOME_MAX_MENU);
  });
});
