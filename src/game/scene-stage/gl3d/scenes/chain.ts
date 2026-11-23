// A constellation: numbered stars hovering on an arc, joined by beams of light, and one empty ghost star at the end. The reveal fills it with the next term
// (rule mode also labels each beam with its step). The next value comes from the bound numbers and shows only at the reveal.
import { BoxGeometry, Mesh, MathUtils } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { colour, counted, ease, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

export function chain(c: Ctx, p: Extract<BayPlan, { kind: 'chain' }>) {
  const n = p.vals.length + 1;
  const pos = Array.from({ length: n }, (_, k) => ({ x: -5.4 + (10.8 * k) / (n - 1), y: 3.1 + Math.sin((k / (n - 1)) * Math.PI * 1.1 + 0.3) * 1.1 + (k % 2) * 0.35 }));
  const stars = counted(c, tokenGeo(p.token), solid(c), n - 1);
  const ghost = new Mesh(c.own(tokenGeo(p.token)), colour(c, '#cfe8ff', { opacity: 0.3, emissive: 0.4 }));
  ghost.position.set(pos[n - 1]!.x, pos[n - 1]!.y - 0.5, 0.4);
  c.root.add(ghost);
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
  plate(c, '?', 'q', pos[n - 1]!.x, pos[n - 1]!.y + 1.2, 0.4, 0.9);
  const tags = p.next !== null ? plate(c, `${p.next}`, 'win', pos[n - 1]!.x, pos[n - 1]!.y + 1.2, 0.5, 1.2) : null;
  const steps = p.rule && p.next !== null ? p.vals.concat(p.next).slice(1).map((v, k) => plate(c, `${v >= p.vals.concat(p.next!)[k]! ? '+' : '−'}${Math.abs(v - p.vals.concat(p.next!)[k]!)}`, 'q', (pos[k]!.x + pos[k + 1]!.x) / 2, (pos[k]!.y + pos[k + 1]!.y) / 2 - 0.5, 0.6, 0.7)) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    for (let k = 0; k < n - 1; k++) stars.set(k, pos[k]!.x, pos[k]!.y - 0.5 + Math.sin(a.t * 1.6 + k) * 0.1, 0.4, pop((a.enter * 2 - 0.15 - k * 0.15) / 0.5) * 1.5, a.t * 0.5 + k);
    stars.commit();
    const f = ease(a.e * 1.6 - 0.3);
    ghost.scale.setScalar(Math.max(pop(a.enter * 2 - 0.2 - 0.15 * (n - 1)), 0.001) * 1.5 * (1 + f * 0.1));
    ghost.position.y = pos[n - 1]!.y - 0.5 + Math.sin(a.t * 1.6) * 0.1;
    (ghost.material as import('three').MeshStandardMaterial).opacity = MathUtils.lerp(0.3, 1, f);
    beams.forEach((b, k) => (b.scale.x = b.scale.y = 1 + 0.5 * Math.sin(a.t * 4 - k)));
    if (tags) tags.scale.set(1.6 * 1.2 * f, 0.8 * 1.2 * f, 1);
    steps.forEach((s, k) => s.scale.set(1.6 * 0.7 * ease(a.e * 2 - 0.4 - k * 0.1), 0.8 * 0.7 * ease(a.e * 2 - 0.4 - k * 0.1), 1));
    if (!fired && a.ok && p.next !== null && f > 0.9) {
      fired = true;
      sp.go(pos[n - 1]!.x, pos[n - 1]!.y, 0.4);
    }
  });
}
