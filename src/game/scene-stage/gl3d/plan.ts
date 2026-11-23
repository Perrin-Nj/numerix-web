// Pure binding of a ResolvedScene to a 3D plan: what to draw, no three.js. Reveal-only numbers are null until scene.revealed (spoiler-free question phase).
// A plan is null when the shape has no 3D picture: the caller then draws the 2.5D archetype of the same setting.
import type { ResolvedScene } from '../spec';
import { tokenOf, type Token } from './geo';

export type BayPlan =
  | { kind: 'tanks'; vals: number[]; capSmall: number; total: number | null; capBig: number | null }
  | { kind: 'tags'; token: Token; labels: string[]; win: number | null; rank: number[] | null; pair: string[] | null }
  | { kind: 'share'; a: number; b: number; holders: number | null; left: number | null }
  | { kind: 'pile'; mode: 'add' | 'sub' | 'pile'; token: Token; a: number; b: number; packed: boolean; total: number | null }
  | { kind: 'gauge'; mode: 'add' | 'sub' | 'steps' | 'two' | 'cmp'; a: number; b: number; c: number; cap: number; end: number | null; label: string | null }
  | { kind: 'wing'; dims: { rows: number; cols: number }[]; broken: number; total: number | null }
  | { kind: 'chain'; token: Token; vals: number[]; next: number | null; rule: boolean }
  | { kind: 'grid'; mode: 'path' | 'count' | 'ring'; cols: number; rows: number; cells: { x: number; y: number; label: string }[]; sel: number[]; target: number | null; ans: number | null }
  | { kind: 'clock'; hour: number; minute: number; rockets: number }
  | { kind: 'track'; lo: number; hi: number; steps: number; labels: number[]; at: number; mark: number | null; gap: [number, number] | null; ans: number | null };

/** The 2.5D archetype that draws the same setting; the 3D scene falls back to it. */
export function fallbackOf(scene: ResolvedScene): string {
  if (scene.spec.setting.startsWith('espace-clock-')) return 'espace.control-clock';
  const mode = scene.spec.setting.split(':')[1] ?? '';
  return mode === 'tags' ? 'espace.tag-row' : mode === 'gauge' ? 'espace.gauge' : mode === 'hop' ? 'espace.hop-line' : mode === 'grid' ? 'espace.star-grid' : mode === 'wing' ? 'espace.panel-wing' : mode === 'chain' ? 'espace.chain' : 'espace.room-count';
}

/** Bound numbers n0..n7 in order, the ones that exist. */
const nums = (s: ResolvedScene): number[] => Array.from({ length: 8 }, (_, k) => s.values[`n${k}`]).filter((v): v is number => v !== undefined);
/** The registered 3D archetype id of a plan: they share one host module, the id names the family for the gate and the API list. */
export const ARCHETYPE_OF: Record<BayPlan['kind'], string> = { tanks: 'espace.bay3d', tags: 'espace.bay3d', share: 'espace.bay3d', pile: 'espace.pile3d', track: 'espace.track3d', clock: 'espace.clock3d', grid: 'espace.grid3d', chain: 'espace.chain3d', gauge: 'espace.bay3d', wing: 'espace.wing3d' };

/** The next term of a constant step, a constant whole ratio, or a step that grows by one; null when the numbers show no such rule. */
export function nextOf(a: number[]): number | null {
  if (a.length < 3) return null;
  const d = a.slice(1).map((x, k) => x - a[k]!);
  if (d.every((x) => x === d[0])) return a[a.length - 1]! + d[0]!;
  const r = a.slice(1).map((x, k) => x / a[k]!);
  if (r.every((x) => x === r[0]) && Number.isInteger(r[0]!)) return a[a.length - 1]! * r[0]!;
  const dd = d.slice(1).map((x, k) => x - d[k]!);
  if (dd.every((x) => x === dd[0])) return a[a.length - 1]! + d[d.length - 1]! + dd[0]!;
  return null;
}
const niceMax = (v: number) => {
  const m = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return Math.ceil(v / (m / 2)) * (m / 2);
};
export const MAX_3D = 60;
export const PACK = 10;

