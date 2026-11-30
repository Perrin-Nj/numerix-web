import type { ArchetypeMeta, ArchetypeModule } from '../../registry';

// Registry additions of the espace world: the 3D archetype ids (one shared host chunk) and their static facts. registry.ts spreads these two maps.
const host = () => import('../../gl3d/Host');
export const ESPACE_LOADERS: Record<string, () => Promise<ArchetypeModule>> = {
  'espace.bay3d': host,
  'espace.pile3d': host,
  'espace.track3d': host,
  'espace.clock3d': host,
  'espace.grid3d': host,
  'espace.wing3d': host,
  'espace.chain3d': host,
};
const fx = { shape: 'star', hues: [48, 200, 28] } as const;
// objects the 3D rooms can draw (the crew member is always there; the rocket stands on every surface pad; the station hull is in the exterior)
const CAN = ['rocket', 'star', 'planet', 'moon', 'astronaut', 'people', 'suit', 'panel', 'crate', 'station', 'satellite', 'comet', 'clock'] as const;
const meta = (): ArchetypeMeta => ({ burst: { x: 0.5, y: 0.45 }, burstDelay: (_s, p) => (p === 'ok' ? 1500 : 2800), fx, sky: '#0c1633', world: 'espace', can: CAN });
export const ESPACE_META: Record<string, ArchetypeMeta> = Object.fromEntries(Object.keys(ESPACE_LOADERS).map((id) => [id, meta()]));
