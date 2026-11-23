import type { ComponentType } from 'react';
import type { FxStyle } from './fx/Particles';
import type { Locale, ResolvedScene } from './spec';
import { ECHECS_LOADERS, ECHECS_META } from './worlds/echecs/meta';
import { ESPACE_LOADERS, ESPACE_META } from './worlds/espace';

export type StagePhase = 'question' | 'ok' | 'ko';
export type ArchetypeProps = { scene: ResolvedScene; phase: StagePhase; locale: Locale };
export type ArchetypeModule = { default: ComponentType<ArchetypeProps> };

/** Static facts the stage needs before the chunk arrives: where the sparkles rise from (fractions of the stage) and the sky colour. */
export type ArchetypeMeta = {
  burst: { x: number; y: number };
  /** When the sparkles (ok) or fireflies (ko) start, in ms after the reveal begins, so they follow the story of the reveal instead of preceding it. */
  burstDelay: (s: ResolvedScene, phase: 'ok' | 'ko') => number;
  /** Story-shaped burst: paper stars for chess, bubbles for the clinic, little stars for space. */
  fx: FxStyle;
  sky: string;
  world: 'echecs' | 'medecine' | 'espace';
  /** Story objects this archetype can draw (objects.ts ids): the gate fails a question that names an object outside this list. */
  can: readonly string[];
};

/** Archetype id to lazy chunk. A new archetype adds one line here, one entry in META and one id in the API's seed/scene/archetypes.json. */
const LOADERS: Record<string, () => Promise<ArchetypeModule>> = {
  'echecs.board-row': () => import('./archetypes/board-row'),
  'medecine.dose-vial': () => import('./archetypes/dose-vial'),
  'espace.control-clock': () => import('./archetypes/control-clock'),
  'medecine.clinic-clock': () => import('./archetypes/control-clock'),
  'echecs.grid-board': () => import('./archetypes/board'),
  'medecine.mat-grid': () => import('./archetypes/board'),
  'echecs.piece-bars': () => import('./archetypes/chart'),
  'medecine.shelf-chart': () => import('./archetypes/chart'),
  'espace.star-chart': () => import('./archetypes/chart'),
  'espace.sky-count': () => import('./archetypes/sky-count'),
  'echecs.group-by': () => import('./archetypes/group'),
  'medecine.group-by': () => import('./archetypes/group'),
  'espace.group-by': () => import('./archetypes/group'),
  ...ECHECS_LOADERS,
  'medecine.thermometer': () => import('./worlds/medecine/thermometer'),
  'medecine.scale': () => import('./worlds/medecine/scale'),
  'medecine.ruler': () => import('./worlds/medecine/ruler'),
  'medecine.group-tens': () => import('./worlds/medecine/group-tens'),
  'medecine.waiting-room': () => import('./worlds/medecine/waiting-room'),
  'medecine.card-row': () => import('./worlds/medecine/card-row'),
  'medecine.tile-floor': () => import('./worlds/medecine/tile-floor'),
  ...ESPACE_LOADERS,
};

export const ARCHETYPE_META: Record<string, ArchetypeMeta> = {
  'echecs.board-row': { burst: { x: 0.5, y: 0.55 }, burstDelay: (_s, p) => (p === 'ok' ? 1500 : 3000), fx: { shape: 'paper', hues: [48, 190, 340, 28] }, sky: '#9fc7e3', world: 'echecs', can: ['pawn', 'board', 'clock', 'trophy'] },
  'medecine.dose-vial': { burst: { x: 0.6, y: 0.45 }, burstDelay: (s, p) => (p === 'ok' ? 950 + (s.values.left ?? 0) * 420 + 300 : 1150 + (s.values.left ?? 0) * 600 + 400), fx: { shape: 'bubble', hues: [175, 190, 48] }, sky: '#bfe6dc', world: 'medecine', can: ['dog', 'cat', 'rabbit', 'drop', 'vial', 'box', 'treat'] },
  'espace.control-clock': { burst: { x: 0.4, y: 0.42 }, burstDelay: () => 700, fx: { shape: 'star', hues: [48, 200, 28] }, sky: '#8fb7e8', world: 'espace', can: ['clock', 'rocket', 'station', 'astronaut', 'people', 'suit'] },
};

