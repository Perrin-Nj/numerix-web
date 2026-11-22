// Registry entries of the echecs archetypes (lazy chunks and static facts). registry.ts spreads these in; nothing else of the registry changes.
import type { ArchetypeMeta, ArchetypeModule } from '../../registry';

export const ECHECS_LOADERS: Record<string, () => Promise<ArchetypeModule>> = {
  'echecs.perimeter-grid': () => import('./archetypes/perimeter-grid'),
  'echecs.hall-groups': () => import('./archetypes/hall-groups'),
  'echecs.compare-take': () => import('./archetypes/compare-take'),
  'echecs.order-cards': () => import('./archetypes/order-cards'),
  'echecs.combo': () => import('./archetypes/combo'),
  'echecs.stairs': () => import('./archetypes/stairs'),
  'echecs.chess-board': () => import('./archetypes/chess-board'),
};

/** Objects every echecs archetype draws (pieces, people, chairs, tables, trophies, boards and the story things of glyphs.tsx). */
export const ECHECS_CAN = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king', 'person', 'board', 'chair', 'trophy', 'table', 'ribbon', 'rope', 'baguette', 'van', 'box', 'token', 'badge', 'die', 'team', 'carpet', 'set', 'sticker'] as const;
const fx = { shape: 'paper', hues: [48, 190, 340, 28] } as const;
const at = (burstDelay: number): ArchetypeMeta => ({ burst: { x: 0.45, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? burstDelay : burstDelay + 1400), fx, sky: '#9fc7e3', world: 'echecs', can: ECHECS_CAN });
export const ECHECS_META: Record<string, ArchetypeMeta> = {
  'echecs.perimeter-grid': at(3300),
  'echecs.hall-groups': at(2500),
  'echecs.compare-take': at(2300),
  'echecs.order-cards': at(1800),
  'echecs.combo': at(3600),
  'echecs.stairs': at(2800),
  'echecs.chess-board': at(2600),
};
