// Echecs scenes that were still drawn as 2.5D layers: trays of equal groups with kept rows, coins and loose ones; the die with its six faces; the friends who each play each;
// three choices multiplied. Every number is a plate sitting on its own object, the question shows no answer, the reveal adds the operation and the total.
import { BoxGeometry, CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { at, merge, paint, tokenGeo } from '../geo';
import { PAL, colour, counted, ease, fit, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

const TEAM: [number, number, number][] = [[1, 0.62, 0.55], [0.6, 0.78, 1], [0.65, 1, 0.7], [1, 0.9, 0.5], [0.85, 0.65, 1], [1, 0.75, 0.45]];
const win = (e: number, from: number, to: number) => ease((e - from) / Math.max(to - from, 0.01));

/** n trays of m objects (plus a tray of loose ones), a count on every tray; kept rows are dimmed, tokens sit beside their object, the total shows at the reveal. */
export function trays(c: Ctx, p: Extract<BayPlan, { kind: 'array' }>) {
  c.focus = true;
  c.pitch = p.v2 ? 1.75 : 1.5;
  const { n, m } = p;
  const extra = p.extra ?? 0;
  const reserved = p.reserved ?? 0;
  const mult = p.mult ?? 1;
  const empty = p.empty ?? 0;
  const T = n + (extra ? 1 : 0);
  // a grid of trays about as wide as the stage is: more trays across a wide stage, fewer on a phone
  const across = Math.min(T, 8, Math.max(2, Math.round(Math.sqrt(T * (c.aspect ?? 1.7) * 1.3))));
  const rowsN = Math.ceil(T / across);
  const perRow = Math.ceil(T / rowsN);
  const slot = Math.min(4.1, 11.4 / perRow);
  const tw = slot * 0.9;
  const bx = (i: number) => {
    const inRow = Math.min(perRow, T - Math.floor(i / perRow) * perRow);
    return ((i % perRow) - (inRow - 1) / 2) * slot;
  };
  const bz = (i: number) => (Math.floor(i / perRow) - (rowsN - 1) / 2) * slot * (p.v2 ? (rowsN >= 3 ? 1.7 : 2.1) : 1.75); // room between the rows for the count plates
  const cnt = (i: number) => (i < n ? m : extra);
  const k = m > 12 ? 10 : Math.ceil(Math.sqrt(m));
  const rowsIn = Math.ceil(Math.max(m, extra) / k);
  const zk = p.v2 ? 1.3 : 1; // the roomy trays keep a gap between the lines of objects
  const sp = Math.min((tw * 0.88) / k, (tw * 0.88) / (rowsIn * zk));
  const sc = Math.max(0.4, Math.min(2.2, sp * (p.v2 ? 1.0 : 1.15)));
  const spot = (j: number) => ({ x: ((j % k) - (k - 1) / 2) * sp, z: (Math.floor(j / k) - (rowsIn - 1) / 2) * sp * zk });
  const sol = solid(c);
  const things = counted(c, tokenGeo(p.token), sol, n * m + extra);
  const coins = mult > 1 ? counted(c, tokenGeo('token'), sol, n * m * mult) : null;
  if (coins) coins.mesh.userData.counted = false; // the tokens ride on the counted objects
  const base = counted(c, new BoxGeometry(1, 0.08, 1), colour(c, '#b9824d', { roughness: 0.9 }), T);
  base.mesh.userData.counted = false;
  c.expect = n * m + extra;
  const front = (i: number) => bz(i) + tw * 0.5 + 0.35;
  for (let i = 0; i < T; i++) plate(c, i < n ? `${m}` : `+${extra}`, i < reserved ? 'out' : 'q', bx(i), 0.2, front(i), 1.3);
  if (reserved && p.note) plate(c, `${reserved} ${p.note}`, 'out', bx(0), 0.2, bz(0) - tw * 0.5 - 0.6, 1.3);
  const topZ = bz(T - 1) + tw * 0.5 + 3.3; // the answer sits on the table right under the trays
  const lastN = T - (rowsN - 1) * perRow; // an unfinished last row leaves room beside its trays for the answer
  const beside = true; // the answer stands in the next free slot of the last row: never among the count plates
  const ax = beside ? ((lastN + 1) / 2) * slot : 0;
  const az = beside ? bz(T - 1) : topZ;
  const ay = beside ? 0.9 : p.v2 ? 1.9 : 0.35;
  const q = p.total === null ? plate(c, '?', 'q', ax, ay, az, 2.2) : null;
  const tot = p.total !== null ? plate(c, p.est ?? `${p.total}`, 'win', ax, ay, az, 2.0) : null;
  if (mult > 1) plate(c, `× ${mult}`, 'out', 3.6, 0.35, topZ, 1.5); // every one carries this many tokens
  const sp2 = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let i = 0; i < T; i++) {
      const pp = Math.max(pop((a.enter * 2 - 0.1 - i * 0.08) / 0.5), 0.001);
      const kept = i < reserved;
      const lift = p.total === null || kept ? 0 : Math.sin(win(a.e, 0.1 + i * 0.04, 0.3 + i * 0.04) * Math.PI) * 0.7;
      base.set(i, bx(i), lift, bz(i), tw * pp);
      if (kept) base.tint(i, 0.4, 0.4, 0.48);
      for (let j = 0; j < cnt(i); j++) {
        const o = spot(j);
        const idx = i < n ? i * m + j : n * m + j;
        const dim = kept || (empty > 0 && i * m + j >= n * m - empty);
        things.set(idx, bx(i) + o.x * pp, 0.1 + lift, bz(i) + o.z * pp, sc * pp, 0);
        if (dim) things.tint(idx, 0.3, 0.3, 0.38);
        else if (p.halves && j >= m / 2) things.tint(idx, 0.38, 0.34, 0.5); // the dark half of a set
        else if (p.token === 'player' || p.token === 'seat') things.tint(idx, ...TEAM[i % TEAM.length]!); // one colour for each table or team
        if (coins) for (let t = 0; t < mult; t++) coins.set(idx * mult + t, bx(i) + (o.x + sp * 0.34) * pp, 0.1 + lift + t * 0.12 * sc, bz(i) + (o.z + sp * 0.3) * pp, sc * 0.5 * pp);
      }
    }
    base.commit();
    things.commit();
    coins?.commit();
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (tot) fit(tot, win(a.e, 0.55, 0.8));
    if (!fired && a.ok && tot && a.e > 0.85) {
      fired = true;
      sp2.go(0, 1, topZ);
    }
  });
}

