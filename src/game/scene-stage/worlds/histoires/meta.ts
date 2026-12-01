// Registry facts of the histoires 3D archetype (it shares the 3D host chunk, see registry.ts).
import type { ArchetypeMeta } from '../../registry';

export const HISTOIRES_IDS = ['histoires.story3d'] as const;
export const HISTOIRES_META: Record<string, ArchetypeMeta> = {
  'histoires.story3d': { burst: { x: 0.5, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 1400 : 2600), fx: { shape: 'star', hues: [38, 48, 20] }, sky: '#f6d9a0', world: 'histoires', can: [] },
};
