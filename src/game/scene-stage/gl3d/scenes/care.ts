// The story's own props in the clinic: a hero (teddy, food bag, rabbit) behind, rows of what the question counts in front (plasters, cats, bowls with carrots).
// Reveal: rows join into one line (add), or each item takes its share tag, and the total lands on the hero.
import { Group, type Mesh } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { ease, fit, mesh, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

type P = Extract<BayPlan, { kind: 'care' }>;
const ANIMAL = new Set(['cat', 'dog', 'rabbit', 'hamster', 'guinea', 'ferret', 'mouse', 'bird']);
const HEAD: Record<string, number> = { giraffe: 2.1, weight: 2.6, plush: 2.5, bag: 2.3, rabbit: 2.1, cat: 2.1, dog: 2.1 };

export function care(c: Ctx, p: P) {
  c.focus = true;
  const sol = solid(c);
  const heroS = HEAD[p.hero] ?? 2.2;
  const hero = mesh(c, tokenGeo(p.hero).clone(), sol);
  hero.position.set(0, 0, -1.8);
  hero.rotation.y = p.hero === 'plush' || p.hero === 'bag' ? 0 : -0.5;
  const hero2 = p.hero2 ? mesh(c, tokenGeo(p.hero2).clone(), sol) : null;
  if (hero2) {
    hero.position.set(-2.4, 0, -1.8);
    hero2.position.set(2.4, 0, -1.8);
  }
  if (p.heroLabel) plate(c, p.heroLabel, 'n', 0, heroS * 1.25 + 0.4, -1.8, 1.3);
  const total = p.rows.reduce((a, r) => a + r.n, 0);
  const rowSp = (n: number) => Math.min(1.05, 8.4 / Math.max(n, 1));
  const items: { m: Group; row: number; k: number; x0: number; z0: number; jx: number; s0: number; sj: number; big: number }[] = [];
  const sj = rowSp(total);
  let off = 0;
  p.rows.forEach((r, ri) => {
    const sp = rowSp(r.n);
    const z0 = 1.9 + ri * 1.7;
    const geo = c.own(tokenGeo(r.token).clone());
    for (let k = 0; k < r.n; k++) {
      const g = new Group();
      const m = mesh(c, geo, sol);
      c.root.remove(m);
      g.add(m);
      if (r.per) {
        const pg = c.own(tokenGeo(r.per.token).clone());
        for (let q = 0; q < r.per.n; q++) {
          const a = (q / r.per.n) * Math.PI * 2;
          const f = mesh(c, pg, sol);
          c.root.remove(f);
          f.position.set(Math.cos(a) * 0.17, 0.34 + (q % 2) * 0.04, Math.sin(a) * 0.17);
          f.rotation.z = 1.2;
          f.scale.setScalar(0.5);
          g.add(f);
        }
      }
      c.root.add(g);
      items.push({ m: g, row: ri, k, x0: (k - (r.n - 1) / 2) * sp * (ANIMAL.has(r.token) ? 1.9 : 1.12), z0, jx: (off + k - (total - 1) / 2) * sj * 1.12, s0: sp, sj, big: ANIMAL.has(r.token) ? 1.8 : 1 });
    }
    off += r.n;
  });
  const labels = p.rows.map((r, ri) => (r.label ? plate(c, r.label, 'q', -(Math.max(p.rows[ri]!.n, 1) - 1) * rowSp(r.n) * 0.56, 1.5, 1.9 + ri * 1.7, 1.05, 14) : null));
  const tags = p.rows.flatMap((r, ri) => (r.tag ? items.filter((i) => i.row === ri).map((i) => ({ i, now: Boolean(r.now), pl: plate(c, r.tag!, r.now ? 'q' : 'win', i.x0, 1.7, i.z0, 1.15) })) : []));
  const sum = p.total ? plate(c, p.total, 'win', 0, heroS * 1.25 + (p.heroLabel ? 1.6 : 0.5), -1.8, 1.4) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    hero.scale.setScalar(Math.max(pop((a.enter * 2 - 0.05) / 0.6), 0.001) * heroS * (hero2 ? 0.8 : 1) * (1 + 0.04 * Math.sin(a.t * 2)));
    hero2?.scale.setScalar(Math.max(pop((a.enter * 2 - 0.05) / 0.6), 0.001) * (HEAD[p.hero2!] ?? 2.2) * 0.8 * (1 + 0.04 * Math.sin(a.t * 2 + 1)));
    const j = p.join && p.total ? ease(a.e * 2 - 0.3) : 0;
    items.forEach((i) => {
      const born = pop((a.enter * 2 - 0.2 - i.row * 0.25 - i.k * 0.04) / 0.5);
      const f = i.row > 0 ? j : j;
      const s = (i.s0 + (i.sj - i.s0) * f) * 0.95 * i.big;
      const hop = Math.sin(f * Math.PI) * 0.8;
      i.m.position.set(i.x0 + (i.jx - i.x0) * f, hop, i.z0 + (1.9 - i.z0) * f);
      i.m.scale.setScalar(Math.max(born, 0.001) * s * 1.25);
    });
    labels.forEach((l, ri) => l && fit(l, ri === 0 || !j ? ease(a.enter * 2 - 0.2 - ri * 0.2) : 1 - j));
    tags.forEach((t, q) => fit(t.pl, t.now ? ease(a.enter * 2 - 0.5) : ease(a.e * 2 - 0.2 - q * 0.15)));
    if (sum) fit(sum, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && a.e > 0.7 && (sum || tags.length)) {
      fired = true;
      sp.go(0, 2.6, 0);
    }
  });
  void (null as unknown as Mesh);
}
