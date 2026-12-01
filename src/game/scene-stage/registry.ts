import type { ComponentType } from 'react';
import type { FxStyle } from './fx/Particles';
import type { Locale, ResolvedScene } from './spec';
import { ECHECS_META } from './worlds/echecs/meta';
import { ESPACE_LOADERS, ESPACE_META } from './worlds/espace';
import { HISTOIRES_IDS, HISTOIRES_META } from './worlds/histoires/meta';
import { MEDECINE_IDS, MEDECINE_META } from './worlds/medecine/meta';

export type StagePhase = 'question' | 'ok' | 'ko';
export type ArchetypeProps = { scene: ResolvedScene; phase: StagePhase; locale: Locale };
export type ArchetypeModule = { default: ComponentType<ArchetypeProps> };

/** Static facts the stage needs before the chunk arrives: where the sparkles rise from (fractions of the stage) and the sky colour. */
export type ArchetypeMeta = {
  burst: { x: number; y: number };
  /** When the sparkles (ok) or fireflies (ko) start, in ms after the reveal begins, so they follow the story of the reveal instead of preceding it. */
  burstDelay: (s: ResolvedScene, phase: 'ok' | 'ko') => number;
  /** Story-shaped burst: paper stars for chess, little stars for space. */
  fx: FxStyle;
  sky: string;
  world: 'echecs' | 'medecine' | 'espace' | 'histoires';
  /** Story objects this archetype can draw (objects.ts ids): the gate fails a question that names an object outside this list. */
  can: readonly string[];
};

/**
 * Archetype id to lazy chunk. Only 3D archetypes exist: every id loads the one 3D host. The old 2.5D layered archetypes were archived
 * (git tag archive/2d-scenes-v1.6.0, docs/archive/2D_SCENES.md): an id that is not here has no scene, the play screen shows the plain layout.
 */
const LOADERS: Record<string, () => Promise<ArchetypeModule>> = { ...ESPACE_LOADERS };
export const ARCHETYPE_META: Record<string, ArchetypeMeta> = { ...ESPACE_META, ...MEDECINE_META, ...HISTOIRES_META };
for (const id of [...MEDECINE_IDS, ...HISTOIRES_IDS, 'echecs.board3d', 'echecs.bars3d', 'echecs.array3d', 'echecs.bay3d', 'echecs.rect3d']) {
  LOADERS[id] = () => import('./gl3d/Host');
  ARCHETYPE_META[id] ??= ECHECS_META;
}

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
