// Echecs scenes that were still drawn as 2.5D layers: trays of equal groups with kept rows, coins and loose ones; the die with its six faces; the friends who each play each;
// three choices multiplied. Every number is a plate sitting on its own object, the question shows no answer, the reveal adds the operation and the total.
import { BoxGeometry, CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, SphereGeometry, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { at, merge, paint, tokenGeo } from '../geo';
import { PAL, colour, counted, ease, fit, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

const win = (e: number, from: number, to: number) => ease((e - from) / Math.max(to - from, 0.01));

/** n trays of m objects (plus a tray of loose ones), a count on every tray; kept rows are dimmed, tokens sit beside their object, the total shows at the reveal. */
export function trays(c: Ctx, p: Extract<BayPlan, { kind: 'array' }>) {
  c.focus = true;
  c.pitch = 1.5;
  const { n, m } = p;
  const extra = p.extra ?? 0;
  const reserved = p.reserved ?? 0;
  const mult = p.mult ?? 1;
  const empty = p.empty ?? 0;
  const T = n + (extra ? 1 : 0);
  const narrow = (c.aspect ?? 1.7) < 1.2;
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
  c.expect = n;
  const q = !R ? plate(c, '?', 'q', 0, 2.8, 0, 2.4) : null;
  const nums = R ? Array.from({ length: n }, (_, i) => plate(c, `${i + 1}`, 'n', pos(i).x, 0.2, pos(i).z + sx * 0.5 + 0.3, 1.3)) : [];
  const tot = R ? plate(c, `${n}`, 'win', 0, 4.4, pos(0).z - sx * 0.9, 2.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    meshes.forEach((m, i) => {
      const s = (R ? sx * 0.8 : 3.4) * Math.max(pop((a.enter * 2 - 0.1 - i * 0.1) / 0.5), 0.001);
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
  const people = counted(c, tokenGeo('person'), sol, n);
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
    for (let i = 0; i < n; i++) people.set(i, pt(i).x, 0.1, pt(i).z, 2.4 * pop((a.enter * 2 - 0.1 - i * 0.12) / 0.5));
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
  const zRow = (f: number) => (f - (F.length - 1) / 2) * 3.2;
  const sx = (n: number) => Math.min(2.4, 8.4 / n);
  const sets = F.map((f) => counted(c, tokenGeo(f.token), sol, f.n));
  c.expect = F.reduce((s, f) => s + f.n, 0);
  F.forEach((f, i) => plate(c, `${f.n}`, 'q', -5.4, 0.2, zRow(i), 1.6));
  const running = R ? F.map((_, i) => plate(c, i === F.length - 1 ? `${p.total}` : `${F.slice(0, i + 1).reduce((s, x) => s * x.n, 1)}`, i === F.length - 1 ? 'win' : 'n', 4.8, 2.2, zRow(i), 1.8)) : [];
  const q = !R ? plate(c, '?', 'q', 4.8, 2.2, 0, 2.4) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    F.forEach((f, i) => {
      const on = R ? Math.sin(win(a.e, 0.1 + i * 0.2, 0.3 + i * 0.2) * Math.PI) * 0.6 : 0;
      for (let j = 0; j < f.n; j++) sets[i]!.set(j, (j - (f.n - 1) / 2) * sx(f.n),0.1 + (j % 2 ? on : 0), zRow(i), 2 * pop((a.enter * 2 - 0.1 - (i * 3 + j) * 0.05) / 0.5), 0);
      sets[i]!.commit();
    });
    running.forEach((s, i) => fit(s, win(a.e, 0.15 + i * 0.2, 0.3 + i * 0.2)));
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (!fired && a.ok && R && a.e > 0.9) {
      fired = true;
      sp.go(4.8, 3, 0);
    }
  });
}

/** Two figures side by side (two mats, two boards): each one's tiles or ribbon, its size on top, its total under it at the reveal and a sign between them (=, > or <). */
export function rect2(c: Ctx, p: Extract<BayPlan, { kind: 'rect' }>) {
  c.focus = true;
  const B = p.second!;
  const per = p.mode === 'perim';
  const t = Math.min(9.6 / (p.w + B.w + 1.2), 5.2 / Math.max(p.h, B.h), 1.1);
  const g = new Group();
  g.position.set(0, 2.5, 0.3);
  g.rotation.x = -0.55;
  c.root.add(g);
  const totalW = (p.w + B.w + 1.2) * t;
  const figs = [
    { w: p.w, h: p.h, cx: -totalW / 2 + (p.w * t) / 2, total: p.total, hue: [1, 0.82, 0.38] as const },
    { w: B.w, h: B.h, cx: totalW / 2 - (B.w * t) / 2, total: B.total, hue: [0.5, 0.88, 0.84] as const },
  ];
  const cells = figs.flatMap((f, fi) => Array.from({ length: f.w * f.h }, (_, k) => ({ fi, x: (k % f.w) + 1, y: Math.floor(k / f.w) + 1 })));
  const tiles = counted(c, new BoxGeometry(t * 0.96, t * 0.96, 0.14).translate(0, 0, -0.07), colour(c, '#ffffff', { roughness: 0.7 }), cells.length);
  tiles.mesh.removeFromParent();
  g.add(tiles.mesh);
  c.expect = cells.length;
  const px = (f: (typeof figs)[number], x: number) => f.cx + (x - (f.w + 1) / 2) * t;
  const py = (f: (typeof figs)[number], y: number) => -(y - (f.h + 1) / 2) * t;
  const unit = p.unit ? ` ${p.unit}` : '';
  figs.forEach((f) => {
    g.add(plate(c, `${f.w} × ${f.h}`, 'q', f.cx, py(f, 0.1) + 0.3, 0.4, 1.3));
  });
  const tags = figs.map((f) => {
    if (f.total === null) return null;
    const s = plate(c, `${f.total}${per ? unit : ''}`, 'win', f.cx, py(f, f.h + 0.9), 0.5, 1.4);
    g.add(s);
    return s;
  });
  const sign = p.total !== null && p.second!.total !== null ? plate(c, p.total === p.second!.total ? '=' : p.total > p.second!.total ? '>' : '<', 'win', 0, py(figs[0]!, (p.h + 1) / 2), 0.6, 1.6) : null;
  if (sign) g.add(sign);
  const ribbons = per
    ? figs.flatMap((f) =>
        [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([x0, y0, x1, y1], k) => {
          const m = new Mesh(c.own(new BoxGeometry(1, 0.12, 0.12)), colour(c, PAL.gold, { emissive: 0.9 }));
          const w2 = (f.w * t) / 2 + 0.08;
          const h2 = (f.h * t) / 2 + 0.08;
          m.position.set(f.cx + ((x0! + x1!) / 2) * w2, ((y0! + y1!) / 2) * h2, 0.15);
          m.scale.x = x0 === x1 ? 2 * h2 : 2 * w2;
          if (x0 === x1) m.rotation.z = Math.PI / 2;
          g.add(m);
          return { m, k };
        }),
      )
    : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    cells.forEach((cell, k) => {
      const f = figs[cell.fi]!;
      const ci = k - (cell.fi ? figs[0]!.w * figs[0]!.h : 0);
      const lit = p.total !== null && !per && stag(a.e, ci, f.w * f.h, 0.1, 0.8, 0.2) > 0.5;
      tiles.set(k, px(f, cell.x), py(f, cell.y), lit ? 0.1 : 0, pop((a.enter * 2 - 0.1 - k * 0.01) / 0.5));
      const dark = (cell.x + cell.y) % 2 === 0;
      tiles.tint(k, f.hue[0] * (dark ? 0.78 : 1), f.hue[1] * (dark ? 0.78 : 1), f.hue[2] * (dark ? 0.78 : 1));
    });
    tiles.commit();
    ribbons.forEach(({ m, k }) => (m.visible = p.total !== null && a.e > 0.15 + k * 0.17));
    tags.forEach((s) => s && fit(s, win(a.e, 0.55, 0.8)));
    if (sign) fit(sign, win(a.e, 0.75, 0.95));
    if (!fired && a.ok && sign && a.e > 0.9) {
      fired = true;
      sp.go(0, 5.5, 0.8);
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
  for (let q = 1; q <= p.cols; q++) g.fillText(p.checker === 'chess' ? 'abcdefghijkl'[q - 1]! : `${q}`, (0.55 + q - 0.5) * S, (h - 0.275) * S);
  for (let r = 1; r <= p.rows; r++) g.fillText(`${r}`, 0.275 * S, (0.55 + (p.yUp ? p.rows - r : r - 1) + 0.5) * S);
  const tex = c.own(new CanvasTexture(cv));
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, w, h };
}

/** A chessboard lying on the table, seen from the front: pieces stand upright on their own squares (white at the front, a1 bottom-left), the coordinates are painted on the frame.
 * The reveal glides the moving piece along its path leaving a gold trail, rings the landing or counted squares, and shows the answer plate behind the board. */
export function chessBoard(c: Ctx, p: Extract<BayPlan, { kind: 'board' }>) {
  c.focus = true;
  c.pitch = 1.0;
  const t = Math.min(11 / p.cols, 8 / p.rows, 1.6);
  const px = (x: number) => (x - (p.cols + 1) / 2) * t;
  const pz = (y: number) => (p.yUp ? -1 : 1) * (y - (p.rows + 1) / 2) * t;
  const fr = frameTexture(c, p);
  const Y = 0.35; // the board stands on a table top, clear of the hall floor
  const slab = new Mesh(c.own(new BoxGeometry(fr.w * t + 1.4, 0.3, fr.h * t + 1.4)), colour(c, '#d9b48a', { roughness: 0.85 }));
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
  const ans = p.ans !== null ? plate(c, `${p.ans}`, 'win', 0, Y + 1.8, pz(p.yUp ? p.rows + 0.4 : 0.6), 1.6) : null;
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
      meshes[s.mi]!.set(s.i, x, Y + y, z, t * 1.05 * pop((a.enter * 2 - 0.15 - k * 0.04) / 0.5));
    });
    meshes.forEach((m) => m.commit());
    trail.forEach((m, k) => (m.visible = a.e > 0.1 + k * 0.1));
    legs.forEach((l, k) => fit(l, ease((a.e - 0.1 - k * 0.1) * 5)));
    rings.forEach((m, k) => {
      m.visible = a.e > 0.3 + k * 0.08;
      m.scale.setScalar(1 + 0.12 * Math.sin(a.t * 6 + k));
    });
    if (ans) fit(ans, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && a.e > 0.8 && (pts.length > 1 || rings.length)) {
      fired = true;
      sp.go(0, 2.5, 0);
    }
  });
}
