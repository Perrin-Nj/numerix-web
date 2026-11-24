// A constellation: numbered stars hovering on an arc, joined by beams of light, and one empty ghost star at the end. The reveal fills it with the next term
// (rule mode also labels each beam with its step). The next value comes from the bound numbers and shows only at the reveal.
import { BoxGeometry, Mesh, MathUtils } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { colour, counted, ease, fit, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

export function chain(c: Ctx, p: Extract<BayPlan, { kind: 'chain' }>) {
  const stepOnly = p.step !== null; // the text gives only the step: four empty stars joined by arcs marked with it
  const n = stepOnly ? 4 : p.vals.length + 1;
  const pos = Array.from({ length: n }, (_, k) => ({ x: -5.4 + (10.8 * k) / (n - 1), y: 3.1 + Math.sin((k / (n - 1)) * Math.PI * 1.1 + 0.3) * 1.1 + (k % 2) * 0.35 }));
  const stars = counted(c, tokenGeo(p.token), solid(c), Math.max(n - 1, 1));
  stars.mesh.count = stepOnly ? 0 : n - 1;
  const ghost = new Mesh(c.own(tokenGeo(p.token)), colour(c, '#cfe8ff', { opacity: 0.3, emissive: 0.4 }));
  ghost.position.set(pos[n - 1]!.x, pos[n - 1]!.y - 0.5, 0.4);
  c.root.add(ghost);
  if (stepOnly) {
    for (let k = 0; k < n - 1; k++) {
      const m = new Mesh(ghost.geometry, ghost.material);
      m.position.set(pos[k]!.x, pos[k]!.y - 0.5, 0.4);
      m.scale.setScalar(1.5);
      c.root.add(m);
    }
  }
  const beams = pos.slice(1).map((b, k) => {
    const a = pos[k]!;
    const m = new Mesh(c.own(new BoxGeometry(0.07, 0.07, 1)), colour(c, '#bfe6ff', { emissive: 0.9 }));
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.1, 0.4);
    m.lookAt(b.x, b.y + 0.1, 0.4);
    m.scale.z = Math.hypot(b.x - a.x, b.y - a.y) * 0.8;
    c.root.add(m);
    return m;
  });
  p.vals.forEach((v, k) => plate(c, `${v}`, 'n', pos[k]!.x, pos[k]!.y + 1.2, 0.4, 0.9));
  if (stepOnly) for (let k = 0; k < n - 1; k++) plate(c, '?', 'q', pos[k]!.x, pos[k]!.y + 1.2, 0.4, 0.9);
  if (p.next === null) plate(c, '?', 'q', pos[n - 1]!.x, pos[n - 1]!.y + 1.2, 0.4, 0.9); // the blank is replaced by the answer at the reveal
  if (stepOnly) for (let k = 0; k < n - 1; k++) plate(c, `+${p.step}`, 'out', (pos[k]!.x + pos[k + 1]!.x) / 2, (pos[k]!.y + pos[k + 1]!.y) / 2 - 0.5, 0.6, 0.9);
  const tags = p.next !== null ? plate(c, `${p.next}`, 'win', pos[n - 1]!.x, pos[n - 1]!.y + 1.2, 0.5, 1.2) : null;
  const steps = p.rule && p.next !== null ? p.vals.concat(p.next).slice(1).map((v, k) => plate(c, `${v >= p.vals.concat(p.next!)[k]! ? '+' : '−'}${Math.abs(v - p.vals.concat(p.next!)[k]!)}`, 'q', (pos[k]!.x + pos[k + 1]!.x) / 2, (pos[k]!.y + pos[k + 1]!.y) / 2 - 0.5, 0.6, 0.7)) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let k = 0; k < n - 1; k++) stars.set(k, pos[k]!.x, pos[k]!.y - 0.5 + Math.sin(a.t * 1.6 + k) * 0.1, 0.4, pop((a.enter * 2 - 0.15 - k * 0.15) / 0.5) * 2.4, a.t * 0.5 + k);
    stars.commit();
    const f = ease(a.e * 1.6 - 0.3);
    ghost.scale.setScalar(Math.max(pop(a.enter * 2 - 0.2 - 0.15 * (n - 1)), 0.001) * 2.4 * (1 + f * 0.1));
    ghost.position.y = pos[n - 1]!.y - 0.5 + Math.sin(a.t * 1.6) * 0.1;
    (ghost.material as import('three').MeshStandardMaterial).opacity = MathUtils.lerp(0.3, 1, f);
    beams.forEach((b, k) => (b.scale.x = b.scale.y = 1 + 0.5 * Math.sin(a.t * 4 - k)));
    if (tags) fit(tags, 1.2 * f);
    steps.forEach((s, k) => fit(s, ease(a.e * 2 - 0.4 - k * 0.1)));
    if (!fired && a.ok && p.next !== null && f > 0.9) {
      fired = true;
      sp.go(pos[n - 1]!.x, pos[n - 1]!.y, 0.4);
    }
  });
}

/** Piles of stars in columns (nights of star counts, or an arithmetic series): one instanced draw call, one plate per column. */
export function cols(c: Ctx, p: Extract<BayPlan, { kind: 'cols' }>) {
  const n = p.vals.length;
  const mx = Math.max(...p.vals, 1);
  const k0 = Math.ceil(Math.sqrt(mx));
  const sz = Math.min(0.9, 9.5 / (n * (k0 + 1)), 4 / Math.ceil(mx / k0));
  const total = p.vals.reduce((s, v, i) => s + (p.hideLast && i === p.vals.length - 1 ? 0 : v), 0);
  const inst = counted(c, tokenGeo(p.token), solid(c), Math.max(total, 1));
  inst.mesh.count = total;
  const slot = 11 / n;
  const items: { x: number; y: number; z: number; k: number }[] = [];
  p.vals.forEach((v, col) => {
    if (p.hideLast && col === p.vals.length - 1) {
      plate(c, '?', 'q', -5.5 + slot * (col + 0.5), 1.6, 0.6, 1);
      return;
    }
    const cc = Math.min(k0, Math.max(v, 1));
    for (let j = 0; j < v; j++) items.push({ x: -5.5 + slot * (col + 0.5) + ((j % cc) - (cc - 1) / 2) * sz * 1.05, y: Math.floor(j / cc) * sz * 0.95, z: 0.6, k: items.length });
    plate(c, `${v}`, 'n', -5.5 + slot * (col + 0.5), Math.ceil(v / cc) * sz * 0.95 + 1.4, 0.6, 1);
  });
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    items.forEach((it) => inst.set(it.k, it.x, it.y + Math.sin(stag(a.e, it.k, items.length, 0.1, 0.8) * Math.PI) * 0.5, it.z, sz * 2.4 * pop((a.enter * 2 - 0.1 - it.k * Math.min(0.02, 0.85 / Math.max(items.length, 1))) / 0.5)));
    inst.commit();
    if (!fired && a.ok && a.e > 0.7) {
      fired = true;
      sp.go(0, 3.5, 0.6);
    }
  });
}
