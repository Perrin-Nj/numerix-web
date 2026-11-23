// Counted objects on the bay floor. Modes: add (a here, b arrive), sub (b of the a are taken away), pile (n objects), pairs (n pairs), packs (n crates of m plus loose),
// steps (a, minus b, plus c), gap (a slots, b filled; the rest fill at the reveal). A crate of ten is one bigger crate with a single x10 legend.
import { CylinderGeometry } from 'three';
import type { Ctx } from '../engine';
import { crateGeo, tokenGeo } from '../geo';
import { colour, counted, ease, plate, pop, solid, sparkles, stag } from '../kit';
import { PACK, type BayPlan } from '../plan';

type Spot = { x: number; z: number; s: number };
/** n spots in a w x d floor area centred on (cx, cz): as large as fits, at most max units apart. */
function spots(n: number, cx: number, cz: number, w: number, d: number, max = 1.0): Spot[] {
  let best = { s: 0, cols: 1 };
  for (let cols = 1; cols <= n; cols++) {
    const s = Math.min(w / cols, d / Math.ceil(n / cols), max);
    if (s > best.s) best = { s, cols };
  }
  const { s, cols } = best;
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, k) => {
    const r = Math.floor(k / cols);
    const inRow = r === rows - 1 ? n - r * cols : cols;
    return { x: cx + ((k % cols) - (inRow - 1) / 2) * s, z: cz + (r - (rows - 1) / 2) * s, s };
  });
}

type Group = { n: number; cx: number; w: number; from: boolean; crates?: boolean; out?: number; pairs?: boolean; hole?: number };
type Item = { x: number; z: number; sc: number; from: boolean; crate: boolean; out: boolean; hole: boolean; idx: number; k: number };

export function pile(c: Ctx, p: Extract<BayPlan, { kind: 'pile' }>) {
  const sol = solid(c);
  const sp = sparkles(c);
  const { a, b, c: third, mode, packed } = p;
  const groups: Group[] =
    mode === 'add' ? [{ n: a, cx: -3.4, w: 5.6, from: false, crates: packed }, { n: b, cx: 3.4, w: 5.6, from: true, crates: packed }]
    : mode === 'sub' ? [{ n: a, cx: 0, w: 11, from: false, out: b }]
    : mode === 'pairs' ? [{ n: a, cx: 0, w: 10, from: false, pairs: true }]
    : mode === 'packs' ? [{ n: a, cx: -3.6, w: 5.6, from: false, crates: true }, ...(third ? [{ n: third, cx: 4.2, w: 4, from: true }] : [])]
    : mode === 'steps' ? [{ n: a, cx: -3.6, w: 6, from: false, out: b }, { n: third, cx: 4.6, w: 3.6, from: true }]
    : mode === 'gap' ? [{ n: a, cx: 0, w: 11, from: false, hole: b }]
    : [{ n: a, cx: 0, w: 11, from: false }];
  const items: Item[] = [];
  let nCrate = 0;
  let nLoose = 0;
  groups.forEach((g) => {
    if (g.pairs) {
      spots(g.n, g.cx, 0.6, g.w - 1, 3.2, 1.7).forEach((s) => {
        for (const o of [-0.32, 0.32]) items.push({ x: s.x + o, z: s.z, sc: Math.min(1.9, s.s * 1.5), from: false, crate: false, out: false, hole: false, idx: nLoose++, k: items.length });
      });
      return;
    }
    // a crate group is n crates (packs mode) or, in a packed add, the packs of ten plus the loose rest
    const np = g.crates ? (packed ? Math.floor(g.n / PACK) : g.n) : 0;
    const nl = g.crates ? (packed ? g.n % PACK : 0) : g.n;
    spots(np + nl, g.cx, 0.6, g.w, 3.4, np ? 1.6 : 1.5).forEach((s, k) => {
      const crate = k < np;
      items.push({
        x: s.x, z: s.z, from: g.from, crate,
        sc: crate ? 1.7 : Math.max(0.7, Math.min(1.9, s.s * 1.7)) * (packed ? 0.8 : 1),
        out: g.out !== undefined && k >= g.n - g.out,
        hole: g.hole !== undefined && k >= g.hole,
        idx: crate ? nCrate++ : nLoose++,
        k: items.length,
      });
    });
  });
  const loose = counted(c, tokenGeo(p.token), sol, Math.max(nLoose, 1));
  loose.mesh.count = nLoose;
  const crates = nCrate ? counted(c, crateGeo(1).scale(0.8, 0.8, 0.8), sol, nCrate) : null;
  const slots = mode === 'gap' ? counted(c, new CylinderGeometry(0.4, 0.4, 0.04, 14), colour(c, '#ffffff', { roughness: 0.9 }), items.length) : null;
  const n = items.length;
  // the given numbers on plates (totals only at the reveal)
  if (mode === 'pairs') plate(c, `${a}`, 'n', 0, 3.4, 0.6);
  else if (mode === 'packs') {
    plate(c, `${a}`, 'n', groups[0]!.cx, 3.4, 0.6);
    plate(c, `×${b}`, 'q', groups[0]!.cx, 2.4, 1.6, 0.9);
    if (third) plate(c, `+ ${third}`, 'q', groups[1]!.cx, 3.1, 0.6);
  } else if (mode === 'gap') {
    plate(c, `${a}`, 'q', 0, 3.4, 0.6);
    plate(c, `✓ ${b}`, 'n', 0, 2.4, 1.6, 0.9);
  } else groups.forEach((g, gi) => plate(c, `${g.n}`, gi ? 'q' : 'n', g.cx, 3.1, 0.6));
  if (mode === 'add') plate(c, '+', 'n', 0, 2.2, 0.6, 0.9);
  if (mode === 'sub' || mode === 'steps') plate(c, `− ${b}`, 'out', mode === 'sub' ? 4.6 : 0.2, 2.6, 1.2, 0.9);
  if (mode === 'add' && packed) plate(c, `×${PACK}`, 'q', -3.4, 2.2, 1.6, 0.9);
  if (p.total !== null && mode !== 'pile') plate(c, `${p.total}`, 'win', 0, 4.6, 0.6, 1.3);
  let fired = false;
  c.tick((an) => {
    items.forEach((it) => {
      const slide = it.from ? 1 - ease(an.enter * 2 - 0.3) : 0; // the arriving group slides in from the right
      const w = pop((an.enter * 2 - 0.15 - it.k * 0.02) / 0.5);
      let x = it.x + slide * 9;
      let y = 0;
      let z = it.z;
      let s = Math.max(w, 0.001);
      if (it.hole) s = p.total !== null ? Math.max(pop((an.e * 2.2 - 0.2 - (it.k - b) * 0.05) / 0.5), 0.001) : 0.001; // the missing ones appear at the reveal
      else if (p.total !== null) {
        y = Math.sin(stag(an.e, it.k, n, 0.1, 0.7) * Math.PI) * 0.8; // a counting wave over every object
        if (it.out) {
          const g = ease((an.e - 0.1) / 0.6);
          x += g * 9;
          z += g * 1.2;
          s *= 1 - g * 0.2;
        }
      }
      (it.crate ? crates! : loose).set(it.idx, x, y, z, s * it.sc);
      slots?.set(it.k, it.x, 0.02, it.z, it.hole ? 1 : 0);
      if (it.out && !it.crate) loose.tint(it.idx, 1, 0.65, 0.6);
    });
    loose.commit();
    crates?.commit();
    slots?.commit();
    if (!fired && an.ok && p.total !== null && an.e > 0.7) {
      fired = true;
      sp.go(0, 4, 0.6);
    }
  });
}
