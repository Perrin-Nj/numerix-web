// The medecine 3D scenes (one lazy chunk per world).
import type { Ctx } from './engine';
import { mountWith } from './mount-core';
import type { BayPlan } from './plan';
import { bars } from './scenes/bars';
import { board } from './scenes/board';

function build(c: Ctx, p: BayPlan) {
  if (p.kind === 'bars') bars(c, p);
  else if (p.kind === 'board') board(c, p);
}
export const mountScene = mountWith(build);
