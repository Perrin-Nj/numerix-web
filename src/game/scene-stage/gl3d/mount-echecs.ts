// The echecs 3D scenes (one lazy chunk per world).
import type { Ctx } from './engine';
import { mountWith } from './mount-core';
import type { BayPlan } from './plan';
import { bars } from './scenes/bars';
import { chain } from './scenes/chain';
import { chessBoard, combos, countRows, lineup, sharing, staircase, dice, ribbon, figures, mult, pairs, trays, traysLegacy } from './scenes/echecs';
import { heapShare } from './scenes/story';
import { values } from './scenes/values';
import { tags } from './scenes/bay';

function build(c: Ctx, p: BayPlan) {
  if (p.kind === 'bars' && p.style === 'stairs') staircase(c, p);
  else if (p.kind === 'bars') (p.style === 'stack' || p.style === 'stairs') && p.items.every((i) => i.v <= 40) && (p.next ?? 0) <= 60 ? countRows(c, p) : bars(c, p);
  else if (p.kind === 'board') chessBoard(c, p);
  else if (p.kind === 'array') (p.legacy ? traysLegacy : trays)(c, p);
  else if (p.kind === 'values') values(c, p);
  else if (p.kind === 'rect') figures(c, p);
  else if (p.kind === 'share') (p.club ? sharing : heapShare)(c, p);
  else if (p.kind === 'tags') (p.tokens && !p.compact && !p.right && !p.pair && p.labels.length <= 6 ? lineup : tags)(c, p);
  else if (p.kind === 'chain') chain(c, p);
  else if (p.kind === 'dice') dice(c, p);
  else if (p.kind === 'combos') combos(c, p);
  else if (p.kind === 'ribbon') ribbon(c, p);
  else if (p.kind === 'pairs') pairs(c, p);
  else if (p.kind === 'mult') mult(c, p);
}
export const mountScene = mountWith(build);
