// The echecs 3D scenes (one lazy chunk per world).
import type { Ctx } from './engine';
import { mountWith } from './mount-core';
import type { BayPlan } from './plan';
import { bars } from './scenes/bars';
import { board } from './scenes/board';
import { array } from './scenes/pile';
import { rect, values } from './scenes/values';
import { share, tags } from './scenes/bay';

function build(c: Ctx, p: BayPlan) {
  if (p.kind === 'bars') bars(c, p);
  else if (p.kind === 'board') board(c, p);
  else if (p.kind === 'array') array(c, p);
  else if (p.kind === 'values') values(c, p);
  else if (p.kind === 'rect') rect(c, p);
  else if (p.kind === 'share') share(c, p);
  else if (p.kind === 'tags') tags(c, p);
}
export const mountScene = mountWith(build);