const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** A die showing v on its top and front face (pips are the number). */
function dieGeo(v: number) {
  const parts = [paint(new BoxGeometry(1, 1, 1), 0xfff3d6, at(0, 0, 0))];
  for (const cell of PIPS[v]!) {
    const x = ((cell % 3) - 1) * 0.28;
    const r = (Math.floor(cell / 3) - 1) * 0.28;
    parts.push(paint(new SphereGeometry(0.07, 6, 4), 0x2d2140, at(x, 0.5, r)), paint(new SphereGeometry(0.07, 6, 4), 0x2d2140, at(x, -r, 0.5)));
  }
  return merge(parts);
}
/** One die with a "?" at the question; the reveal lines up the six faces, each with its number, and counts them. */
export function dice(c: Ctx, p: Extract<BayPlan, { kind: 'dice' }>) {
  c.focus = true;
  c.pitch = 1.3;
  const R = p.faces !== null;
  const n = R ? p.faces! : 1;
  const per = n > 3 ? Math.ceil(n / 2) : n;
  const sx = Math.min(3.4, 11 / per);
  const pos = (i: number) => ({ x: ((i % per) - (Math.min(per, n - Math.floor(i / per) * per) - 1) / 2) * sx, z: (Math.floor(i / per) - (Math.ceil(n / per) - 1) / 2) * sx * 1.05 });
  const sol = solid(c);
  const meshes = Array.from({ length: n }, (_, i) => {
    const m = new Mesh(c.own(dieGeo(R ? i + 1 : 3)), sol);
    m.castShadow = true;
    c.root.add(m);
    return m;
  });
  const q = !R ? plate(c, '?', 'q', 0, 2.8, 0, 2.4) : null;
  const nums = R ? Array.from({ length: n }, (_, i) => plate(c, `${i + 1}`, 'n', pos(i).x, 0.2, pos(i).z + sx * 0.5 + 0.9, 1.3)) : [];
  const tot = R ? plate(c, `${n}`, 'win', 0, 4.4, pos(0).z - sx * 0.9, 2.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    meshes.forEach((m, i) => {
      const s = (R ? sx * 0.7 : 2.4) * Math.max(pop((a.enter * 2 - 0.1 - i * 0.1) / 0.5), 0.001);
      m.scale.setScalar(s);
      m.position.set(pos(i).x, s * 0.5 + (R ? Math.sin(stag(a.e, i, n, 0.1, 0.7) * Math.PI) * 0.6 : Math.abs(Math.sin(a.t * 1.4)) * 0.5), pos(i).z);
      m.rotation.y = R ? 0 : a.t * 0.8;
    });
    nums.forEach((s, i) => fit(s, win(a.e, 0.1 + i * 0.08, 0.2 + i * 0.08)));
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (tot) fit(tot, win(a.e, 0.7, 0.9));
    if (!fired && a.ok && tot && a.e > 0.9) {
      fired = true;
      sp.go(0, 4, pos(0).z);
    }
  });
}

/** n friends round a table. The reveal draws a line for every pair, one by one, with a running count on each line (two lines per pair when each pair plays twice). */
export function pairs(c: Ctx, p: Extract<BayPlan, { kind: 'pairs' }>) {
  c.focus = true;
  c.pitch = 1.5;
  const { n, times } = p;
  const R = p.total !== null;
  const rad = 3.3;
  const pt = (i: number) => ({ x: Math.sin((i / n) * Math.PI * 2 + Math.PI / n) * rad, z: -Math.cos((i / n) * Math.PI * 2 + Math.PI / n) * rad * 0.8 });
  const sol = solid(c);
  const people = counted(c, tokenGeo('pawn'), sol, n); // friends are pieces of the club: cream and plum in turn
  c.expect = n;
  const names = 'ABCDEFGH';
  for (let i = 0; i < n; i++) plate(c, names[i]!, 'n', pt(i).x, 0.2, pt(i).z + 1.3, 1.3);
  const list: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) list.push([i, j]);
  const lines = list.flatMap(([i, j], k) =>
    Array.from({ length: times }, (_, t) => {
      const a = pt(i);
      const b = pt(j);
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const m = new Mesh(c.own(new BoxGeometry(1, 0.1, 0.1)), colour(c, t ? '#ffffff' : PAL.gold, { emissive: 0.8 }));
      const off = times > 1 ? (t - 0.5) * 0.28 : 0;
      m.position.set((a.x + b.x) / 2 - ((b.z - a.z) / len) * off, 0.9, (a.z + b.z) / 2 + ((b.x - a.x) / len) * off);
      m.scale.x = len * 0.8;
      m.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
      c.root.add(m);
      return { m, k };
    }),
  );
  const labels = R
    ? list.map(([i, j], k) => {
        const a = pt(i);
        const b = pt(j);
        const f = i % 2 ? 0.62 : 0.38;
        return plate(c, `${(k + 1) * times}`, k === list.length - 1 ? 'win' : 'n', a.x + (b.x - a.x) * f, 1.3, a.z + (b.z - a.z) * f, 1.25);
      })
    : [];
  const q = !R ? plate(c, '?', 'q', 0, 3.4, 0, 2.4) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let i = 0; i < n; i++) {
      people.set(i, pt(i).x, 0.1, pt(i).z, 2.2 * pop((a.enter * 2 - 0.1 - i * 0.12) / 0.5));
      if (i % 2) people.tint(i, 0.4, 0.36, 0.55);
    }
    people.commit();
    lines.forEach(({ m, k }) => (m.visible = R && a.e > 0.1 + (k / list.length) * 0.65));
    labels.forEach((s, k) => fit(s, win(a.e, 0.1 + (k / list.length) * 0.65, 0.2 + (k / list.length) * 0.65)));
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (!fired && a.ok && R && a.e > 0.85) {
      fired = true;
      sp.go(0, 3, 0);
    }
  });
}

/** Choices to combine: a row of big objects for each choice with its count on the row; the reveal multiplies them one row at a time (4, then 12, then 24). */
export function mult(c: Ctx, p: Extract<BayPlan, { kind: 'mult' }>) {
  c.focus = true;
  c.pitch = 1.4;
  const F = p.factors;
  const R = p.total !== null;
  const sol = solid(c);
  const zRow = (f: number) => (f - (F.length - 1) / 2) * 3.4;
  const sx = (n: number) => Math.min(2.6, 8.4 / n);
  const wide = Math.max(...F.map((f) => f.n * sx(f.n)));
  const lx = -(wide / 2) - 1.5;
  const rx = wide / 2 + 1.9;
  const tk = Math.min(2.9, sx(Math.max(...F.map((f) => f.n))) * 1.25 + 0.3);
  const sets = F.map((f) => counted(c, tokenGeo(f.token), sol, f.n));
  c.expect = F.reduce((s, f) => s + f.n, 0);
  F.forEach((f, i) => plate(c, `${f.n}`, 'q', lx, 0.2, zRow(i), 1.6));
  const running = R ? F.map((_, i) => plate(c, i === F.length - 1 ? `${p.total}` : `${F.slice(0, i + 1).reduce((s, x) => s * x.n, 1)}`, i === F.length - 1 ? 'win' : 'n', rx, 2.2, zRow(i), 1.8)) : [];
  const q = !R ? plate(c, '?', 'q', rx, 2.2, 0, 2.4) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    F.forEach((f, i) => {
      const on = R ? Math.sin(win(a.e, 0.1 + i * 0.2, 0.3 + i * 0.2) * Math.PI) * 0.6 : 0;
      for (let j = 0; j < f.n; j++) {
        sets[i]!.set(j, (j - (f.n - 1) / 2) * sx(f.n), 0.1 + (j % 2 ? on : 0), zRow(i), tk * pop((a.enter * 2 - 0.1 - (i * 3 + j) * 0.05) / 0.5), 0);
        if (f.tokens && j % 2) sets[i]!.tint(j, 0.38, 0.34, 0.5);
      }
      sets[i]!.commit();
    });
    running.forEach((s, i) => fit(s, win(a.e, 0.15 + i * 0.2, 0.3 + i * 0.2)));
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (!fired && a.ok && R && a.e > 0.9) {
      fired = true;
      sp.go(rx, 3, 0);
    }
  });
}

/** Flat figures on a table seen from the front (boards, mats, a ribboned square, one or two figures, k copies): the size of each side is a plate ON its own edge, the total sits ON the figure at
 * the reveal (a sign between two figures), the perimeter ribbon runs round the edge, the border of a frame lights, a removed corner is sunk and red. */
