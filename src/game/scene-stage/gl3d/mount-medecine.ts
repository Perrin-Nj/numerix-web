// The medecine 3D scenes (one lazy chunk per world).
import type { Ctx } from './engine';
import { mountWith } from './mount-core';
import type { BayPlan } from './plan';
import { bars } from './scenes/bars';
import { board } from './scenes/board';
import { care } from './scenes/care';
import { tags } from './scenes/bay';
import { clock } from './scenes/clock';
import { vial } from './scenes/gauge';
import { array, pile } from './scenes/pile';
import { rect } from './scenes/values';
import { track } from './scenes/track';

function build(c: Ctx, p: BayPlan) {
  if (p.kind === 'care') care(c, p);
  else if (p.kind === 'bars') bars(c, p);
  else if (p.kind === 'board') board(c, p);
  else if (p.kind === 'tags') tags(c, p);
  else if (p.kind === 'array') array(c, p);
  else if (p.kind === 'rect') rect(c, p);
  else if (p.kind === 'track') track(c, p);
  else if (p.kind === 'clock') clock(c, p);
  else if (p.kind === 'vial') vial(c, p);
  else if (p.kind === 'pile') pile(c, p);
}
export const mountScene = mountWith(build);
