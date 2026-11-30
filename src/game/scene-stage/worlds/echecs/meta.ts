// Registry facts of the echecs 3D archetypes (they share the 3D host chunk, see registry.ts).
import type { ArchetypeMeta } from '../../registry';

/** Objects every echecs archetype draws (pieces, people, chairs, tables, trophies, boards and the story things of glyphs.tsx). */
export const ECHECS_CAN = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king', 'person', 'board', 'chair', 'trophy', 'table', 'ribbon', 'rope', 'baguette', 'van', 'box', 'token', 'badge', 'die', 'team', 'carpet', 'set', 'sticker'] as const;
const fx = { shape: 'paper', hues: [48, 190, 340, 28] } as const;
export const ECHECS_META: ArchetypeMeta = { burst: { x: 0.45, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 2500 : 3900), fx, sky: '#9fc7e3', world: 'echecs', can: ECHECS_CAN };
