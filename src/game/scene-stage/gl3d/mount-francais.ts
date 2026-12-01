// The francais 3D scenes (one lazy chunk per world).
import { mountWith } from './mount-core';
import { buildLang } from '../worlds/francais/scenes';
import type { BayPlan } from './plan';

export const mountScene = mountWith((c, p: BayPlan) => {
  if (p.kind === 'lang') buildLang(c, p);
});