export function figures(c: Ctx, p: Extract<BayPlan, { kind: 'rect' }>) {
  c.focus = true;
  c.pitch = 1.0;
  const per = p.mode === 'perim';
  const frame = p.mode === 'frame';
  const unit = p.unit ? ` ${p.unit}` : '';
  const dims = (w: number, h: number) => {
    const f = frame ? 1 : Math.min(1, 12 / w, 10 / h);
    return frame ? { cols: Math.min(w, 10), rows: Math.min(w, 10) } : { cols: Math.max(1, Math.round(w * f)), rows: Math.max(1, Math.round(h * f)) };
  };
  const kk = p.k && p.k > 1 && p.k <= 4 ? p.k : 1;
  const specs = p.second ? [{ w: p.w, h: p.h, total: p.total }, p.second] : Array.from({ length: kk }, () => ({ w: p.w, h: p.h, total: kk > 1 ? null : p.total }));
  const figs = specs.map((s) => ({ ...s, ...dims(s.w, s.h), cx: 0 }));
  const gap = 1.1;
  const span = figs.reduce((n, f) => n + f.cols, 0) + (figs.length - 1) * gap;
  const t = Math.min(11 / span, 7.5 / Math.max(...figs.map((f) => f.rows)), 1.5);
  let at0 = -(span * t) / 2;
  figs.forEach((f) => {
    f.cx = at0 + (f.cols * t) / 2;
    at0 += (f.cols + gap) * t;
  });
  const Y = 0.2;
  const slab = new Mesh(c.own(new BoxGeometry(span * t + 2.6, 0.3, Math.max(...figs.map((f) => f.rows)) * t + 2.6)), colour(c, '#d9b48a', { roughness: 0.85 }));
  slab.position.y = Y - 0.3;
  slab.receiveShadow = true;
  c.root.add(slab);
  const all = figs.flatMap((f, fi) => Array.from({ length: f.cols * f.rows }, (_, k) => ({ fi, x: (k % f.cols) + 1, y: Math.floor(k / f.cols) + 1 })));
  const tiles = counted(c, new BoxGeometry(t * 0.96, 0.14, t * 0.96).translate(0, -0.07, 0), colour(c, '#ffffff', { roughness: 0.7 }), all.length);
  tiles.mesh.userData.counted = false;
  const px = (f: (typeof figs)[number], x: number) => f.cx + (x - (f.cols + 1) / 2) * t;
  const pz = (f: (typeof figs)[number], y: number) => (y - (f.rows + 1) / 2) * t;
  const hue = (fi: number) => (fi % 2 ? ([0.5, 0.88, 0.84] as const) : ([1, 0.82, 0.38] as const));
  const edge = (f: (typeof figs)[number], q: number, r: number) => q === 1 || r === 1 || q === f.cols || r === f.rows;
  const cutOut = (f: (typeof figs)[number], q: number, r: number) => !!p.cut && q > f.cols - p.cut.w && r <= p.cut.h;
  figs.forEach((f, fi) => {
    plate(c, `${f.w}${unit}`, 'q', f.cx, Y + 0.2, (f.rows * t) / 2 + 0.7, 1.3);
    if (!frame && (f.h !== f.w || !per)) plate(c, `${f.h}${unit}`, 'q', f.cx - (f.cols * t) / 2 - 0.8, Y + 0.2, 0, 1.3);
    if (fi === 0 && p.claim !== undefined) plate(c, `${p.claim}${unit}`, 'out', f.cx + (f.cols * t) / 2 + 1.0, Y + 0.2, 0, 1.3);
    if (fi === 0 && p.cut) plate(c, `${p.cut.w} × ${p.cut.h}`, 'out', f.cx + (f.cols * t) / 2 + 1.1, Y + 0.2, -(f.rows * t) / 2 + (p.cut.h * t) / 2, 1.3);
  });
  const totals = figs.map((f) => (f.total !== null ? plate(c, `${f.total}${per ? unit : ''}`, 'win', f.cx, Y + 0.6, 0, 1.6) : null));
  const grand = kk > 1 && p.total !== null ? plate(c, `${p.total}${per ? unit : ''}`, 'win', 0, Y + 1.8, -(Math.max(...figs.map((f) => f.rows)) * t) / 2 - 0.6, 1.8) : null;
  const sign = p.second && p.total !== null && p.second.total !== null ? plate(c, p.total === p.second.total ? '=' : p.total > p.second.total ? '>' : '<', 'win', 0, Y + 0.6, 0, 1.8) : null;
  const ribbons = per
    ? figs.flatMap((f) =>
        [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([x0, y0, x1, y1], k) => {
          const m = new Mesh(c.own(new BoxGeometry(1, 0.12, 0.14)), colour(c, PAL.gold, { emissive: 0.9 }));
          const w2 = (f.cols * t) / 2 + 0.08;
          const h2 = (f.rows * t) / 2 + 0.08;
          m.position.set(f.cx + ((x0! + x1!) / 2) * w2, Y + 0.1, ((y0! + y1!) / 2) * h2);
          m.scale.x = x0 === x1 ? 2 * h2 : 2 * w2;
          if (x0 === x1) m.rotation.y = Math.PI / 2;
          c.root.add(m);
          return { m, k };
        }),
      )
    : [];
  if (p.door && per && figs.length === 1) {
    const f = figs[0]!;
    const gl = Math.min((p.door / p.w) * f.cols * t, f.cols * t * 0.8);
    const gap = new Mesh(c.own(new BoxGeometry(gl, 0.2, 0.3)), colour(c, '#3a2a20', { roughness: 0.9 }));
    gap.position.set(f.cx, Y + 0.12, (f.rows * t) / 2 + 0.08);
    c.root.add(gap); // the doorway: no rope there
    plate(c, `${p.door}${unit}`, 'out', f.cx + gl / 2 + 1.4, Y + 0.2, (f.rows * t) / 2 + 0.9, 1.3);
  }
  const sp = sparkles(c);
  let fired = false;
  const R = p.total !== null;
  c.tick((a) => {
    all.forEach((cell, k) => {
      const f = figs[cell.fi]!;
      const first = all.findIndex((z) => z.fi === cell.fi);
      const cut = cutOut(f, cell.x, cell.y);
      const hollow = (frame && !edge(f, cell.x, cell.y)) || cut;
      const lit = R && !cut && !per && (frame ? edge(f, cell.x, cell.y) && a.e > 0.3 : stag(a.e, k - first, f.cols * f.rows, 0.1, 0.8, 0.2) > 0.5);
      tiles.set(k, px(f, cell.x), Y + (lit ? 0.08 : hollow ? -0.12 : 0), pz(f, cell.y), pop((a.enter * 2 - 0.1 - k * 0.008) / 0.5));
      const h = hue(cell.fi);
      const sh = (cell.x + cell.y) % 2 ? 1 : 0.8;
      if (cut) tiles.tint(k, 0.9, 0.3, 0.26);
      else if (hollow) tiles.tint(k, 0.3, 0.26, 0.24);
      else if (lit) tiles.tint(k, 1, 0.8, 0.25);
      else tiles.tint(k, h[0] * sh, h[1] * sh, h[2] * sh);
    });
    tiles.commit();
    ribbons.forEach(({ m, k }) => (m.visible = R && a.e > 0.15 + k * 0.17));
    totals.forEach((s) => s && fit(s, win(a.e, 0.55, 0.8)));
    if (grand) fit(grand, win(a.e, 0.6, 0.85));
    if (sign) fit(sign, win(a.e, 0.75, 0.95));
    if (!fired && a.ok && R && a.e > 0.9) {
      fired = true;
      sp.go(0, 2.5, 0);
    }
  });
}

