// The echecs 3D scenes (one lazy chunk per world).
import type { Ctx } from './engine';
import { mountWith } from './mount-core';
import type { BayPlan } from './plan';
import { bars } from './scenes/bars';
import { board } from './scenes/board';
import { chain } from './scenes/chain';
import { dice, mult, pairs, rect2, trays } from './scenes/echecs';
import { heapShare } from './scenes/story';
import { rect, values } from './scenes/values';
import { tags } from './scenes/bay';

function build(c: Ctx, p: BayPlan) {
  if (p.kind === 'bars') bars(c, p);
  else if (p.kind === 'board') board(c, p);
  else if (p.kind === 'array') trays(c, p);
  else if (p.kind === 'values') values(c, p);
  else if (p.kind === 'rect') (p.second ? rect2 : rect)(c, p);
  else if (p.kind === 'share') heapShare(c, p);
  else if (p.kind === 'tags') tags(c, p);
  else if (p.kind === 'chain') chain(c, p);
  else if (p.kind === 'dice') dice(c, p);
  else if (p.kind === 'pairs') pairs(c, p);
  else if (p.kind === 'mult') mult(c, p);
}
export const mountScene = mountWith(build);
