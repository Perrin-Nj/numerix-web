import type { ComponentType } from 'react';
import type { Locale, ResolvedScene } from './spec';

export type StagePhase = 'question' | 'ok' | 'ko';
export type ArchetypeProps = { scene: ResolvedScene; phase: StagePhase; locale: Locale };
export type ArchetypeModule = { default: ComponentType<ArchetypeProps> };

/** Static facts the stage needs before the chunk arrives: where the sparkles rise from (fractions of the stage) and the sky colour. */
export type ArchetypeMeta = {
  burst: { x: number; y: number };
  /** When the sparkles (ok) or fireflies (ko) start, in ms after the reveal begins, so they follow the story of the reveal instead of preceding it. */
  burstDelay: (s: ResolvedScene, phase: 'ok' | 'ko') => number;
  sky: string;
  world: 'echecs' | 'medecine' | 'espace';
};

/** Archetype id to lazy chunk. A new archetype adds one line here, one entry in META and one id in the API's seed/scene/archetypes.json. */
const LOADERS: Record<string, () => Promise<ArchetypeModule>> = {
  'echecs.board-row': () => import('./archetypes/board-row'),
  'medecine.dose-tray': () => import('./archetypes/dose-tray'),
  'espace.control-clock': () => import('./archetypes/control-clock'),
};

export const ARCHETYPE_META: Record<string, ArchetypeMeta> = {
  'echecs.board-row': { burst: { x: 0.5, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 1500 : 2200), sky: '#2b1d3a', world: 'echecs' },
  'medecine.dose-tray': { burst: { x: 0.62, y: 0.5 }, burstDelay: (s, p) => (p === 'ok' ? 700 + (s.values.left ?? 0) * 130 + 400 : 900 + (s.values.left ?? 0) * 220 + 500), sky: '#1f6f78', world: 'medecine' },
  'espace.control-clock': { burst: { x: 0.34, y: 0.45 }, burstDelay: (_s, p) => (p === 'ok' ? 700 : 1000), sky: '#101636', world: 'espace' },
};

export const ARCHETYPE_IDS: readonly string[] = Object.keys(LOADERS);

const cache = new Map<string, Promise<ArchetypeModule>>();
/** Loads (once) the chunk of an archetype. Also used to warm the next scene while the child reads the reveal. */
export function loadArchetype(id: string): Promise<ArchetypeModule> {
  const loader = LOADERS[id];
  if (!loader) return Promise.reject(new Error(`unknown scene archetype ${id}`));
  let p = cache.get(id);
  if (!p) {
    p = loader();
    cache.set(id, p);
    p.catch(() => cache.delete(id));
  }
  return p;
}

export function preloadScene(id: string | undefined | null): void {
  if (id && LOADERS[id]) void loadArchetype(id).catch(() => undefined);
}
