// Chess values and shapes. values: the story's pieces, each worth a stack of coins (a coin is one point): sum (coins hop into the basket), more (the tallest is ringed),
// take (coins leave with the lost piece). rect: area (tiles counted), perimeter (a ribbon runs round) and frame (the border cells) of a board.
import { BoxGeometry, Group, Mesh, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { crateGeo, tokenGeo } from '../geo';
import { PAL, colour, counted, ease, fit, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

export function values(c: Ctx, p: Extract<BayPlan, { kind: 'values' }>) {
  const n = p.pieces.length;
  const slot = Math.min(2.6, 8 / n);
  const total = p.pieces.reduce((s, q) => s + q.coins, 0);
  const coins = counted(c, tokenGeo('token'), solid(c), total);
  const basketG = c.own(crateGeo(2));
  const sol = solid(c);
  const px = (i: number) => (p.mode === 'sum' ? -5.2 + slot * (i + 0.5) : -(n - 1) * slot * 0.5 + slot * i - 1);
  const pieces = p.pieces.map((q, i) => {
    const m = new Mesh(c.own(tokenGeo(q.token)), sol);
    m.castShadow = true;
    m.position.set(px(i), 0, 0.8);
    c.root.add(m);
    plate(c, `${q.coins}`, 'q', px(i), 2.4, 0.8, 1);
    return m;
  });
  const basket = p.mode === 'sum' ? new Mesh(basketG, sol) : null;
  if (basket) {
    basket.position.set(4.6, 0, 0.6);
    basket.castShadow = true;
    c.root.add(basket);
  }
  const ring = new Mesh(c.own(new TorusGeometry(0.7, 0.07, 6, 18)), colour(c, PAL.gold, { emissive: 0.7 }));
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  c.root.add(ring);
  const tallest = p.pieces.findIndex((q) => q.coins === Math.max(...p.pieces.map((z) => z.coins)));
  if (p.mode === 'take') plate(c, `− ${p.x}`, 'out', 3.6, 2.4, 0.8, 1);
  const ansX = p.mode === 'sum' ? 4.6 : p.mode === 'more' ? px(Math.max(tallest, 0)) : px(0) + 1.5;
  const ansY = p.mode === 'sum' ? 3.4 : p.mode === 'more' ? 4.0 : 0.1 + (p.pieces[0]!.coins - p.x) * 0.24 + 1.4;
  const ans = p.ans !== null ? plate(c, `${p.mode === 'more' && n > 2 ? '\u2605' : p.ans}`, 'win', ansX, ansY, 0.8, 1.5) : null; // the answer sits on the thing it answers: the basket, the tallest piece, the coins that stay
  const sp = sparkles(c);
  let fired = false;
  const flat: { i: number; j: number; k: number }[] = [];
  p.pieces.forEach((q, i) => {
    for (let j = 0; j < q.coins; j++) flat.push({ i, j, k: flat.length });
  });
  c.tick((a) => {
    pieces.forEach((m, i) => {
      m.scale.setScalar(Math.max(pop((a.enter * 2 - 0.1 - i * 0.15) / 0.6), 0.001) * 2.2);
    });
    flat.forEach(({ i, j, k }) => {
      let x = px(i) + 1.5;
      let y = 0.1 + j * 0.24;
      let z = 0.8;
      let s = 1.9 * Math.max(pop((a.enter * 2 - 0.15 - k * 0.02) / 0.5), 0.001);
      if (p.ans !== null) {
        if (p.mode === 'sum') {
          const f = ease((a.e * 2.6 - 0.2 - k * 0.04) / 0.5);
          x += (4.6 - x) * f;
          y = y * (1 - f) + (0.35 + (k % 5) * 0.08) * f + Math.sin(f * Math.PI) * 1.8;
          z += (0.6 - z) * f;
        } else if (p.mode === 'take' && j >= p.pieces[0]!.coins - p.x) {
          const f = ease((a.e - 0.1) / 0.6);
          x += f * 6;
          y += f * 1.2;
          s *= 1 - f * 0.3;
        } else y += Math.sin(stag(a.e, k, total, 0.1, 0.8, 0.25) * Math.PI) * 0.3;
      }
      coins.set(k, x, y, z, s);
      if (p.mode === 'more' && p.ans !== null && j >= Math.min(...p.pieces.map((z2) => z2.coins))) coins.tint(k, 1, 0.8, 0.3);
      if (p.mode === 'take' && j >= p.pieces[0]!.coins - p.x) coins.tint(k, 1, 0.65, 0.6);
    });
    coins.commit();
    if (p.mode === 'more' && p.ans !== null && tallest >= 0) {
      ring.visible = a.e > 0.2;
      ring.position.set(px(tallest), 0.1, 0.8);
      ring.scale.setScalar(1 + 0.1 * Math.sin(a.t * 6));
    }
    if (ans) fit(ans, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && p.ans !== null && a.e > 0.85) {
      fired = true;
      sp.go(ansX, ansY, 0.8);
    }
  });
}

export function rect(c: Ctx, p: Extract<BayPlan, { kind: 'rect' }>) {
  const { cols, rows, mode } = p;
  const shape = p.shape;
  const kk = p.k && p.k > 1 && p.k <= 4 ? p.k : 1; // k boards: one drawn for each
  const t = Math.min(9.5 / (cols * kk + (kk - 1) * 0.6), 5.2 / rows, 1.1);
  const g = new Group();
  g.position.set(0, 2.5, 0.3);
  g.rotation.x = -0.55;
  c.root.add(g);
  const px = (x: number, b = 0) => (x - (cols + 1) / 2) * t + (b - (kk - 1) / 2) * (cols * t + 0.6 * t);
  const py = (y: number) => -(y - (rows + 1) / 2) * t;
  const tiles = counted(c, new BoxGeometry(t * 0.96, t * 0.96, 0.14).translate(0, 0, -0.07), colour(c, '#ffffff', { roughness: 0.7 }), (shape ? shape.length : cols * rows) * kk);
  const cellList = shape ?? Array.from({ length: cols * rows }, (_, k) => ({ x: (k % cols) + 1, y: Math.floor(k / cols) + 1 }));
  tiles.mesh.removeFromParent();
  g.add(tiles.mesh);
  const edge = (q: number, r: number) => q === 1 || r === 1 || q === cols || r === rows;
  const unit = p.unit ? ` ${p.unit}` : '';
  g.add(plate(c, `${p.w}${unit}`, 'q', 0, py(0.2) + 0.1, 0.4, 1));
  if (mode === 'perim' && p.h !== p.w) g.add(plate(c, `${p.h}${unit}`, 'q', px(0) - 0.6, 0, 0.4, 1));
  if (p.k !== undefined) g.add(plate(c, `× ${p.k}`, 'q', px(cols + 1), 0, 0.4, 1));
  if (p.claim !== undefined) g.add(plate(c, `${p.claim}${unit}`, 'out', 0, py(rows + 0.9), 0.4, 1));
  if (p.cut) g.add(plate(c, `${p.cut.w} × ${p.cut.h}`, 'out', px(cols + 1.4), py(p.cut.h / 2 + 0.5), 0.4, 1.3));
  const totalTag = p.total !== null ? plate(c, p.est ?? `${p.total}${mode === 'perim' ? unit : ''}`, 'win', 0, 6.4, 0.8, 1.3) : null;
  // the perimeter ribbon: a lit frame that runs round the board at the reveal
  const sides = mode === 'perim' ? [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].map(([x0, y0, x1, y1]) => {
    const m = new Mesh(c.own(new BoxGeometry(1, 0.12, 0.12)), colour(c, PAL.gold, { emissive: 0.9 }));
    const w2 = (cols * t) / 2 + 0.08;
    const h2 = (rows * t) / 2 + 0.08;
    m.position.set(((x0! + x1!) / 2) * w2, ((y0! + y1!) / 2) * h2, 0.15);
    m.scale.x = x0 === x1 ? 2 * h2 : 2 * w2;
    if (x0 === x1) m.rotation.z = Math.PI / 2;
    g.add(m);
    return m;
  }) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let b = 0; b < kk; b++) cellList.forEach((cell, ci) => {
      const q = cell.x;
      const r = cell.y;
      const k = b * cellList.length + ci;
      const cutOut = !!p.cut && q > cols - p.cut.w && r <= p.cut.h; // the corner that was removed: sunk and red, never counted
      const hollow = (mode === 'frame' && !edge(q, r)) || cutOut; // the middle of a frame is empty
      const lit = p.total !== null && !cutOut && (mode === 'area' ? stag(a.e, ci, cellList.length, 0.1, 0.85, 0.2) > 0.5 : mode === 'frame' ? edge(q, r) && a.e > 0.3 : false);
      const tn = p.tint?.[(r - 1) * cols + (q - 1)];
      if (tn) {
        // two-colour floor: the counted colour lights up at the reveal, the other dims
        const asked = p.askTint === undefined || p.askTint === tn;
        const f = p.total !== null && p.askTint !== undefined ? (asked ? 1.1 : 0.45) : 1;
        const [cr, cg, cb] = tn === 1 ? [1, 0.82, 0.2] : [0.3, 0.6, 1];
        tiles.tint(k, cr! * f, cg! * f, cb! * f);
        tiles.set(k, px(q, b), py(r), p.total !== null && asked && p.askTint !== undefined ? 0.1 : 0, pop((a.enter * 2 - 0.1 - k * 0.01) / 0.5));
        return;
      }
      tiles.set(k, px(q, b), py(r), lit ? 0.1 : hollow ? -0.12 : 0, pop((a.enter * 2 - 0.1 - k * 0.01) / 0.5));
      if (cutOut) tiles.tint(k, 0.9, 0.3, 0.26);
      else tiles.tint(k, hollow ? 0.28 : lit ? 1 : (q + r) % 2 ? 1 : 0.62, hollow ? 0.24 : lit ? 0.8 : (q + r) % 2 ? 0.9 : 0.4, hollow ? 0.22 : lit ? 0.25 : (q + r) % 2 ? 0.7 : 0.22);
    });
    tiles.commit();
    sides.forEach((m, k) => (m.visible = a.e > 0.15 + k * 0.17));
    if (totalTag) fit(totalTag, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && p.total !== null && a.e > 0.85) {
      fired = true;
      sp.go(0, 5.5, 0.8);
    }
  });
}