/** Null when this scene shape has no 3D picture (the caller then draws the 2.5D archetype). */
export function bayPlan(scene: ResolvedScene, locale: 'fr' | 'en' = 'fr'): BayPlan | null {
  const [, mode = '', g = '', , x = ''] = scene.spec.setting.split(':');
  const R = scene.revealed;
  const N = nums(scene);
  if (scene.spec.setting.startsWith('espace-clock-')) {
    if (scene.spec.setting !== 'espace-clock-pad') return null; // approach and docked views draw the station: the 2.5D scene keeps them
    const { hour, minute = 0, rockets = 1 } = scene.values;
    return hour === undefined ? null : { kind: 'clock', hour, minute, rockets: Math.max(1, Math.min(6, rockets)) };
  }
  if (mode === 'grid') {
    const [gm = '', ...rest] = x.split('.');
    if (gm !== 'path' && gm !== 'count' && gm !== 'ring') return null; // rover and panels keep their 2.5D scene
    const cols = scene.values.cols;
    const rows = scene.values.rows;
    const cells = ((scene.visual?.data as { cells?: { x: number; y: number; label?: { fr?: string; en?: string } }[] } | undefined)?.cells ?? []).slice(0, 12).map((c) => ({ x: c.x, y: c.y, label: c.label?.[locale] ?? '' }));
    if (!cols || !rows || cols > 6 || rows > 6 || !cells.length || cells.some((c) => c.x < 1 || c.y < 1 || c.x > cols || c.y > rows)) return null;
    const sel = rest.map(Number).filter((k) => Number.isInteger(k) && k >= 0 && k < cells.length);
    if (!sel.length || (gm === 'path' && sel.length < 2)) return null;
    // "which square is it": the asked cell stays a "?" until the reveal
    return { kind: 'grid', mode: gm, cols, rows, cells, sel: R ? sel : [], target: gm === 'ring' && !R ? sel[0]! : null, ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  if (mode === 'gauge' && (x === 'add' || x === 'sub' || x === 'steps' || x === 'two' || x === 'cmp')) {
    const [a, b, c = 0] = N;
    if (!a || !b || (x === 'steps' && !c)) return null;
    const end = x === 'add' || x === 'two' ? a + b : x === 'steps' ? a - b + c : x === 'sub' ? a - b : Math.abs(a - b);
    if (end < 0) return null;
    const cap = niceMax(x === 'cmp' ? Math.max(a, b) : Math.max(a, a + b, x === 'steps' ? a - b + c : 0, x === 'steps' ? a + c : 0));
    return { kind: 'gauge', mode: x, a, b, c, cap, end: R ? end : null, label: R ? (scene.shown?.startsWith('≈') ? scene.shown : `${end} L`) : null };
  }
  if (mode === 'chain' && (x === 'next' || x === 'rule')) {
    if (N.length < 3 || N.length > 6) return null;
    const next = nextOf(N);
    if (next === null) return null;
    return { kind: 'chain', token: tokenOf(g), vals: N, next: R ? next : null, rule: x === 'rule' };
  }
  if (mode === 'wing') {
    const [n0 = 0, n1 = 0, n2 = 0, n3 = 0] = N;
    if (x.endsWith('-sat')) return null;
    const dims = x === 'mixed' ? [{ rows: n0, cols: n1 }, { rows: n2, cols: n3 }] : x === 'wings' ? Array.from({ length: n0 }, () => ({ rows: n1, cols: n2 })) : x === 'one' || x === 'broken' ? [{ rows: n0, cols: n1 }] : null;
    if (!dims || dims.length > 3 || dims.some((d) => d.rows < 1 || d.cols < 1 || d.rows > 11 || d.cols > 9)) return null;
    const broken = x === 'broken' ? n2 : 0;
    const total = dims.reduce((sum, d) => sum + d.rows * d.cols, 0) - broken;
    return { kind: 'wing', dims, broken, total: R ? total : null };
  }
  if (mode === 'gauge' && x === 'bars') {
    const bars = (scene.visual?.data as { bars?: { value: number }[] } | undefined)?.bars ?? [];
    const vals = bars.map((b) => b.value).filter((v) => Number.isFinite(v) && v >= 0);
    if (vals.length < 1 || vals.length > 4) return null;
    const total = vals.reduce((s, v) => s + v, 0);
    return { kind: 'tanks', vals, capSmall: niceMax(Math.max(...vals)), total: R ? total : null, capBig: R ? niceMax(total) : null };
  }
  if (mode === 'tags') {
    const p = scene.visual?.kind === 'plates' ? (scene.visual.data as { t?: string[]; rank?: number[]; win?: number; pair?: string[] }) : null;
    if (!p?.t?.length || p.t.length > 6) return null;
    const win = p.win !== undefined && p.win >= 0 ? p.win : null;
    return { kind: 'tags', token: tokenOf(g), labels: p.t, win: R ? win : null, rank: R && win === null && p.rank?.length === p.t.length ? p.rank : null, pair: R && p.pair?.length === p.t.length ? p.pair : null };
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
