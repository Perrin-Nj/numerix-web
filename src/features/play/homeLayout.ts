import type { StoryCard, World, WorldId } from '@/data/api/types';

/** Home length is bounded by these caps, whatever the account holds (spec 005 A). */
export const HOME_MAX_WORLDS = 4;
export const HOME_MAX_CARDS = 4;
export const HOME_MAX_MENU = 4;

/** At most 4 worlds, the last played one first; the rest sit behind the "all worlds" tile. */
export function pickHomeWorlds(worlds: World[], lastPlayed?: WorldId): World[] {
  const first = worlds.filter((w) => w.id === lastPlayed);
  return [...first, ...worlds.filter((w) => w.id !== lastPlayed)].slice(0, HOME_MAX_WORLDS);
}

// shortcut: client-side slice only; the server should cap recent_cards at 4 too.
export const capCards = (cards: StoryCard[]): StoryCard[] => cards.slice(0, HOME_MAX_CARDS);

export const capMenu = <T,>(tiles: T[]): T[] => tiles.slice(0, HOME_MAX_MENU);
