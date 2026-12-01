// Shared helpers of the francais scene builders: the plan, placing pictures, rings, tile rows, a counter that lives on one spot.
import type { Group, Sprite } from 'three';
import { MathUtils } from 'three';
import type { Anim, Ctx } from '../../../gl3d/engine';
import { PAL, arc, ease, fit, plate, pop } from '../../../gl3d/kit';
import type { LangScene, Place } from '../data';
import { model } from '../kit/models';
import { pen, type Pen } from '../kit/parts';
import { tiles, type Tile, type TileKit } from '../kit/tiles';

export type LangPlan = { kind: 'lang'; s: LangScene; id: string; R: boolean; fr: boolean; v: number };
export type Kit = { c: Ctx; p: Pen; T: TileKit; plan: LangPlan };

export function kit(c: Ctx, plan: LangPlan): Kit {
  const p = pen(c);
  return { c, p, T: tiles(c, p), plan };
}

const SIDE = new Set(['wolf', 'cat', 'dog', 'horse', 'pig', 'duck', 'bird', 'snail', 'kangaroo', 'elephant', 'hippo', 'giraffe', 'mouse', 'boat', 'car', 'helicopter', 'rabbit', 'papa', 'girl', 'boy', 'pencil', 'hammer']);
export const sc = (g: Group, k: number) => g.scale.setScalar(Math.max(k, 0.001));
/** Entrance scale of item i of n (staggered pop). */
export const enterK = (a: Anim, i: number, n: number) => pop((a.enter * 1.7 - (0.7 * i) / Math.max(n, 1) - 0.1) / 0.8);

export type Placed = { g: Group; x: number; z: number; base: number; id?: string; s: number };
/** Put the models of a picture on the floor around (x0, z0); n copies of one model stand in a row. */
export function place(k: Kit, pl: Place[], x0: number, z0: number, gain = 1): Placed[] {
  const out: Placed[] = [];
  for (const q of pl) {
    const n = q.n ?? 1;
    const s = (q.s ?? 1.2) * gain;
    const gap = 1.25 * s;
    for (let i = 0; i < n; i++) {
      const g = model(k.p, q.m);
      const x = x0 + (q.x ?? 0) + (i - (n - 1) / 2) * gap;
      const z = z0 + (q.z ?? 0);
      g.position.set(x, q.y ?? 0, z);
      g.rotation.y = q.ry ?? (SIDE.has(q.m) ? -0.5 : 0);
      sc(g, s);
      k.c.root.add(g);
      out.push({ g, x, z, base: s, id: q.id, s });
    }
  }
  return out;
}
/** Idle sway and entrance of a placed picture. */
export function animate(k: Kit, items: Placed[], extra?: (a: Anim, it: Placed, i: number) => void) {
  k.c.tick((a) => {
    items.forEach((it, i) => {
      sc(it.g, it.base * enterK(a, i, items.length));
      extra?.(a, it, i);
    });
  });
}

/** A gold ring on the floor (a highlight under the right card, tile or picture). Returns a setter for its size (0 hides it). */
export function ring(k: Kit, x: number, z: number, r: number) {
  const m = k.p.arc(k.c.root as Group, PAL.gold, r, 0.06, Math.PI * 2, [x, 0.05, z], [-Math.PI / 2, 0, 0]);
  m.castShadow = false;
  m.material = k.p.mat(PAL.gold, { emissive: PAL.gold });
  m.scale.setScalar(0.001);
  return (f: number) => m.scale.setScalar(Math.max(f, 0.001));
}

/** Tile widths wrapped into rows no wider than maxW (greedy), centred on x = 0. Returns the centre of every tile. */
export function rowsOf(widths: number[], maxW: number, gap = 0.18): { x: number; row: number }[] {
  const rows: number[][] = [[]];
  let cur = 0;
  widths.forEach((w, i) => {
    if (cur + w > maxW && rows[rows.length - 1]!.length) {
      rows.push([]);
      cur = 0;
    }
    rows[rows.length - 1]!.push(i);
    cur += w + gap;
  });
  const out: { x: number; row: number }[] = [];
  rows.forEach((idx, r) => {
    const total = idx.reduce((s, i) => s + widths[i]!, 0) + gap * (idx.length - 1);
    let x = -total / 2;
    idx.forEach((i) => {
      out[i] = { x: x + widths[i]! / 2, row: r };
      x += widths[i]! + gap;
    });
  });
  return out;
}

/** The counter: plates 1..n on one spot, only the current one shows; the last is the gold answer. */
export function counter(k: Kit, n: number, x: number, y: number, z: number, tone: 'n' | 'q' = 'n') {
  if (!k.plan.R) return (_v: number) => undefined; // the question never shows a number
  const pls: Sprite[] = [];
  for (let i = 1; i <= n; i++) {
    const sp = plate(k.c, String(i), i === n ? 'win' : tone, x, y, z, i === n ? 1.7 : 1.5);
    sp.userData.seq = true;
    fit(sp, 0);
    pls.push(sp);
  }
  /** show count v (0 = none) */
  return (v: number) => pls.forEach((sp, i) => fit(sp, i + 1 === v ? 1 : 0));
}

/** Position of a tile on an arc between two floor points, f in 0..1. */
export function glide(g: Group, from: [number, number], to: [number, number], f: number, h: number, y0 = 0, y1 = 0) {
  const a = arc(from[0], to[0], f, 0);
  const b = arc(from[1], to[1], f, 0);
  const y = MathUtils.lerp(y0, y1, ease(f)) + Math.sin(Math.PI * MathUtils.clamp(f, 0, 1)) * h;
  g.position.set(a.v, y, b.v);
}

export const tileCol = (i: number, cols: readonly string[]) => cols[i % cols.length]!;
export type { Tile };
