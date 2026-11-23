// Charts as standing stacks of the story's objects (bars) or rows of them (pictograph). Up to 40 are drawn one by one so they can be counted; a bigger bar is a lit column with its number.
import { BoxGeometry } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { PAL, colour, counted, mesh, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

export function bars(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  const n = p.items.length;
  const big = (v: number) => v > 40;
  const total = p.items.reduce((s, i) => s + (big(i.v) ? 0 : i.v), 0);
  const inst = counted(c, tokenGeo(p.token), solid(c), Math.max(total, 1));
  inst.mesh.count = total;
  const maxSmall = Math.max(...p.items.filter((i) => !big(i.v)).map((i) => i.v), 1);
  const pos: { x: number; y: number; z: number; k: number; col: number }[] = [];
  const columns: { sx: number; h: number; v: number }[] = [];
  if (!p.pict) {
    const slot = 11 / n;
    p.items.forEach((it, col) => {
      const cx = -5.5 + slot * (col + 0.5);
      const w = it.v <= 12 ? 1 : it.v <= 24 ? 2 : 4;
      const sz = Math.min(0.62, (0.85 * slot) / w, 5 / Math.ceil(maxSmall / w));
      if (big(it.v)) {
        const h = Math.max(1, (it.v / p.max) * 4.6);
        const slab = mesh(c, new BoxGeometry(Math.min(1.2, slot * 0.6), h, 0.8), colour(c, PAL.gold, { emissive: 0.35, roughness: 0.4 }));
        slab.position.set(cx, h / 2, 0.6);
        columns.push({ sx: cx, h, v: it.v });
        plate(c, `${it.v}`, 'n', cx, h + 0.9, 0.6, 1);
      } else {
        for (let j = 0; j < it.v; j++) pos.push({ x: cx + ((j % w) - (w - 1) / 2) * sz * 1.05, y: Math.floor(j / w) * sz * 1.0, z: 0.6, k: pos.length, col });
      }
      if (it.label) plate(c, it.label, 'q', cx, -0.1 + 0.55, 1.6, 0.9);
    });
  } else {
    const maxC = Math.max(...p.items.map((i) => i.v), 1);
    const sz = Math.min(0.62, 8 / maxC, 4.4 / n);
    p.items.forEach((it, row) => {
      const y = (n - 1 - row) * Math.min(sz * 1.6, 1.4);
      for (let j = 0; j < it.v; j++) pos.push({ x: -4.2 + j * sz * 1.05, y, z: 0.6, k: pos.length, col: row });
      if (it.label) plate(c, it.label, 'q', -5.6, y + 0.5, 0.8, 0.9);
    });
  }
  const sc = p.pict ? Math.min(0.62, 8 / Math.max(...p.items.map((i) => i.v), 1), 4.4 / n) * 1.6 : Math.min(1.7, (11 / n / (p.items.some((i) => i.v > 12) ? 3 : 1)) * 0.8 + 0.4);
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    pos.forEach((q) => {
      const wave = Math.sin(stag(a.e, q.col, n, 0.1, 0.8, 0.3) * Math.PI) * 0.6; // the stacks hop one column at a time
      inst.set(q.k, q.x, q.y + wave, q.z, sc * pop((a.enter * 2 - 0.1 - q.col * 0.12) / 0.5));
    });
    inst.commit();
    if (!fired && a.ok && a.e > 0.8) {
      fired = true;
      sp.go(0, 4, 0.6);
    }
  });
}
