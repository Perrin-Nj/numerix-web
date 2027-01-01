// Draws a histoires plan: the family lays out the pieces, the stage animates them.
import type { Ctx } from '../../gl3d/engine';
import { join, take } from './families1';
import { grid, share } from './families2';
import { est, perim, seq } from './families3';
import { conv, parts, tape } from './families4';
import { area, bt, comb, frac, fracof } from './families5';
import type { HistPlan } from './plan';
import { stage, type Layout } from './stage';

export function layoutOf(p: HistPlan): Layout {
  const P = p.p;
  return P.k === 'join' ? join(p, P) : P.k === 'take' ? take(p, P) : P.k === 'grid' ? grid(p, P) : P.k === 'share' ? share(p, P) : P.k === 'seq' ? seq(p, P) : P.k === 'perim' ? perim(p, P) : P.k === 'bar' ? tape(p, P) : P.k === 'parts' ? parts(p, P) : P.k === 'conv' ? conv(p, P) : P.k === 'area' ? area(p, P) : P.k === 'frac' ? frac(p, P) : P.k === 'fracof' ? fracof(p, P) : P.k === 'bt' ? bt(p, P) : P.k === 'comb' ? comb(p, P) : est(p, P);
}
export const histScene = (c: Ctx, p: HistPlan) => stage(c, layoutOf(p), p.R);
