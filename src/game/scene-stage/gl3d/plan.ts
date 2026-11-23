// Pure binding of a ResolvedScene to a 3D plan: what to draw, no three.js. Reveal-only numbers are null until scene.revealed (spoiler-free question phase).
// A plan is null when the shape has no 3D picture: the caller then draws the 2.5D archetype of the same setting.
import type { ResolvedScene } from '../spec';
import { tokenOf, type Token } from './geo';

export type BayPlan =
  | { kind: 'tanks'; vals: number[]; capSmall: number; total: number | null; capBig: number | null }
  | { kind: 'tags'; token: Token; labels: string[]; win: number | null; rank: number[] | null }
  | { kind: 'share'; a: number; b: number; holders: number | null; left: number | null }
  | { kind: 'pile'; mode: 'add' | 'sub' | 'pile'; token: Token; a: number; b: number; packed: boolean; total: number | null }
  | { kind: 'track'; lo: number; hi: number; steps: number; labels: number[]; at: number; mark: number | null; gap: [number, number] | null; ans: number | null };

/** The 2.5D archetype that draws the same setting; the 3D scene falls back to it. */
export function fallbackOf(scene: ResolvedScene): string {
  const mode = scene.spec.setting.split(':')[1] ?? '';
  return mode === 'tags' ? 'espace.tag-row' : mode === 'gauge' ? 'espace.gauge' : mode === 'hop' ? 'espace.hop-line' : 'espace.room-count';
}

/** Bound numbers n0..n7 in order, the ones that exist. */
const nums = (s: ResolvedScene): number[] => Array.from({ length: 8 }, (_, k) => s.values[`n${k}`]).filter((v): v is number => v !== undefined);
/** The registered 3D archetype id of a plan: they share one host module, the id names the family for the gate and the API list. */
export const ARCHETYPE_OF: Record<BayPlan['kind'], string> = { tanks: 'espace.bay3d', tags: 'espace.bay3d', share: 'espace.bay3d', pile: 'espace.pile3d', track: 'espace.track3d' };

const niceMax = (v: number) => {
  const m = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return Math.ceil(v / (m / 2)) * (m / 2);
};
export const MAX_3D = 60;
export const PACK = 10;

/** Null when this scene shape has no 3D picture (the caller then draws the 2.5D archetype). */
export function bayPlan(scene: ResolvedScene): BayPlan | null {
  const [, mode = '', g = '', , x = ''] = scene.spec.setting.split(':');
  const R = scene.revealed;
  const N = nums(scene);
  if (mode === 'gauge' && x === 'bars') {
    const bars = (scene.visual?.data as { bars?: { value: number }[] } | undefined)?.bars ?? [];
    const vals = bars.map((b) => b.value).filter((v) => Number.isFinite(v) && v >= 0);
    if (vals.length < 1 || vals.length > 4) return null;
    const total = vals.reduce((s, v) => s + v, 0);
    return { kind: 'tanks', vals, capSmall: niceMax(Math.max(...vals)), total: R ? total : null, capBig: R ? niceMax(total) : null };
  }
  if (mode === 'tags') {
    const p = scene.visual?.kind === 'plates' ? (scene.visual.data as { t?: string[]; rank?: number[]; win?: number; pair?: string[] }) : null;
    if (!p?.t?.length || p.t.length > 6 || p.pair?.length) return null; // a match (pairs) has its own picture
    const win = p.win !== undefined && p.win >= 0 ? p.win : null;
    return { kind: 'tags', token: tokenOf(g), labels: p.t, win: R ? win : null, rank: R && win === null && p.rank?.length === p.t.length ? p.rank : null };
  }
  if (mode === 'share') {
    const [a, b] = N;
    if (!a || !b || a > MAX_3D || Math.floor(a / b) > 8) return null;
    const holders = Math.floor(a / b);
    return { kind: 'share', a, b, holders: R ? holders : null, left: R ? a - holders * b : null };
  }
  if (mode === 'add' || mode === 'sub' || mode === '') {
    const [a, b = 0] = N;
    if (!a || (mode !== '' && !b)) return null;
    const packed = mode === 'add' ? a + b > 36 : a > 30;
    const side = (n: number) => (packed ? Math.floor(n / PACK) + (n % PACK) : n);
    if (side(a) > 30 || side(b) > 30) return null;
    if (packed && Math.floor(Math.max(a, b) / PACK) > 8) return null;
    if (mode === 'sub' && (b >= a || packed)) return null;
    const total = mode === 'add' ? a + b : mode === 'sub' ? a - b : a;
    return { kind: 'pile', mode: mode === '' ? 'pile' : mode, token: tokenOf(g), a, b: mode === '' ? 0 : b, packed, total: R ? total : null };
  }
  if (mode === 'hop' && x === 'line') {
    const v = scene.visual?.data as { min?: number; max?: number; step?: number; labels?: number[]; arrow?: number } | undefined;
    if (v?.min === undefined || v.max === undefined || v.max <= v.min) return null;
    const { min, max } = v;
    const steps = v.step ? Math.round((max - min) / v.step) : 10;
    if (steps < 1 || steps > 40) return null;
    const mark = scene.values.n9 ?? v.arrow ?? (N.length === 1 ? N[0]! : null);
    const gap: [number, number] | null = mark === null && N.length >= 2 ? [N[0]!, N[1]!] : null;
    const at = mark ?? (gap ? (gap[0] + gap[1]) / 2 : min);
    return { kind: 'track', lo: min, hi: max, steps, labels: (v.labels ?? [min, max]).slice(0, 12), at, mark, gap, ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  return null;
}
