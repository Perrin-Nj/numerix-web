// Trips and time spans as lit tracks. route: two legs of a trip (or a trip with a done part and a part still to go, or a far and a near mark): the probe hops to the end and
// the total or the missing distance appears. span: hour ticks with a bar for the length of time; the reveal hops hour by hour or lights one lamp per message.
import { BoxGeometry, CylinderGeometry, Group, Mesh } from 'three';
import type { Ctx } from '../engine';
import { rocketGeo, tokenGeo } from '../geo';
import { PAL, arc, colour, counted, ease, fit, mesh, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

const X0 = -6;
const W = 12;
const Z = 1.2;

function walker(c: Ctx, token: string) {
  const g = new Group();
  const m = new Mesh(c.own(token === 'mini' ? rocketGeo() : tokenGeo(token as never).scale(2.2, 2.2, 2.2)), solid(c));
  m.castShadow = true;
  g.add(m);
  c.root.add(g);
  return g;
}

export function route(c: Ctx, p: Extract<BayPlan, { kind: 'route' }>) {
  const { mode, a, b } = p;
  const total = mode === 'route' ? a + b : a; // remain and two: a is the whole trip
  const X = (v: number) => X0 + (W * v) / total;
  const done = mode === 'route' ? a : b; // leg 1 end (route: first leg; remain: done part; two: the near mark)
  const slab = mesh(c, new BoxGeometry(W + 1.4, 0.2, 1.4), colour(c, '#5b4f78', { roughness: 0.7 }));
  slab.position.set(0, 0.1, Z);
  const earth = mesh(c, new CylinderGeometry(0.7, 0.7, 0.3, 14), colour(c, PAL.teal, { emissive: 0.3 }));
  earth.position.set(X0 - 0.6, 0.35, Z);
  const leg = (from: number, to: number, hex: string, ghost: boolean) => {
    const m = mesh(c, new BoxGeometry(Math.max(X(to) - X(from), 0.05), 0.25, 1.0), colour(c, hex, { emissive: ghost ? 0.1 : 0.35, opacity: ghost ? 0.35 : undefined }), false);
    m.position.set((X(from) + X(to)) / 2, 0.3, Z);
    return m;
  };
  const end = mode === 'route' ? a + b : a;
  leg(0, done, PAL.teal, false);
  const leg2 = leg(done, end, PAL.amber, mode !== 'route');
  const flag = mesh(c, new CylinderGeometry(0.06, 0.06, 1.6, 5), colour(c, PAL.pink, { emissive: 0.4 }), false);
  flag.position.set(X(end), 1.1, Z);
  plate(c, `${mode === 'route' ? a : mode === 'remain' ? b : b} km`, 'n', X(done / 2), 1.5, Z + 0.8, 1);
  if (mode === 'route') plate(c, `${b} km`, 'q', X(a + b / 2), 1.5, Z + 0.8, 1);
  else if (mode === 'remain') {
    plate(c, p.ans === null ? '?' : `${p.ans} km`, p.ans === null ? 'q' : 'win', X(done + (end - done) / 2), 1.5, Z + 0.8, 1);
    plate(c, `${a} km`, 'q', 0, 3.3, Z, 1);
  } else {
    plate(c, `${a} km`, 'q', X(end), 1.5, Z + 0.8, 1);
    plate(c, p.ans === null ? '?' : `${p.ans} km`, p.ans === null ? 'q' : 'win', X(done + (end - done) / 2), 2.6, Z, 1);
  }
  const hero = walker(c, p.token);
  const mod = mode === 'two' ? walker(c, 'crate') : null;
  const total1 = mode === 'route' && p.ans !== null ? plate(c, `${p.ans} km`, 'win', X(end), 3.2, Z, 1.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((an) => {
    const enter = pop((an.enter * 2 - 0.2) / 0.8);
    const f = ease((an.e - 0.15) / 0.6);
    const toX = mode === 'two' ? X(end) : X(done);
    const endX = X(end);
    const hx = mode === 'two' ? endX : arc(toX, endX, f, 2.4).v;
    hero.position.set(hx, 0.4 + (mode === 'two' ? 0 : arc(toX, endX, f, 2.4).y), Z);
    hero.scale.setScalar(Math.max(enter, 0.001) * (p.token === 'mini' ? 0.8 : 1));
    if (mod) {
      mod.position.set(X(done), 0.4, Z);
      mod.scale.setScalar(Math.max(enter, 0.001) * 1.4);
    }
    leg2.scale.y = 1 + (p.ans !== null ? 0.4 * f : 0);
    if (total1) fit(total1, ease(an.e * 2 - 0.9));
    if (!fired && an.ok && p.ans !== null && f >= 1) {
      fired = true;
      sp.go(endX, 1.2, Z);
    }
  });
}

export function span(c: Ctx, p: Extract<BayPlan, { kind: 'span' }>) {
  const { hours, lenH } = p;
  const X = (h: number) => X0 + (W * h) / hours;
  const slab = mesh(c, new BoxGeometry(W + 1, 0.2, 1.2), colour(c, '#5b4f78', { roughness: 0.7 }));
  slab.position.set(0, 0.1, Z);
  const bar = mesh(c, new BoxGeometry(Math.max(X(lenH) - X(0), 0.05), 0.3, 0.9), colour(c, PAL.gold, { emissive: 0.4, opacity: 0.6 }), false);
  bar.position.set((X(0) + X(lenH)) / 2, 0.3, Z);
  const ticks = counted(c, new BoxGeometry(0.1, 0.14, 0.9), colour(c, '#ffffff', { roughness: 0.5 }), hours + 1);
  plate(c, p.start, 'q', X(0), 1.6, Z + 0.8, 1);
  if (p.end) plate(c, p.end, 'q', X(lenH), 1.6, Z + 0.8, 1);
  if (p.every > 0) plate(c, `${p.every} min`, 'q', 0, 2.8, Z, 1);
  const hero = walker(c, p.token);
  const chips = p.hops.map((t, k) => ({ sp: plate(c, t, 'n', X(Math.min(k + 0.5, lenH)), 2.0, Z + 0.4, 0.9), at: Math.min(k + 0.5, lenH) }));
  const lamps = Array.from({ length: p.msgs }, (_, k) => ({ sp: plate(c, `${k + 1}`, 'n', X((((k + 1) * p.every) / 60)), 2.0, Z + 0.4, 0.9), at: ((k + 1) * p.every) / 60 }));
  const totalTag = p.total ? plate(c, p.total, 'win', X(lenH / 2), 3.4, Z, 1.2) : null;
  const sp = sparkles(c);
  let fired = false;
  c.tick((an) => {
    const enter = pop((an.enter * 2 - 0.2) / 0.8);
    const f = ease((an.e - 0.1) / 0.7);
    const moving = true; // the traveller always crosses the bar at the reveal, with hop chips or lamps when the question has them
    hero.position.set(X(moving ? lenH * f : 0), 0.4 + (moving ? Math.abs(Math.sin(f * Math.PI * Math.max(p.hops.length, 2))) * 0.6 : 0), Z);
    hero.scale.setScalar(Math.max(enter, 0.001) * (p.token === 'mini' ? 0.8 : 1));
    for (let k = 0; k <= hours; k++) ticks.set(k, X(k), 0.3, Z, Math.max(enter, 0.001));
    ticks.commit();
    [...chips, ...lamps].forEach((q) => fit(q.sp, f >= q.at / Math.max(lenH, 0.001) - 0.02 ? 1 : 0.001));
    if (totalTag) fit(totalTag, ease(an.e * 2 - 0.9));
    if (!fired && an.ok && p.total && f >= 1) {
      fired = true;
      sp.go(X(lenH), 1.2, Z);
    }
  });
}
