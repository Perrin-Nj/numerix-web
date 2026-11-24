import { Mesh, MathUtils, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { colour, counted, ease, fit, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

const stepLabel = (a: number, b: number) => (a !== 0 && b % a === 0 && b / a > 1 && Number.isInteger(b / a) ? `×${b / a}` : b >= a ? `+${b - a}` : `−${a - b}`);

// A constellation as stepping stones: big numbered stars in a row on the floor, a labelled jump arc between each two, and an empty ghost star at the end. The reveal fills the
// ghost with the next term and labels the last jump. The next value comes from the bound numbers and shows only at the reveal.
export function chain(c: Ctx, p: Extract<BayPlan, { kind: 'chain' }>) {
  c.focus = true;
  c.pitch = 0.95;
  const stepOnly = p.step !== null; // the text gives only the step: four empty stars joined by arcs marked with it
  const n = stepOnly ? 4 : p.vals.length + 1;
  const token = (p.token as string) === 'comet' ? 'star' : p.token;
  const all = p.next !== null ? [...p.vals, p.next] : p.vals;
  const sx = 10.8 / Math.max(n - 1, 1);
  const sc = Math.min(3.2, sx * 0.95);
  const pos = Array.from({ length: n }, (_, k) => ({ x: -5.4 + sx * k, y: 0.9 }));
  const stars = counted(c, tokenGeo(token as never), solid(c), Math.max(n - 1, 1));
  stars.mesh.count = stepOnly ? 0 : n - 1;
  const ghost = new Mesh(c.own(tokenGeo(token as never)), colour(c, '#cfe8ff', { opacity: 0.35, emissive: 0.4 }));
  ghost.position.set(pos[n - 1]!.x, pos[n - 1]!.y, 0);
  c.root.add(ghost);
  const gh = [ghost];
  if (stepOnly) {
    for (let k = 0; k < n - 1; k++) {
      const m = new Mesh(ghost.geometry, ghost.material);
      m.position.set(pos[k]!.x, pos[k]!.y, 0);
      c.root.add(m);
      gh.push(m);
    }
  }
  const arcs = pos.slice(1).map((b, k) => {
    const a = pos[k]!;
    const m = new Mesh(c.own(new TorusGeometry(1, 0.07, 6, 24, Math.PI)), colour(c, '#bfe6ff', { emissive: 0.9 }));
    m.position.set((a.x + b.x) / 2, 1.6, 0);
    m.scale.set((b.x - a.x) / 2, 0.001, 1);
    c.root.add(m);
    return m;
  });
  const lab = (k: number) => (stepOnly ? `+${p.step}` : k + 1 < all.length ? stepLabel(all[k]!, all[k + 1]!) : '?');
  p.vals.forEach((v, k) => plate(c, `${v}`, 'n', pos[k]!.x, 0.3, 1.5, 1.2));
  if (stepOnly) for (let k = 0; k < n - 1; k++) plate(c, '?', 'q', pos[k]!.x, 0.3, 1.5, 1.2);
  if (p.next === null) plate(c, '?', 'q', pos[n - 1]!.x, 0.3, 1.5, 1.2); // the blank is replaced by the answer at the reveal
  // the jumps between the known stars are told; the last one (to the blank) shows its step at the reveal
  const known = stepOnly ? n - 1 : p.vals.length - 1;
  const told = (k: number) => stepOnly || (k < known ? !p.rule || p.next !== null : p.next !== null); // a rule question hides its rule until the reveal
  const jumps = arcs.map((_, k) => (told(k) ? plate(c, lab(k), 'out', (pos[k]!.x + pos[k + 1]!.x) / 2, 2.9, 0, 1.1) : null));
  const tags = p.next !== null ? plate(c, `${p.next}`, 'win', pos[n - 1]!.x, 0.3, 1.5, 1.4) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let k = 0; k < n - 1; k++) stars.set(k, pos[k]!.x, pos[k]!.y + Math.sin(a.t * 1.6 + k) * 0.08, 0, pop((a.enter * 2 - 0.15 - k * 0.15) / 0.5) * sc, a.t * 0.5 + k);
    stars.commit();
    const f = ease(a.e * 1.6 - 0.3);
    gh.forEach((m, i) => {
      m.scale.setScalar(Math.max(pop(a.enter * 2 - 0.2 - 0.15 * (n - 1)), 0.001) * sc * (i === 0 ? 1 + f * 0.1 : 1));
      m.position.y = pos[0]!.y + Math.sin(a.t * 1.6) * 0.08;
    });
    (ghost.material as import('three').MeshStandardMaterial).opacity = MathUtils.lerp(0.35, 1, f);
    arcs.forEach((m, k) => {
      const last = !stepOnly && k >= known;
      m.scale.y = Math.max(1.3 * ease(a.enter * 1.5 - 0.2 - k * 0.12) * (last ? (p.next === null ? 0.5 : f) : 1), 0.001);
    });
    if (tags) fit(tags, 1.2 * f);
    jumps.forEach((s, k) => {
      if (!s) return;
      const last = !stepOnly && k >= known;
      fit(s, last || p.rule ? ease(a.e * 2 - 0.4 - k * 0.05) : ease(a.enter * 1.6 - 0.4 - k * 0.1));
    });
    if (!fired && a.ok && p.next !== null && f > 0.9) {
      fired = true;
      sp.go(pos[n - 1]!.x, pos[n - 1]!.y + 0.5, 0);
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
