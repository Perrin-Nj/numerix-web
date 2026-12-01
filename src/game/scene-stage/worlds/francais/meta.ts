// Registry facts of the francais 3D archetype (it shares the 3D host chunk, see registry.ts).
import type { ArchetypeMeta } from '../../registry';

export const FRANCAIS_IDS = ['francais.lang3d'] as const;
export const FRANCAIS_META: Record<string, ArchetypeMeta> = {
  'francais.lang3d': { burst: { x: 0.5, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 1800 : 2800), fx: { shape: 'bubble', hues: [45, 20, 340] }, sky: '#f6dcb4', world: 'francais', can: [] },
};
