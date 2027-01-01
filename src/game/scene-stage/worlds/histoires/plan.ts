// The 3D plan of a histoires scene: pure data, no three.js. The route writes the layout parameters into spec.setting ("histoires:" + JSON, no numbers
// of the story in it: those are bound n0, n1... from the question text), this reads them back with the resolved values.
import type { Locale, ResolvedScene } from '../../spec';

/** A group of counted things: `c` units named by a bound value (n0...), each unit holding `u` things (default 1), drawn as `tok`. */
export type G = { c: string; u?: number | string; /** things in rows of ten even above ten (no trays) */ loose?: boolean; tok: string; /** trays of ten (a partial last tray carries its real count) */ tr?: boolean; /** a holder drawn behind the group */ hold?: string; /** big packs drawn as one holder each instead of every thing */ agg?: boolean; /** each unit sits in this holder (basket, net, loop, crate, tray) */ unit?: string; /** the colour tint of the group's holders */ tint?: string };
export type Params =
  | { k: 'join'; g: G[]; lay?: 'side' | 'depth' | 'ring'; dec?: string; /** the sum is drawn as a count along the packs (skip count) instead of a merge */ count?: boolean }
  | { k: 'take'; per?: string; unit?: string; c: string; d: string; tok: string; gone: 'ghost' | 'fly' | 'flip' | 'to'; to?: string; dec?: string; trays?: boolean; word?: boolean }
  | { k: 'grid'; r: string; m: string; tok: string; hold?: string; lay: 'rows' | 'cols' | 'groups'; dec?: string; tint?: string; pairs?: boolean }
  | { k: 'share'; t: string; h: string; tok: string; hold: string; dec?: string }
  | { k: 'seq'; terms: string[]; tok: string; lay: 'cols' | 'tri' | 'rows' | 'sq' | 'line' | 'baskets' | 'trays' | 'foot' | 'signs' | 'pat'; /** the hidden term is one of the terms ("?"), else it comes after them */ hidden?: number; /** ask the term of this rank, counted from 1 */ ask?: number; dec?: string; hold?: string; pat?: string[]; unit?: string; step?: string }
  | { k: 'perim'; shape: 'sq' | 'rect' | 'tri' | 'ell' | 'unk'; s: string[]; dec?: string; ask?: boolean }
  | { k: 'bar'; pos: string[]; neg?: string[]; unit: string }
  | { k: 'parts'; count?: string; per?: string; total?: string; extra?: string[]; unit: string; tok?: string }
  | { k: 'conv'; top: { n: string; w: string }[]; group: number; topTpl: string; botUnit: string; mid?: string }
  | { k: 'area'; shape: 'rect' | 'sq' | 'unk' | 'ell' | 'minus' | 'corner'; s: string[] }
  | { k: 'frac'; den: string; num: string; shape: 'ring' | 'strip' | 'things'; tok?: string; marks?: boolean }
  | { k: 'fracof'; total?: string; /** the amount held by the first coloured part (2/5 of the group is 18) */ part?: string; /** a second step: 1/den of the shaded things wear another token */ sub?: { den: string; tok: string }; den: string; segs: { num: string; col: string; of?: number }[]; tok: string; unit?: string }
  | { k: 'bt'; mode: 'mul' | 'div' | 'boxes'; n: string; v: string; tok: string; hold: string; unit?: string; sub?: string }
  | { k: 'comb'; kind: 'grid' | 'meal' | 'coins' | 'perm' | 'pairs' | 'dice'; a: string[]; b?: string[]; c?: string[] }
  | { k: 'est'; a: string; b: string; tok: string; op: 'add' | 'sub'; big?: boolean; dec?: string; hold?: string; unit?: string };

export type HistPlan = { kind: 'hist'; R: boolean; p: Params; n: Record<string, number>; ans: number | null; lang: Locale; /** the shown answer text of the reveal ("17", "≈ 70") */ shown: string | null };

/** a bound value, or a literal written "#2" (a pair is two) */
export const val = (p: { n: Record<string, number> }, k: string) => (k.startsWith('#') ? Number(k.slice(1)) : (p.n[k] ?? 0));
export const SETTING = 'histoires:';
export function histoiresPlan(scene: ResolvedScene, locale: Locale): HistPlan | null {
  if (!scene.spec.setting.startsWith(SETTING)) return null;
  let p: Params;
  try {
    p = JSON.parse(scene.spec.setting.slice(SETTING.length)) as Params;
  } catch {
    return null;
  }
  if (p.k === 'join') p = { ...p, g: p.g.map((g) => (typeof g.u === 'string' ? { ...g, u: scene.values[g.u] ?? 1 } : g)) };
  const ans = scene.revealed ? (scene.values.ans ?? (scene.shown ? (/\d/.test(scene.shown) ? Number(scene.shown.replace(/[^0-9.]/g, '')) : NaN) : NaN)) : null;
  return { kind: 'hist', R: scene.revealed, p, n: scene.values, ans: ans !== null && Number.isFinite(ans) ? ans : null, lang: locale, shown: scene.revealed ? (scene.shown ?? null) : null };
}