/** The frame of a board with its coordinates painted on it (one textured plane, so the letters and digits grow with the board): files a, b, c... under it, ranks beside it. */
function frameTexture(c: Ctx, p: Extract<BayPlan, { kind: 'board' }>) {
  const S = 56;
  const w = p.cols + 1.1;
  const h = p.rows + 1.1;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * S);
  cv.height = Math.round(h * S);
  const g = cv.getContext('2d')!;
  g.fillStyle = '#7a4b27';
  g.fillRect(0, 0, cv.width, cv.height);
  g.strokeStyle = '#4a2c14';
  g.lineWidth = 6;
  g.strokeRect(3, 3, cv.width - 6, cv.height - 6);
  g.fillStyle = '#ffe9bd';
  g.font = `bold ${Math.round(S * 0.44)}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (let q = 1; !p.bare && q <= p.cols; q++) g.fillText(p.checker === 'chess' ? 'abcdefghijkl'[q - 1]! : `${q}`, (0.55 + q - 0.5) * S, (h - 0.275) * S);
  if (!p.bare && p.checker === 'chess') {
    g.fillStyle = '#d9b48a'; // the columns are also counted from the left (1, 2, 3...) along the top
    for (let q = 1; !p.bare && q <= p.cols; q++) g.fillText(`${q}`, (0.55 + q - 0.5) * S, 0.275 * S);
    g.fillStyle = '#ffe9bd';
  }
  for (let r = 1; !p.bare && r <= p.rows; r++) g.fillText(`${r}`, 0.275 * S, (0.55 + (p.yUp ? p.rows - r : r - 1) + 0.5) * S);
  const tex = c.own(new CanvasTexture(cv));
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, w, h };
}

/** A chessboard lying on the table, seen from the front: pieces stand upright on their own squares (white at the front, a1 bottom-left), the coordinates are painted on the frame.
 * The reveal glides the moving piece along its path leaving a gold trail, rings the landing or counted squares, and shows the answer plate behind the board. */
export function chessBoard(c: Ctx, p: Extract<BayPlan, { kind: 'board' }>) {
  c.focus = true;
  const crowd = !p.legacy && p.cells.length >= 5; // many pieces: seen from higher, a little smaller, so none hides the squares behind it
  c.pitch = crowd ? 1.25 : p.high ? 1.8 : 1.0; // legacy (released) boards keep the shipped camera
  const t = Math.min(11 / p.cols, 8 / p.rows, 1.6);
  const px = (x: number) => (x - (p.cols + 1) / 2) * t;
  const pz = (y: number) => (p.yUp ? -1 : 1) * (y - (p.rows + 1) / 2) * t;
  const fr = frameTexture(c, p);
  const Y = 0.35; // the board stands on a table top, clear of the hall floor
  const slab = new Mesh(c.own(new BoxGeometry(fr.w * t + (p.legacy ? 1.4 : 0.6), 0.3, fr.h * t + (p.legacy ? 1.4 : 0.6))), colour(c, '#d9b48a', { roughness: 0.85 }));
  slab.position.y = Y - 0.25;
  slab.receiveShadow = true;
  c.root.add(slab);
  const frame = new Mesh(c.own(new PlaneGeometry(fr.w * t, fr.h * t)), c.own(new MeshStandardMaterial({ map: fr.tex, roughness: 0.9 })));
  frame.rotation.x = -Math.PI / 2;
  frame.position.y = Y - 0.1;
  slab.position.y = Y - 0.38;
  frame.receiveShadow = true;
  c.root.add(frame);
  const tiles = counted(c, new BoxGeometry(t * 0.98, 0.16, t * 0.98).translate(0, -0.08, 0), colour(c, '#ffffff', { roughness: 0.7 }), p.cols * p.rows);
  tiles.mesh.userData.counted = false; // the squares are the floor of the picture, the pieces are what is counted
  for (let r = 1; r <= p.rows; r++) {
    for (let q = 1; q <= p.cols; q++) {
      const dark = (q + r) % 2 === 0; // a1 is dark, whatever the row says
      const k = (r - 1) * p.cols + q - 1;
      tiles.set(k, px(q), Y, pz(r), 1);
      const rgb: [number, number, number] = p.checker === 'chess' ? (dark ? [0.52, 0.32, 0.18] : [1, 0.94, 0.8]) : dark ? [0.56, 0.85, 0.82] : [1, 0.83, 0.42];
      tiles.tint(k, rgb[0], rgb[1], rgb[2]);
    }
  }
  tiles.commit();
  const kinds = [...new Set(p.cells.map((q) => q.token))];
  const meshes = kinds.map((k) => counted(c, tokenGeo(k), solid(c), p.cells.filter((q) => q.token === k).length));
  const counters = new Array(kinds.length).fill(0) as number[];
  const slot = p.cells.map((cell) => {
    const mi = kinds.indexOf(cell.token);
    return { mi, i: counters[mi]!++ };
  });
  c.expect = p.cells.length;
  (p.labels ?? []).forEach((l) => plate(c, l.text, 'n', px(l.x), Y + 0.5, pz(l.y), 1.3)); // numbers written on the squares
  const arrows = p.arrows ?? [];
  const startIdx = arrows.length ? p.cells.findIndex((q) => q.x === arrows[0]!.from.x && q.y === arrows[0]!.from.y) : -1;
  const pts: { x: number; y: number }[] = [];
  if (arrows.length) {
    pts.push({ x: arrows[0]!.from.x, y: arrows[0]!.from.y });
    for (const a of arrows) {
      if (a.via) pts.push({ x: a.via.x, y: a.via.y });
      pts.push({ x: a.to.x, y: a.to.y });
    }
  }
  const trail = pts.slice(1).map((b, k) => {
    const a = pts[k]!;
    const m = new Mesh(c.own(new BoxGeometry(1, 0.07, 0.16)), colour(c, PAL.gold, { emissive: 0.8 }));
    m.position.set((px(a.x) + px(b.x)) / 2, Y + 0.1, (pz(a.y) + pz(b.y)) / 2);
    m.scale.x = Math.hypot(px(b.x) - px(a.x), pz(b.y) - pz(a.y));
    m.rotation.y = -Math.atan2(pz(b.y) - pz(a.y), px(b.x) - px(a.x));
    c.root.add(m);
    return m;
  });
  // a path of several legs names each leg (2, 2, 3)
  const legs = pts.length > 2 ? pts.slice(1).map((b, k) => { const a = pts[k]!; return plate(c, `+${Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))}`, 'n', (px(a.x) + px(b.x)) / 2, Y + 0.9, (pz(a.y) + pz(b.y)) / 2, 1.3); }) : [];
  // the landing square of a path is ringed too
  const rings = [...(p.marks ?? []).map((q) => ({ x: q.x, y: q.y, good: q.good })), ...(pts.length > 1 ? [{ x: pts[pts.length - 1]!.x, y: pts[pts.length - 1]!.y, good: true }] : [])].map((q) => {
    const m = new Mesh(c.own(new TorusGeometry(t * 0.4, 0.07, 6, 18)), colour(c, q.good ? PAL.gold : PAL.teal, { emissive: 0.7 }));
    m.rotation.x = Math.PI / 2;
    m.position.set(px(q.x), Y + 0.12, pz(q.y));
    c.root.add(m);
    return m;
  });
  const ans = p.ans !== null ? (p.ansAt ? plate(c, p.est ?? `${p.ans}`, 'win', px(p.ansAt.x), Y + 2.6, pz(p.ansAt.y), 1.6) : plate(c, p.est ?? `${p.ans}`, 'win', 0, Y + 1.8, pz(p.yUp ? p.rows + 0.4 : 0.6), 1.6)) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    p.cells.forEach((cell, k) => {
      const s = slot[k]!;
      let x = px(cell.x);
      let z = pz(cell.y);
      let y = 0;
      if (k === startIdx && pts.length > 1) {
        const f = ease((a.e - 0.1) / 0.65) * (pts.length - 1);
        const j = Math.min(Math.floor(f), pts.length - 2);
        const u = f - j;
        x = px(pts[j]!.x + (pts[j + 1]!.x - pts[j]!.x) * u);
        z = pz(pts[j]!.y + (pts[j + 1]!.y - pts[j]!.y) * u);
        y = Math.sin(u * Math.PI) * 0.5;
      }
      meshes[s.mi]!.set(s.i, x, Y + y, z, t * (crowd ? 0.88 : 1.05) * pop((a.enter * 2 - 0.15 - k * 0.04) / 0.5));
    });
    meshes.forEach((m) => m.commit());
    trail.forEach((m, k) => (m.visible = a.e > 0.1 + k * 0.1));
    legs.forEach((l, k) => fit(l, ease((a.e - 0.1 - k * 0.1) * 5)));
    rings.forEach((m, k) => {
      m.visible = p.legacy ? a.e > 0.3 + k * 0.08 : a.e > 0.2 + Math.min(k * 0.02, 0.55); // every ring is lit by the end of the reveal, however many
      m.scale.setScalar(1 + 0.12 * Math.sin(a.t * 6 + k));
    });
    if (ans) fit(ans, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && a.e > 0.8 && (pts.length > 1 || rings.length)) {
      fired = true;
      sp.go(0, 2.5, 0);
    }
  });
}

/** Counts as rows of the story's objects lying in rows of ten on the table, one row per count: the label of a row stands at its start and its count at its end, so a staircase (1, 2, 3, 4...)
 * is a real staircase of pieces. A waiting row at the end shows a "?" until the reveal lays the next row; a sum shows its total under the rows. */
export function countRows(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  c.focus = true;
  c.pitch = 1.9; // seen from high above: the rows keep their distance on screen, so each row's plates stay beside it
  const sol = solid(c);
  const rowsOf = [...p.items.map((i) => ({ v: i.v, label: i.label, token: i.token ?? p.token, ghost: false, pts: i.pts })), ...(p.ghost ? [{ v: p.next ?? 0, label: '', token: p.items[p.items.length - 1]?.token ?? p.token, ghost: true, pts: undefined as number | undefined }] : [])];
  const maxV = Math.max(...rowsOf.map((r) => r.v), 1);
  const lineCount = (pl: number) => rowsOf.reduce((n, r) => n + Math.max(1, Math.ceil(r.v / pl)), 0);
  // rows of ten when they fit; a tall staircase widens its lines (12, 15, 20) so that every row keeps room for its own plates
  const perLine = [10, 12, 15, 20].map((pl) => Math.min(pl, maxV)).find((pl) => lineCount(pl) <= 5) ?? [10, 12, 15, 20].map((pl) => Math.min(pl, maxV)).find((pl) => lineCount(pl) <= 6) ?? Math.min(20, maxV);
  const s = Math.min(9.6 / perLine, 1.6);
  const sc = Math.max(0.7, Math.min(1.3, s * 1.5)); // a piece never stands taller than its row
  const lines = rowsOf.map((r) => Math.max(1, Math.ceil(r.v / perLine)));
  const nLines = lines.reduce((a, b) => a + b, 0);
  const pitch = Math.max(1.9, Math.min(s * 1.2, 7.5 / Math.max(nLines, 1))) * ((c.h ?? 300) > 400 ? 1.5 : 1); // a row is at least as tall as its plates
  let acc = 0;
  const z0 = rowsOf.map((_, i) => {
    const z = (acc - (nLines - 1) / 2) * pitch;
    acc += lines[i]!;
    return z;
  });
  const left = -(perLine * s) / 2 - 0.9;
  const right = (perLine * s) / 2 + 0.9;
  const kinds = [...new Set(rowsOf.map((r) => r.token))];
  const spots = rowsOf.flatMap((r, ri) => Array.from({ length: r.ghost && p.next === null ? 0 : r.v }, (_, j) => ({ ri, j, kind: r.token, x: -(perLine * s) / 2 + s / 2 + (j % perLine) * s, z: z0[ri]! + Math.floor(j / perLine) * pitch, ghost: r.ghost })));
  const idx = new Map<string, number>();
  const placed = spots.map((q) => {
    const k = idx.get(q.kind) ?? 0;
    idx.set(q.kind, k + 1);
    return { ...q, k };
  });
  const insts = new Map(kinds.map((k) => [k, counted(c, tokenGeo(k), sol, Math.max(idx.get(k) ?? 0, 1))]));
  insts.forEach((m, k) => (m.mesh.count = idx.get(k) ?? 0));
  c.expect = spots.length;
  rowsOf.forEach((r, ri) => {
    if (r.label) plate(c, r.label, 'q', -(perLine * s) / 2 - 0.4 - (0.2 * Math.min(r.label.length, 9) + 0.55), 0.2, z0[ri]!, 1.3);
    if (r.ghost) {
      if (p.next === null) plate(c, '?', 'q', left + (perLine * s) / 2 + 0.9, 0.5, z0[ri]!, 2);
      else plate(c, `${p.next}`, 'win', right, 0.2, z0[ri]!, 1.6);
    } else {
      plate(c, `${r.v}`, 'n', right, 0.2, z0[ri]!, 1.3);
      if (r.pts && p.ans !== null) plate(c, `→ ${r.v * r.pts}`, 'win', right + 2.4, 0.2, z0[ri]!, 1.3); // each row's points at the reveal
    }
  });
  const total = !p.ghost && p.ans !== null ? plate(c, p.est ?? `${p.ans}`, 'win', 0, 0.3, (nLines / 2) * pitch + 1.2, 1.8) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    placed.forEach((q) => {
      const wave = p.ans === null && !p.ghost ? 0 : Math.sin(stag(a.e, q.ri, rowsOf.length, 0.1, 0.8, 0.3) * Math.PI) * 0.5;
      const born = q.ghost ? pop((a.e * 2.2 - 0.3 - q.j * 0.02) / 0.6) : pop((a.enter * 2 - 0.1 - q.ri * 0.12) / 0.5);
      insts.get(q.kind)!.set(q.k, q.x, wave, q.z, sc * Math.max(born, 0.001), 0);
      if (p.split && q.j >= rowsOf[q.ri]!.v / 2) insts.get(q.kind)!.tint(q.k, 0.38, 0.34, 0.5); // two white and two black rooks to a set
    });
    insts.forEach((m) => m.commit());
    if (total) fit(total, win(a.e, 0.6, 0.85));
    if (!fired && a.ok && a.e > 0.85 && (total || p.ghost)) {
      fired = true;
      sp.go(0, 2.5, 0);
    }
  });
}

/** A roll of ribbon laid flat (one tile per cm, rows of twelve) with its length on it; the reveal lays the answer board in front, the ribbon it needs lights up round it and the spare ribbon stays grey. */
export function ribbon(c: Ctx, p: Extract<BayPlan, { kind: 'ribbon' }>) {
  c.focus = true;
  c.pitch = 1.0;
  const sol = colour(c, '#ffffff', { roughness: 0.6 });
  const per = 8;
  const rows = Math.ceil(p.len / per);
  const strip = counted(c, new BoxGeometry(1.2, 0.12, 0.8), sol, p.len);
  strip.mesh.userData.counted = false;
  const sz = p.board ? { w: Math.min(p.board.w, 10), h: Math.min(p.board.h, 8) } : { w: 1, h: 1 };
  const bt = Math.min(1.3, 5.5 / Math.max(sz.w, sz.h));
  const Y = 0.1;
  const slab = new Mesh(c.own(new BoxGeometry(12.4, 0.3, 10.5)), colour(c, '#d9b48a', { roughness: 0.85 }));
  slab.position.set(0, Y - 0.3, 1.2);
  c.root.add(slab);
  const zTop = -3.8;
  const need = p.board ? 2 * (p.board.w + p.board.h) : 0;
  plate(c, `${p.len} cm`, 'q', 0, Y + 0.3, zTop - 0.9, 1.6);
  void rows;
  const cells = p.board ? Array.from({ length: sz.w * sz.h }, (_, k) => ({ x: (k % sz.w) + 1, y: Math.floor(k / sz.w) + 1 })) : [];
  const grid = counted(c, new BoxGeometry(bt * 0.96, 0.12, bt * 0.96), sol, Math.max(cells.length, 1));
  grid.mesh.userData.counted = false;
  grid.mesh.count = cells.length;
  if (p.board) {
    plate(c, `${p.board.w} cm`, 'q', 0, Y + 0.2, 2.2 + (sz.h * bt) / 2 + 0.6, 1.3);
    plate(c, `= ${need} cm`, 'win', 0, Y + 0.7, 2.2, 1.6);
  }
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let k = 0; k < p.len; k++) {
      const used = p.board !== null && k < need;
      strip.set(k, ((k % per) - (per - 1) / 2) * 1.3, Y + (used ? 0.06 : 0), zTop + Math.floor(k / per) * 0.95, pop((a.enter * 2 - 0.1 - k * 0.01) / 0.5));
      if (!p.board) strip.tint(k, 1, 0.82, 0.3);
      else if (used) strip.tint(k, 1, 0.55, 0.2);
      else strip.tint(k, 0.55, 0.62, 0.58);
    }
    strip.commit();
    cells.forEach((cell, k) => {
      grid.set(k, (cell.x - (sz.w + 1) / 2) * bt, Y, 2.2 + (cell.y - (sz.h + 1) / 2) * bt, pop((a.e * 3 - 0.2 - k * 0.01) / 0.5));
      grid.tint(k, (cell.x + cell.y) % 2 ? 1 : 0.8, (cell.x + cell.y) % 2 ? 0.9 : 0.72, (cell.x + cell.y) % 2 ? 0.7 : 0.5);
    });
    grid.commit();
    void rows;
    if (!fired && a.ok && p.board && a.e > 0.8) {
      fired = true;
      sp.go(0, 2, 2.2);
    }
  });
}

const TINTS: [number, number, number][] = [[1, 0.35, 0.3], [0.3, 0.6, 1], [0.4, 0.85, 0.4], [1, 0.8, 0.25], [0.8, 0.4, 0.9], [1, 0.6, 0.3]];
/** a x b combinations as a grid: one object for every row (a ribbon colour, a board) and one on it for every column (a sticker, a piece set); the counts of the rows and the columns sit on their sides and the product at the reveal. */
export function combos(c: Ctx, p: Extract<BayPlan, { kind: 'combos' }>) {
  c.focus = true;
  c.pitch = 1.7; // from high above: the rows keep their distance
  const R = p.total !== null;
  const cx = Math.min(2.8, 9.5 / p.b);
  const cz = Math.min(2.6, 7 / p.a);
  const cell = Math.min(cx, cz);
  const px = (j: number) => (j - (p.b - 1) / 2) * cx;
  const pz = (i: number) => (i - (p.a - 1) / 2) * cz;
  const sol = solid(c);
  const base = counted(c, tokenGeo(p.tokA), sol, p.a * p.b);
  base.mesh.userData.counted = false; // the rows' holders are not counted: the pieces on them are
  const kinds = [...new Set(p.tokB)];
  const per = kinds.map((k) => ({ k, cols: Array.from({ length: p.b }, (_, j) => j).filter((j) => p.tokB[j % p.tokB.length] === k) }));
  const tops = per.map((q) => counted(c, tokenGeo(q.k), sol, Math.max(p.a * q.cols.length, 1)));
  const slot = (i: number, j: number) => {
    const q = per.findIndex((z) => z.cols.includes(j));
    return { q, idx: i * per[q]!.cols.length + per[q]!.cols.indexOf(j) };
  };
  c.expect = p.a * p.b;
  plate(c, String(p.a), 'q', px(0) - cell * 0.5 - 1.6, 0.3, 0, 1.6);
  plate(c, String(p.b), 'q', 0, 0.3, pz(0) - cell * 0.6 - 0.6, 1.6);
  const tot = R ? plate(c, String(p.total), 'win', 0, 0.35, pz(p.a - 1) + cell * 0.5 + 1.6, 2) : null;
  const q = !R ? plate(c, '?', 'q', 0, 0.35, pz(p.a - 1) + cell * 0.5 + 1.6, 2.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let i = 0; i < p.a; i++) {
      for (let j = 0; j < p.b; j++) {
        const k = i * p.b + j;
        const lift = R ? Math.sin(stag(a.e, k, p.a * p.b, 0.1, 0.8, 0.2) * Math.PI) * 0.5 : 0;
        const pp = Math.max(pop((a.enter * 2 - 0.1 - k * 0.03) / 0.5), 0.001);
        base.set(k, px(j), lift, pz(i), cell * 0.95 * pp, 0);
        if (p.rowTints) base.tint(k, ...TINTS[i % TINTS.length]!);
        const sl = slot(i, j);
        tops[sl.q]!.set(sl.idx, px(j), 0.25 + lift, pz(i), cell * 0.62 * pp, 0);
      }
    }
    base.commit();
    tops.forEach((t) => t.commit());
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (tot) fit(tot, win(a.e, 0.6, 0.85));
    if (!fired && a.ok && tot && a.e > 0.85) {
      fired = true;
      sp.go(0, 1, pz(p.a - 1));
    }
  });
}

const STEP_TINT: [number, number, number][] = [[0.95, 0.7, 0.45], [0.85, 0.6, 0.38]];
/** A real staircase: one step (a block) for every count, as tall as its count, the count written on the face of the step and its name under it, and the real number of objects standing on top (rods of ten
 * and single objects above 24). The waiting step at the end is a ghost with a "?"; the reveal raises it to the next count, its objects appear and the stack hops up the stairs. */
export function staircase(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  c.focus = true;
  c.pitch = 1.05;
  const steps = [...p.items.map((i) => ({ v: i.v, label: i.label, token: i.token ?? p.token, ghost: false })), ...(p.ghost ? [{ v: p.next ?? 0, label: '', token: p.items[p.items.length - 1]?.token ?? p.token, ghost: true }] : [])];
  const n = steps.length;
  const known = p.items.map((i) => i.v);
  const last = known[known.length - 1] ?? 1;
  const prev = known[known.length - 2] ?? 0;
  const est = last > prev ? last + (last - prev) : last;
  const maxAll = Math.max(...known, p.next ?? 0, est, 1);
  const H = (v: number) => 0.7 + Math.pow(Math.max(v, 0) / maxAll, 0.75) * 4.3;
  const w = Math.min(2.6, 11 / n);
  const x = (i: number) => (i - (n - 1) / 2) * w;
  const sol = solid(c);
  const geo = c.own(new BoxGeometry(1, 1, 1));
  const R = p.next !== null && p.next !== undefined;
  const blocks = steps.map((s, i) => {
    const col = STEP_TINT[i % 2]!;
    const m = new Mesh(geo, colour(c, s.ghost ? '#cfe8ff' : '#e0b27a', s.ghost ? { opacity: 0.45, emissive: 0.3 } : { roughness: 0.8 }));
    m.castShadow = true;
    m.receiveShadow = true;
    if (!s.ghost) (m.material as MeshStandardMaterial).color.setRGB(col[0], col[1], col[2]);
    c.root.add(m);
    return m;
  });
  const hOf = (s: (typeof steps)[number]) => (s.ghost ? (R ? H(s.v) : H(last)) : H(s.v));
  // what stands on every step: v objects up to 24, else rods of ten and the single ones
  type Slot = { step: number; x: number; z: number; s: number; rod: boolean; idx: number; kind: string };
  const slots: Slot[] = [];
  const counts = new Map<string, number>();
  let rodN = 0;
  steps.forEach((s, i) => {
    if (s.ghost && !R) return;
    const aw = w * 0.78;
    const ad = 1.15;
    const place = (cnt: number, rod: boolean) => {
      const k = Math.max(1, Math.ceil(Math.sqrt((cnt * aw) / ad)));
      const rows = Math.ceil(cnt / k);
      const sp = Math.min(aw / k, ad / rows);
      for (let j = 0; j < cnt; j++) {
        const idx = rod ? rodN++ : (counts.set(s.token, (counts.get(s.token) ?? 0) + 1), counts.get(s.token)! - 1);
        slots.push({ step: i, x: x(i) + ((j % k) - (k - 1) / 2) * sp, z: (Math.floor(j / k) - (rows - 1) / 2) * sp, s: Math.max(0.3, Math.min(1.6, sp * (rod ? 0.9 : 1.5))), rod, idx, kind: s.token });
      }
    };
    if (s.v <= 24) place(s.v, false);
    else {
      place(Math.floor(s.v / 10), true);
      // the single ones stand in front of the rods
      const ones = s.v % 10;
      if (ones) {
        const sp = Math.min(aw / ones, 0.5);
        for (let j = 0; j < ones; j++) {
          const idx = (counts.set(s.token, (counts.get(s.token) ?? 0) + 1), counts.get(s.token)! - 1);
          slots.push({ step: i, x: x(i) + (j - (ones - 1) / 2) * sp, z: 0.55, s: 0.4, rod: false, idx, kind: s.token });
        }
      }
    }
  });
  const insts = new Map([...counts].map(([k, nn]) => [k, counted(c, tokenGeo(k), sol, Math.max(nn, 1))]));
  insts.forEach((m, k) => (m.mesh.count = counts.get(k) ?? 0));
  const rods = counted(c, new BoxGeometry(0.2, 0.9, 0.2).translate(0, 0.45, 0), colour(c, '#d9a441', { roughness: 0.5 }), Math.max(rodN, 1));
  rods.mesh.userData.counted = false;
  rods.mesh.count = rodN;
  steps.forEach((s, i) => {
    const h = hOf(s);
    if (s.label) plate(c, s.label, 'q', x(i), 0.2, 1.9 + (i % 2) * 1.4, 1.0); // wide labels of neighbours stand at two depths
    if (!s.ghost) plate(c, `${s.v}`, 'n', x(i), h * 0.5, 0.95, 1.5);
    else if (R) plate(c, `${s.v}`, 'win', x(i), h * 0.5, 0.95, 1.7);
    else plate(c, '?', 'q', x(i), h * 0.5, 0.95, 2);
  });
  if (p.total) {
    if (p.ans !== null) plate(c, `${p.ans}`, 'win', 0, 0.35, 3.2, 2);
    else plate(c, '?', 'q', 0, 0.35, 3.2, 2.2);
  }
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const top: number[] = [];
    steps.forEach((s, i) => {
      const h = hOf(s);
      const rise = s.ghost && R ? win(a.e, 0.2, 0.6) : 1;
      const hh = s.ghost && R ? 0.7 + (h - 0.7) * rise : h;
      const pp = Math.max(pop((a.enter * 2 - 0.1 - i * 0.15) / 0.5), 0.001);
      blocks[i]!.scale.set(w * 0.92, Math.max(hh * pp, 0.001), 1.6);
      blocks[i]!.position.set(x(i), (hh * pp) / 2, 0);
      top[i] = hh * pp;
    });
    slots.forEach((q, k) => {
      const hop = R ? Math.sin(win(a.e, 0.05 + q.step * 0.1, 0.25 + q.step * 0.1) * Math.PI) * 0.6 : 0;
      const born = steps[q.step]!.ghost ? win(a.e, 0.45, 0.8) : Math.max(pop((a.enter * 2 - 0.15 - q.step * 0.15 - k * 0.004) / 0.5), 0.001);
      const yy = (top[q.step] ?? 0) + hop;
      if (q.rod) rods.set(q.idx, q.x, yy, q.z, Math.max(born, 0.001) * q.s * 1.2);
      else insts.get(q.kind)!.set(q.idx, q.x, yy, q.z, q.s * Math.max(born, 0.001), 0);
    });
    insts.forEach((m) => m.commit());
    rods.commit();
    if (!fired && a.ok && R && a.e > 0.8) {
      fired = true;
      sp.go(x(n - 1), hOf(steps[n - 1]!) + 1, 0);
    }
  });
}

/** n things to share out (division): the heap at the question, in rows of ten, with the total on it and the size of a group beside it; the reveal sends every object to its own tray (a count plate on each, a
 * different colour for each), the leftovers to a tray of their own, and the answer plate sits on the table under the trays. */
export function sharing(c: Ctx, p: Extract<BayPlan, { kind: 'share' }>) {
  c.focus = true;
  c.pitch = 1.5;
  const { a: total, b, deal } = p;
  const R = p.holders !== null;
  const H = deal ? b : Math.floor(total / b);
  const per = deal ? Math.floor(total / b) : b;
  const rest = total - H * per;
  const T = H + (rest ? 1 : 0);
  const across = Math.min(T, 8, Math.max(2, Math.round(Math.sqrt(T * (c.aspect ?? 1.7) * 1.3))));
  const rowsN = Math.ceil(T / across);
  const perRow = Math.ceil(T / rowsN);
  const slot = Math.min(4.1, 11.4 / perRow);
  const tw = slot * 0.9;
  const bx = (t: number) => {
    const inRow = Math.min(perRow, T - Math.floor(t / perRow) * perRow);
    return ((t % perRow) - (inRow - 1) / 2) * slot;
  };
  const bz = (t: number) => (Math.floor(t / perRow) - (rowsN - 1) / 2) * slot * 2;
  const big = Math.max(per, rest);
  const kk = big > 12 ? 10 : Math.ceil(Math.sqrt(big));
  const rowsIn = Math.ceil(big / kk);
  const sp = Math.min((tw * 0.88) / kk, (tw * 0.88) / (rowsIn * 1.3));
  const sc = Math.max(0.4, Math.min(1.6, sp * 1.0));
  const spot = (j: number) => ({ x: ((j % kk) - (kk - 1) / 2) * sp, z: (Math.floor(j / kk) - (rowsIn - 1) / 2) * sp * 1.3 });
  // the heap: rows of ten (fifteen for a big total), centred on the table
  const perLine = total <= 60 ? Math.min(10, total) : 15;
  const lines = Math.ceil(total / perLine);
  const hs = Math.min(0.75, 6.4 / perLine, 5.2 / lines);
  const hsc = total >= 30 ? Math.max(0.7, Math.min(1.5, hs * 1.75)) : Math.max(0.5, Math.min(1.1, hs * 1.1));
  const heap = (k: number) => {
    const inLine = Math.min(perLine, total - Math.floor(k / perLine) * perLine);
    return { x: ((k % perLine) - (inLine - 1) / 2) * hs, z: (Math.floor(k / perLine) - (lines - 1) / 2) * hs };
  };
  const sol = solid(c);
  const items = counted(c, tokenGeo(p.token), sol, total);
  c.expect = total;
  const base = counted(c, new BoxGeometry(1, 0.08, 1), colour(c, '#b9824d', { roughness: 0.9 }), T);
  base.mesh.userData.counted = false;
  const frontZ = bz(T - 1) + tw * 0.5;
  const heapFront = (lines * hs) / 2 + 0.9;
  plate(c, `${total}`, R ? 'n' : 'q', 0, 0.35, R ? frontZ + 3.3 : heapFront, 1.8);
  if (!R) plate(c, `÷ ${b}`, 'out', 0, 0.35, -(lines * hs) / 2 - 1.0, 1.5);
  const perTags = R ? Array.from({ length: H }, (_, t) => plate(c, `${per}`, 'n', bx(t), 0.2, bz(t) + tw * 0.5 + 0.4, 1.3)) : [];
  const restTag = R && rest ? plate(c, `+${rest}`, 'win', bx(H), 0.2, bz(H) + tw * 0.5 + 0.4, 1.4) : null;
  if (R && !p.askLeft) plate(c, p.asked != null ? `${p.asked}` : deal ? `${per}` : `${H}`, 'win', 0, 0.35, frontZ + 4.6, 2);
  const sp2 = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let k = 0; k < total; k++) {
      const hp = heap(k);
      let xx = hp.x;
      let zz = hp.z;
      let yy = 0;
      let s = hsc * Math.max(pop((a.enter * 2 - 0.1 - k * Math.min(0.012, 0.85 / total)) / 0.5), 0.001);
      if (R) {
        const t = k < H * per ? Math.floor(k / per) : H;
        const j = k < H * per ? k % per : k - H * per;
        const d = spot(j);
        const f = ease((a.e * 3.2 - 0.3 - k * Math.min(0.04, 1.6 / total)) / 0.7);
        xx += (bx(t) + d.x - hp.x) * f;
        zz += (bz(t) + d.z - hp.z) * f;
        yy = Math.sin(f * Math.PI) * 2.2;
        s *= 1 + (sc / hsc - 1) * f;
        const tc = TEAM[t % TEAM.length]!;
        items.tint(k, 1 + (tc[0] - 1) * f, 1 + (tc[1] - 1) * f, 1 + (tc[2] - 1) * f);
      }
      items.set(k, xx, yy, zz, s, 0);
    }
    items.commit();
    for (let t = 0; t < T; t++) {
      const shown = R ? win(a.e, 0.05 + t * 0.03, 0.2 + t * 0.03) : 0;
      base.set(t, bx(t), 0, bz(t), Math.max(tw * shown, 0.001));
      if (t >= H) base.tint(t, 1.15, 0.9, 0.5);
    }
    base.commit();
    perTags.forEach((q, t) => fit(q, R ? win(a.e, 0.35 + t * 0.03, 0.45 + t * 0.03) : 0.001));
    if (restTag) fit(restTag, win(a.e, 0.7, 0.9));
    if (R && a.ok && a.e > 0.92 && !fired) {
      fired = true;
      sp2.go(0, 1, frontZ);
    }
  });
}

/** Pieces on a table, their names under them: the question shows them in the order given, the reveal slides each to its place and writes its rank (1, 2, 3...) above it. */
export function lineup(c: Ctx, p: Extract<BayPlan, { kind: 'tags' }>) {
  c.focus = true;
  c.pitch = 1.2;
  const n = p.labels.length;
  const gap = Math.min(3.8, 14 / n);
  const x = (i: number) => (i - (n - 1) / 2) * gap;
  const sol = solid(c);
  const slab = new Mesh(c.own(new BoxGeometry(n * gap + 1.6, 0.3, 6)), colour(c, '#d9b48a', { roughness: 0.85 }));
  slab.position.set(0, -0.15, 0.6);
  c.root.add(slab);
  const rows = p.labels.map((t, i) => {
    const m = new Mesh(c.own(tokenGeo(p.tokens![i]!)), sol);
    m.castShadow = true;
    c.root.add(m);
    const lab = plate(c, t, p.win === i ? 'win' : 'q', x(i), 0.2, 1.9 + (i % 3) * 1.2, p.compact ? 1.0 : 1.3, p.compact ? 9 : 14);
    const rk = p.rank ? plate(c, `${p.rank[i]! + 1}`, 'win', x(i), p.compact ? 4.6 : 3.4, 0, 1.6) : null;
    return { m, lab, rk, to: p.rank ? p.rank[i]! : i };
  });
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    rows.forEach((r, i) => {
      const f = ease(a.e * 1.6);
      const xx = x(i) + (x(r.to) - x(i)) * f;
      const s = 3.4 * Math.max(pop((a.enter * 2 - 0.1 - i * 0.15) / 0.5), 0.001);
      r.m.scale.setScalar(s);
      r.m.position.set(xx, Math.sin(f * Math.PI) * 0.9, 0);
      r.lab.position.x = xx;
      r.lab.position.z = 1.9 + (i % 3) * 1.2 + ((r.to % 3) - (i % 3)) * 1.2 * f; // neighbours stay on different levels after the swap
      if (r.rk) {
        r.rk.position.x = xx;
        fit(r.rk, win(a.e, 0.55, 0.8));
      }
    });
    if (!fired && a.ok && p.rank && a.e > 0.8) {
      fired = true;
      sp.go(0, 2, 0);
    }
  });
}

/** The trays exactly as released (round 2): live scenes keep this picture. */
export function traysLegacy(c: Ctx, p: Extract<BayPlan, { kind: 'array' }>) {
  c.focus = true;
  c.pitch = 1.5;
  const { n, m } = p;
  const extra = p.extra ?? 0;
  const reserved = p.reserved ?? 0;
  const mult = p.mult ?? 1;
  const empty = p.empty ?? 0;
  const T = n + (extra ? 1 : 0);
  const narrow = (c.aspect ?? 1.7) < 1.6;
  const rowsN = Math.ceil(T / (narrow ? 3 : 7));
  const perRow = Math.ceil(T / rowsN);
  const slot = Math.min(4.1, 11.4 / perRow);
  const tw = slot * 0.9;
  const bx = (i: number) => {
    const inRow = Math.min(perRow, T - Math.floor(i / perRow) * perRow);
    return ((i % perRow) - (inRow - 1) / 2) * slot;
  };
  const bz = (i: number) => (Math.floor(i / perRow) - (rowsN - 1) / 2) * slot * 1.3;
  const cnt = (i: number) => (i < n ? m : extra);
  const k = m > 12 ? 10 : Math.ceil(Math.sqrt(m));
  const rowsIn = Math.ceil(Math.max(m, extra) / k);
  const sp = Math.min((tw * 0.88) / k, (tw * 0.88) / rowsIn);
  const sc = Math.max(0.4, Math.min(2.2, sp * 1.35));
  const spot = (j: number) => ({ x: ((j % k) - (k - 1) / 2) * sp, z: (Math.floor(j / k) - (rowsIn - 1) / 2) * sp });
  const sol = solid(c);
  const things = counted(c, tokenGeo(p.token), sol, n * m + extra);
  const coins = mult > 1 ? counted(c, tokenGeo('token'), sol, n * m * mult) : null;
  if (coins) coins.mesh.userData.counted = false; // the tokens ride on the counted objects
  const base = counted(c, new BoxGeometry(1, 0.08, 1), colour(c, '#b9824d', { roughness: 0.9 }), T);
  base.mesh.userData.counted = false;
  c.expect = n * m + extra;
  const front = (i: number) => bz(i) + tw * 0.5 + 0.35;
  for (let i = 0; i < T; i++) plate(c, i < n ? (mult > 1 ? `${m} ×${mult}` : `${m}`) : `+${extra}`, i < reserved ? 'out' : 'q', bx(i), 0.2, front(i), 1.3);
  if (reserved && p.note) plate(c, `${reserved} ${p.note}`, 'out', bx(0), 1.6, bz(0) - tw * 0.4, 1.3);
  const topZ = bz(0) - tw * 0.9;
  const q = p.total === null ? plate(c, '?', 'q', 0, 4.2, topZ, 2.4) : null;
  const tot = p.total !== null ? plate(c, `${p.total}`, 'win', 0, 4.2, topZ, 2.2) : null;
  const sp2 = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let i = 0; i < T; i++) {
      const pp = Math.max(pop((a.enter * 2 - 0.1 - i * 0.08) / 0.5), 0.001);
      const kept = i < reserved;
      const lift = p.total === null || kept ? 0 : Math.sin(win(a.e, 0.1 + i * 0.04, 0.3 + i * 0.04) * Math.PI) * 0.7;
      base.set(i, bx(i), lift, bz(i), tw * pp);
      if (kept) base.tint(i, 0.55, 0.55, 0.6);
      for (let j = 0; j < cnt(i); j++) {
        const o = spot(j);
        const idx = i < n ? i * m + j : n * m + j;
        const dim = kept || (empty > 0 && i * m + j >= n * m - empty);
        things.set(idx, bx(i) + o.x * pp, 0.1 + lift, bz(i) + o.z * pp, sc * pp, 0);
        if (dim) things.tint(idx, 0.4, 0.4, 0.46);
        if (coins) for (let t = 0; t < mult; t++) coins.set(idx * mult + t, bx(i) + (o.x + sp * 0.34) * pp, 0.1 + lift + t * 0.12 * sc, bz(i) + (o.z + sp * 0.3) * pp, sc * 0.5 * pp);
      }
    }
    base.commit();
    things.commit();
    coins?.commit();
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (tot) fit(tot, win(a.e, 0.55, 0.8));
    if (!fired && a.ok && tot && a.e > 0.85) {
      fired = true;
      sp2.go(0, 4, topZ);
    }
  });
}
