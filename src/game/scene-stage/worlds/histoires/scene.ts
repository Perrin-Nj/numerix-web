// Draws a histoires plan: the family lays out the pieces, the stage animates them.
import type { Ctx } from '../../gl3d/engine';
import { join, take } from './families1';
import { grid, share } from './families2';
import { est, perim, seq } from './families3';
import type { HistPlan } from './plan';
import { stage, type Layout } from './stage';

export function layoutOf(p: HistPlan): Layout {
  const P = p.p;
  return P.k === 'join' ? join(p, P) : P.k === 'take' ? take(p, P) : P.k === 'grid' ? grid(p, P) : P.k === 'share' ? share(p, P) : P.k === 'seq' ? seq(p, P) : P.k === 'perim' ? perim(p, P) : est(p, P);
}
export const histScene = (c: Ctx, p: HistPlan) => stage(c, layoutOf(p), p.R);
