// Counted objects on the bay floor: add (a here, b arrive), sub (b of the a are taken away), pile (n objects). Packs of ten are one bigger crate marked x10.
import type { Ctx } from '../engine';
import { crateGeo, tokenGeo } from '../geo';
import { counted, ease, plate, pop, solid, sparkles, stag } from '../kit';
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

export function pile(c: Ctx, p: Extract<BayPlan, { kind: 'pile' }>) {
  const sol = solid(c);
  const sp = sparkles(c);
  const { a, b, mode, packed } = p;
  const two = mode === 'add';
  const wide = two ? 5.6 : 11;
  const groups = two ? [{ n: a, cx: -3.4, from: 0 }, { n: b, cx: 3.4, from: 9 }] : [{ n: a, cx: 0, from: 0 }];
  const total = groups.reduce((s, g) => s + (packed ? Math.floor(g.n / PACK) + (g.n % PACK) : g.n), 0);
  const nPacks = packed ? groups.reduce((s, g) => s + Math.floor(g.n / PACK), 0) : 0;
  const loose = counted(c, tokenGeo(p.token), sol, total - nPacks);
  const packs = nPacks ? counted(c, crateGeo(1).scale(0.8, 0.8, 0.8), sol, nPacks) : null;
  type Item = { x: number; z: number; from: number; pack: boolean; idx: number; out: boolean; k: number };
  const items: Item[] = [];
  let li = 0;
  let pi = 0;
  groups.forEach((g, gi) => {
    const np = packed ? Math.floor(g.n / PACK) : 0;
    const nl = packed ? g.n % PACK : g.n;
    const all = spots(np + nl, g.cx, 0.6, wide, 3.4, np ? 1.6 : 1.5);
    all.forEach((s, k) => {
      const pack = k < np;
      items.push({ x: s.x, z: s.z, from: g.from, pack, idx: pack ? pi++ : li++, out: mode === 'sub' && gi === 0 && k >= a - b, k: items.length });
    });
  });
  const n = items.length;
  // tags: the given numbers only (the total shows at the reveal)
  groups.forEach((g, gi) => plate(c, `${g.n}`, gi ? 'q' : 'n', g.cx, 3.1, 0.6));
  if (two) plate(c, '+', 'n', 0, 2.2, 0.6, 0.7);
  if (mode === 'sub') plate(c, `− ${b}`, 'out', 4.6, 2.6, 1.2, 0.9);
  groups.forEach((g) => {
    const first = items.find((i) => i.pack && Math.abs(i.x - g.cx) < wide);
    if (packed && first && g.n >= PACK) plate(c, `×${PACK}`, 'q', g.cx, 2.2, 1.6, 0.9); // one legend per group: a crate is ten
  });
  if (p.total !== null && mode !== 'pile') plate(c, `${p.total}`, 'win', 0, 4.4, 0.6, 1.3);
  let fired = false;
  c.tick((a) => {
    items.forEach((it) => {
      const slide = it.from ? 1 - ease(a.enter * 2 - 0.3) : 0; // the arriving group slides in from the right
      const w = pop((a.enter * 2 - 0.15 - it.k * 0.03) / 0.5);
      let x = it.x + slide * 9;
      let y = 0;
      let z = it.z;
      let s = Math.max(w, 0.001);
      if (p.total !== null) {
        const f = stag(a.e, it.k, n, 0.1, 0.7);
        y = Math.sin(f * Math.PI) * 0.8; // a counting wave over every object
        if (it.out) {
          const g = ease((a.e - 0.1) / 0.6);
          x += g * 9;
          z += g * 1.2;
          s *= 1 - g * 0.2;
        }
      }
      (it.pack ? packs! : loose).set(it.idx, x, y, z, s * (it.pack ? 1.7 : packed ? 1.3 : 1.9));
      if (it.out && !it.pack) loose.tint(it.idx, 1, 0.65, 0.6);
    });
    loose.commit();
    packs?.commit();
    if (!fired && a.ok && p.total !== null && a.e > 0.7) {
      fired = true;
      sp.go(0, 4, 0.6);
    }
  });
}
