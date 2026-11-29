// A standing board table: checkered tiles, the question's own pieces or objects on their own squares, edge coordinates. The reveal glides the moving piece along its
// legal path (corner by corner), leaves a lit trail and lights the target squares one by one.
import { BoxGeometry, Group, Mesh, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { PAL, colour, counted, ease, fit, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

export function board(c: Ctx, p: Extract<BayPlan, { kind: 'board' }>) {
  const t = Math.min(10 / p.cols, 6 / p.rows, 1.35);
  const g = new Group();
  g.position.set(0, 2.5, 0.3);
  g.rotation.x = -0.55;
  c.root.add(g);
  const px = (x: number) => (x - (p.cols + 1) / 2) * t;
  const py = (y: number) => (p.yUp ? 1 : -1) * (y - (p.rows + 1) / 2) * t;
  const tiles = counted(c, new BoxGeometry(t * 0.98, t * 0.98, 0.16).translate(0, 0, -0.08), colour(c, '#ffffff', { roughness: 0.7 }), p.cols * p.rows);
  tiles.mesh.removeFromParent();
  g.add(tiles.mesh);
  for (let r = 1; r <= p.rows; r++) {
    for (let q = 1; q <= p.cols; q++) {
      const dark = (q + r + (p.dark ? 1 : 0)) % 2 === 0;
      tiles.set((r - 1) * p.cols + q - 1, px(q), py(r), 0, 1);
      const rgb: [number, number, number] = p.checker === 'chess' ? (dark ? [0.5, 0.3, 0.16] : [1, 0.94, 0.8]) : dark ? [0.56, 0.85, 0.82] : [1, 0.83, 0.42];
      tiles.tint((r - 1) * p.cols + q - 1, rgb[0], rgb[1], rgb[2]);
    }
  }
  tiles.commit();
  // pieces: one instanced mesh per kind of object, standing on the tile (local +z is up from the board)
  const kinds = [...new Set(p.cells.map((q) => q.token))];
  const meshes = kinds.map((k) => {
    const n = p.cells.filter((q) => q.token === k).length;
    const m = counted(c, tokenGeo(k).rotateX(Math.PI / 2), solid(c), n);
    m.mesh.removeFromParent();
    g.add(m.mesh);
    return { k, m };
  });
  const slotOf = new Map<number, { mi: number; i: number }>();
  const counters = new Array(kinds.length).fill(0) as number[];
  p.cells.forEach((cell, k) => {
    const mi = kinds.indexOf(cell.token);
    slotOf.set(k, { mi, i: counters[mi]!++ });
  });
  if (!p.bare && p.cols <= 10 && p.rows <= 10) {
    for (let q = 1; q <= p.cols; q++) g.add(plate(c, p.checker === 'chess' ? 'abcdefghijkl'[q - 1]! : `${q}`, 'n', px(q), py(p.yUp ? 0 : p.rows + 1), 0.3, 0.9));
    for (let r = 1; r <= p.rows; r++) g.add(plate(c, `${r}`, 'n', px(0), py(r), 0.3, 0.9));
  }
  // the moving piece and its path (only at the reveal)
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
    const m = new Mesh(c.own(new BoxGeometry(1, 0.1, 0.1)), colour(c, PAL.gold, { emissive: 0.8 }));
    m.position.set((px(a.x) + px(b.x)) / 2, (py(a.y) + py(b.y)) / 2, 0.12);
    m.scale.x = Math.hypot(px(b.x) - px(a.x), py(b.y) - py(a.y));
    m.rotation.z = Math.atan2(py(b.y) - py(a.y), px(b.x) - px(a.x));
    g.add(m);
    return m;
  });
  const marks = (p.marks ?? []).map((q) => {
    const m = new Mesh(c.own(new TorusGeometry(t * 0.4, 0.06, 6, 18)), colour(c, q.good ? PAL.gold : PAL.teal, { emissive: 0.7 }));
    m.position.set(px(q.x), py(q.y), 0.2);
    g.add(m);
    return m;
  });
  const ans = p.ans !== null ? plate(c, `${p.ans}`, 'win', 0, 6.3, 0.8, 1.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    p.cells.forEach((cell, k) => {
      const s = slotOf.get(k)!;
      let x = px(cell.x);
      let y = py(cell.y);
      let z = 0;
      if (k === startIdx && pts.length > 1) {
        const f = ease((a.e - 0.1) / 0.65) * (pts.length - 1);
        const j = Math.min(Math.floor(f), pts.length - 2);
        const u = f - j;
        x = px(pts[j]!.x + (pts[j + 1]!.x - pts[j]!.x) * u);
        y = py(pts[j]!.y + (pts[j + 1]!.y - pts[j]!.y) * u);
        z = Math.sin(u * Math.PI) * 0.4;
      }
      meshes[s.mi]!.m.set(s.i, x, y, z, t * 1.15 * pop((a.enter * 2 - 0.15 - k * 0.04) / 0.5));
    });
    meshes.forEach((q) => q.m.commit());
    trail.forEach((m, k) => (m.visible = a.e > 0.1 + k * 0.1));
    marks.forEach((m, k) => {
      m.visible = a.e > 0.3 + k * 0.08;
      m.scale.setScalar(1 + 0.12 * Math.sin(a.t * 6 + k));
    });
    if (ans) fit(ans, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && a.e > 0.8 && (pts.length > 1 || marks.length)) {
      fired = true;
      sp.go(0, 4.5, 1);
    }
  });
}
