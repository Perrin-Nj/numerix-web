// Trips and time spans as lit tracks. route: two legs of a trip (or a trip with a done part and a part still to go, or a far and a near mark): the probe hops to the end and
// the total or the missing distance appears. span: hour ticks with a bar for the length of time; the reveal hops hour by hour or lights one lamp per message.
import { BoxGeometry, CylinderGeometry, Group, Mesh, type Sprite, TorusGeometry } from 'three';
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

const nf = (n: number) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

/** A big ruler per trip. Lane A is the trip as told (legs with jump arcs and their km); on a rounding question the reveal adds lane B: the same trip with every number rounded, the rounded legs side by side and the rounded landing mark with its number. */
export function route(c: Ctx, p: Extract<BayPlan, { kind: 'route' }>) {
  c.focus = true;
  c.pitch = 1.25;
  const { mode, a, b, rnd } = p;
  const whole = mode === 'route' ? a + b : a;
  const rWhole = rnd ? (mode === 'route' ? rnd.a + rnd.b : rnd.a) : whole;
  const span = Math.max(whole, rWhole);
  const X = (v: number) => X0 + (W * v) / span;
  const zA = rnd ? -2.2 : -0.4;
  const zB = 1.9;
  const done = mode === 'route' ? a : b; // end of the first leg (remain/two: the part already done)
  const bar = (from: number, to: number, hex: string, z: number, ghost = false, thick = 1.5) => {
    const m = mesh(c, new BoxGeometry(Math.max(X(to) - X(from), 0.05), 0.35, thick), colour(c, hex, { emissive: ghost ? 0.1 : 0.35, opacity: ghost ? 0.4 : undefined }), false);
    m.position.set((X(from) + X(to)) / 2, 0.3, z);
    return m;
  };
  const jump = (from: number, to: number, z: number, h: number, hex: string) => {
    const m = mesh(c, new TorusGeometry(1, 0.07, 6, 28, Math.PI), colour(c, hex, { emissive: 0.5 }), false);
    m.scale.set(Math.max((X(to) - X(from)) / 2, 0.05), 0.001, 1);
    m.position.set((X(from) + X(to)) / 2, 0.55, z);
    return { m, h };
  };
  const slab = (z: number) => {
    const s = mesh(c, new BoxGeometry(W + 1.6, 0.2, 2.1), colour(c, '#4a3f66', { roughness: 0.7 }));
    s.position.set(0, 0.1, z);
  };
  slab(zA);
  if (rnd) slab(zB);
  const flag = (v: number, z: number) => {
    const f = mesh(c, new CylinderGeometry(0.06, 0.06, 1.4, 5), colour(c, PAL.pink, { emissive: 0.4 }), false);
    f.position.set(X(v), 0.9, z);
  };
  flag(0, zA);
  flag(whole, zA);
  const arcs: { m: Mesh; h: number }[] = [];
  // lane A
  if (mode === 'route') {
    bar(0, a, PAL.teal, zA);
    bar(a, a + b, PAL.amber, zA);
    arcs.push(jump(0, a, zA, 3.2, PAL.teal), jump(a, a + b, zA, 3.2, PAL.amber));
    plate(c, `${nf(a)} km`, 'n', X(a / 2), 3.6, zA, 1);
    plate(c, `${nf(b)} km`, 'q', X(a + b / 2), 3.6, zA, 1);
  } else {
    bar(0, done, PAL.teal, zA);
    bar(done, whole, PAL.amber, zA, p.ans === null);
    arcs.push(jump(done, whole, zA, 3.2, PAL.amber));
    plate(c, `${nf(done)} km`, 'n', X(done / 2), 1.6, zA + 1.2, 1);
    plate(c, `${nf(whole)} km`, 'q', X(whole / 2), 0.2, zA - 1.4, 1);
    plate(c, p.ans === null ? '?' : `${rnd ? '\u2248 ' : ''}${nf(p.ans)} km`, p.ans === null ? 'q' : 'win', X(done + (whole - done) / 2), 3.6, zA, 1.2);
  }
  // lane B: the rounded trip
  const tops: { sp: Sprite; at: number }[] = [];
  if (rnd) {
    if (mode === 'route') {
      bar(0, rnd.a, PAL.teal, zB);
      bar(rnd.a, rnd.a + rnd.b, PAL.amber, zB);
      tops.push({ sp: plate(c, nf(rnd.a), 'n', X(rnd.a / 2), 1.6, zB, 1), at: 0.45 }, { sp: plate(c, nf(rnd.b), 'n', X(rnd.a + rnd.b / 2), 1.6, zB, 1), at: 0.55 });
    } else {
      bar(0, rnd.b, PAL.teal, zB);
      bar(rnd.b, rnd.a, PAL.amber, zB);
      tops.push({ sp: plate(c, nf(rnd.b), 'n', X(rnd.b / 2), 1.6, zB, 1), at: 0.45 });
    }
    if (mode === 'route') tops.push({ sp: plate(c, `${rnd.est ? '2248 ' : ''}${nf(p.ans!)} km`, 'win', X(rWhole), 2.8, zB, 1.2), at: 0.75 });
    // the exact marks drop onto the rounded ones
    for (const [ex, ro] of mode === 'route' ? [[a, rnd.a], [a + b, rnd.a + rnd.b]] : [[done, rnd.b], [whole, rnd.a]]) {
      const l = mesh(c, new BoxGeometry(0.08, 0.05, zB - zA), colour(c, '#ffffff', { opacity: 0.55 }), false);
      l.position.set(X((ex! + ro!) / 2), 0.55, (zA + zB) / 2);
      l.rotation.y = Math.atan2(X(ro!) - X(ex!), zB - zA) ;
      l.scale.z = 1 / Math.max(Math.cos(l.rotation.y), 0.2);
    }
  } else if (mode === 'route' && p.ans !== null) tops.push({ sp: plate(c, `${nf(p.ans)} km`, 'win', X(whole), 2.4, zA + 1.3, 1.2), at: 0.7 });
  else if (mode === 'route') plate(c, '?', 'q', X(whole), 2.4, zA + 1.3, 1.4);
  const hero = walker(c, p.token);
  const sp = sparkles(c);
  let fired = false;
  c.tick((an) => {
    const enter = pop((an.enter * 2 - 0.2) / 0.8);
    const f = ease((an.e - 0.1) / 0.6);
    const from = mode === 'route' ? 0 : done;
    const mid = mode === 'route' ? a : done;
    const f1 = p.ans === null ? 0 : mode === 'route' ? Math.min(f * 2, 1) : f;
    const f2 = Math.max(f * 2 - 1, 0);
    const k = mode === 'route' ? (f2 > 0 ? arc(mid, whole, f2, 2.4) : arc(from, mid, f1, 2.4)) : arc(from, whole, f, 2.4);
    hero.position.set(X(k.v), 0.55 + k.y, zA);
    hero.scale.setScalar(Math.max(enter, 0.001) * (p.token === 'mini' ? 0.9 : 1.1));
    arcs.forEach((q, i) => (q.m.scale.y = Math.max(q.h * ease(an.enter * 1.5 - 0.2 - i * 0.2), 0.001)));
    tops.forEach((q) => fit(q.sp, ease((an.e - q.at) * 5)));
    if (!fired && an.ok && p.ans !== null && f >= 1) {
      fired = true;
      sp.go(X(whole), 1.2, zA);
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