const gridBurst = (fx: ArchetypeMeta['fx'], sky: string, world: ArchetypeMeta['world'], can: readonly string[]): ArchetypeMeta => ({ burst: { x: 0.5, y: 0.5 }, burstDelay: (_s, p) => (p === 'ok' ? 1400 : 2600), fx, sky, world, can });
const CHESS = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king', 'person', 'board', 'chair', 'trophy', 'clock'];
const BOXES = ['table', 'box', 'bag', 'crate'];
const CLINIC = ['dog', 'cat', 'rabbit', 'mouse', 'hamster', 'guinea', 'ferret', 'giraffe', 'plush', 'bandage', 'drop', 'box', 'glove', 'treat', 'kibble', 'bag', 'mat', 'clock', 'scale', 'vial'];
const SPACE = ['rocket', 'station', 'planet', 'star', 'moon', 'astronaut', 'comet', 'satellite', 'capsule', 'sun', 'clock', 'people', 'suit', 'panel', 'crate'];
const chessFx = { shape: 'paper', hues: [48, 190, 340, 28] } as const;
const clinicFx = { shape: 'bubble', hues: [175, 190, 48] } as const;
const spaceFx = { shape: 'star', hues: [48, 200, 28] } as const;
ARCHETYPE_META['medecine.clinic-clock'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', ['clock', 'dog']);
ARCHETYPE_META['echecs.grid-board'] = gridBurst(chessFx, '#9fc7e3', 'echecs', CHESS);
ARCHETYPE_META['echecs.piece-bars'] = gridBurst(chessFx, '#9fc7e3', 'echecs', CHESS);
ARCHETYPE_META['medecine.mat-grid'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', CLINIC);
ARCHETYPE_META['medecine.shelf-chart'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', CLINIC);
ARCHETYPE_META['espace.star-grid'] = gridBurst(spaceFx, '#0c1633', 'espace', SPACE);
ARCHETYPE_META['espace.star-chart'] = gridBurst(spaceFx, '#0c1633', 'espace', SPACE);
ARCHETYPE_META['echecs.group-by'] = gridBurst(chessFx, '#9fc7e3', 'echecs', [...CHESS, ...BOXES]);
ARCHETYPE_META['medecine.group-by'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', [...CLINIC, ...BOXES]);
ARCHETYPE_META['espace.group-by'] = gridBurst(spaceFx, '#0c1633', 'espace', [...SPACE, ...BOXES]);
const MEDX = ['dog', 'cat', 'rabbit', 'mouse', 'hamster', 'guinea', 'ferret', 'giraffe', 'plush', 'clock', 'scale', 'vial', 'box', 'bag', 'glove'];
ARCHETYPE_META['medecine.thermometer'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', MEDX);
ARCHETYPE_META['medecine.scale'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', MEDX);
ARCHETYPE_META['medecine.group-tens'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', [...MEDX, 'bandage', 'treat', 'kibble', 'drop', 'mat']);
ARCHETYPE_META['medecine.waiting-room'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', MEDX);
ARCHETYPE_META['medecine.card-row'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', CLINIC);
ARCHETYPE_META['medecine.tile-floor'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', [...MEDX, 'mat']);
ARCHETYPE_META['medecine.ruler'] = gridBurst(clinicFx, '#bfe6dc', 'medecine', MEDX);
ARCHETYPE_META['espace.sky-count'] = gridBurst(spaceFx, '#0c1633', 'espace', SPACE);

Object.assign(ARCHETYPE_META, ECHECS_META);
Object.assign(ARCHETYPE_META, ESPACE_META);
// 3D archetypes of echecs and medecine: they share the 3D host and the facts of the 2.5D archetype they replace (objects they can draw, sky, fx)
const G3D: Record<string, string> = { 'echecs.board3d': 'echecs.hall-groups', 'echecs.bars3d': 'echecs.hall-groups', 'medecine.board3d': 'medecine.mat-grid', 'medecine.bars3d': 'medecine.shelf-chart', 'echecs.array3d': 'echecs.hall-groups', 'echecs.bay3d': 'echecs.hall-groups', 'echecs.rect3d': 'echecs.hall-groups', 'medecine.bay3d': 'medecine.group-by', 'medecine.rect3d': 'medecine.mat-grid', 'medecine.array3d': 'medecine.group-by' };
for (const [id, like] of Object.entries(G3D)) {
  LOADERS[id] = () => import('./gl3d/Host');
  ARCHETYPE_META[id] = ARCHETYPE_META[like]!;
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
