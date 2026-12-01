import type { SceneSource, SceneSpec } from './spec';

/** A routed question: its scene spec with the question text it binds to, in both languages. */
export type PilotScene = { id: string; world: 'echecs' | 'medecine' | 'espace' | 'histoires'; grade: number; spec: SceneSpec; fr: SceneSource; en: SceneSource };
