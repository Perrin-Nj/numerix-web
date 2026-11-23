// Pure binding of a ResolvedScene to the 3D rocket bay: what to draw, no three.js. Reveal-only numbers are null until scene.revealed (spoiler-free question phase).
import type { ResolvedScene } from '../../../spec';

export type BayPlan =
  | { kind: 'tanks'; vals: number[]; capSmall: number; total: number | null; capBig: number | null }
  | { kind: 'tags'; labels: string[]; win: number | null; rank: number[] | null }
  | { kind: 'share'; a: number; b: number; holders: number | null; left: number | null };

/** The 2.5D archetype that draws the same setting; the bay falls back to it. */
export function fallbackOf(scene: ResolvedScene): string {
  const mode = scene.spec.setting.split(':')[1] ?? '';
  return mode === 'tags' ? 'espace.tag-row' : mode === 'gauge' ? 'espace.gauge' : 'espace.room-count';
}

const niceMax = (v: number) => {
  const m = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return Math.ceil(v / (m / 2)) * (m / 2);
};
export const MAX_3D = 60;

/** Null when this scene shape has no 3D picture (the caller then draws the 2.5D archetype). */
export function bayPlan(scene: ResolvedScene): BayPlan | null {
  const [, mode = '', , , x = ''] = scene.spec.setting.split(':');
  const R = scene.revealed;
  if (mode === 'gauge' && x === 'bars') {
    const bars = (scene.visual?.data as { bars?: { value: number }[] } | undefined)?.bars ?? [];
    const vals = bars.map((b) => b.value).filter((v) => Number.isFinite(v) && v >= 0);
    if (vals.length < 1 || vals.length > 4) return null;
    const total = vals.reduce((s, v) => s + v, 0);
    return { kind: 'tanks', vals, capSmall: niceMax(Math.max(...vals)), total: R ? total : null, capBig: R ? niceMax(total) : null };
  }
  if (mode === 'tags') {
    const p = scene.visual?.kind === 'plates' ? (scene.visual.data as { t?: string[]; rank?: number[]; win?: number }) : null;
    if (!p?.t?.length || p.t.length > 6) return null;
    const win = p.win !== undefined && p.win >= 0 ? p.win : null;
    return { kind: 'tags', labels: p.t, win: R ? win : null, rank: R && win === null && p.rank?.length === p.t.length ? p.rank : null };
  }
  if (mode === 'share') {
    const a = scene.values.n0;
    const b = scene.values.n1;
    if (!a || !b || a > MAX_3D || b < 1 || Math.floor(a / b) > 8) return null;
    const holders = Math.floor(a / b);
    return { kind: 'share', a, b, holders: R ? holders : null, left: R ? a - holders * b : null };
  }
  return null;
}
