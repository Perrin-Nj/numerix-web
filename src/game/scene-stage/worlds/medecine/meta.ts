// Registry facts of the medecine 3D archetypes (they share the 3D host chunk, see registry.ts).
import type { ArchetypeMeta } from '../../registry';

const CLINIC = ['dog', 'cat', 'rabbit', 'mouse', 'hamster', 'guinea', 'ferret', 'giraffe', 'plush', 'bandage', 'drop', 'box', 'glove', 'treat', 'kibble', 'bag', 'mat', 'clock', 'scale', 'vial'];
const BOXES = ['table', 'box', 'bag', 'crate'];
const fx = { shape: 'bubble', hues: [175, 190, 48] } as const;
const meta = (can: readonly string[]): ArchetypeMeta => ({ burst: { x: 0.5, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 1400 : 2600), fx, sky: '#bfe6dc', world: 'medecine', can });
export const MEDECINE_IDS = ['medecine.board3d', 'medecine.bars3d', 'medecine.array3d', 'medecine.bay3d', 'medecine.rect3d'] as const;
export const MEDECINE_META: Record<string, ArchetypeMeta> = {
  'medecine.board3d': meta(CLINIC),
  'medecine.bars3d': meta(CLINIC),
  'medecine.rect3d': meta(CLINIC),
  'medecine.bay3d': meta([...CLINIC, ...BOXES]),
  'medecine.array3d': meta([...CLINIC, ...BOXES]),
};
