// Redesigned space scenes (comprehension brief): one focus, big objects, big digits on or above the object, the operation shown by motion at the reveal,
// the question frame shows the situation and a big glowing "?" where the answer goes. Every scene hides the gantry (c.focus) and is auto-framed by the engine.
import { BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from 'three';
import type { Ctx } from '../engine';
import { crateGeo, rocketGeo, tankFrameGeo, tokenGeo } from '../geo';
import { PAL, arc, colour, counted, ease, fit, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

const D = 1.8; // plate scale of a main digit: about 28 px on a phone once the scene is framed
const win = (e: number, from: number, to: number) => ease((e - from) / Math.max(to - from, 0.01));

/** n packets of m (a tray holding exactly m of the object, its count under it) plus loose ones: the packets lift one by one and a running total counts up. */
export function packets(c: Ctx, p: Extract<BayPlan, { kind: 'pile' }>) {
  c.focus = true;
  c.pitch = 1.5;
  const n = p.a;
  const per = p.b;
  const loose = p.c;
  const slot = 4.1;
  const narrow = (c.aspect ?? 1.7) < 1.2; // portrait: three trays a row, the loose ones on a row of their own, so the scene uses the height
  const perRow = narrow ? Math.min(n, 3) : n > 3 ? Math.ceil(n / 2) : n;
  const rowsN = Math.ceil(n / perRow) + (narrow && loose ? 1 : 0);
  const width = perRow * slot + (loose && !narrow ? 5 : 0);
  const x0 = -width / 2 + slot / 2;
  const bz = (i: number) => (Math.floor(i / perRow) - (rowsN - 1) / 2) * 4.3;
  const bxs = (i: number) => x0 + (i % perRow) * slot;
  const sol = solid(c);
  const sp = sparkles(c);
  const each = per <= 12; // up to 12 objects are drawn one by one in the tray; more: one big object and the count
  const k = each ? Math.ceil(Math.sqrt(per)) : 1;
  const rows = each ? Math.ceil(per / k) : 1;
  const sc = each ? Math.min(2.2, 3.1 / Math.max(k, rows) / 1.05) : 3.4;
  const trays = counted(c, new BoxGeometry(3.5, 0.3, 3.5), colour(c, '#b9824d', { roughness: 0.9 }), n);
  trays.mesh.userData.counted = false;
  const inTray = each ? per : 1;
  const stars = counted(c, tokenGeo(p.token), sol, n * inTray + loose);
  if (each) c.expect = n * per + loose;
  const lx = narrow ? -1.5 : x0 + perRow * slot + 0.4;
  const lz = narrow ? (rowsN - 1) * 2.15 - 0.7 : 0;
  const spot = (j: number) => ({ x: ((j % k) - (k - 1) / 2) * sc * 1.05, z: (Math.floor(j / k) - (rows - 1) / 2) * sc * 1.05 });
  for (let i = 0; i < n; i++) plate(c, `${per}`, 'q', bxs(i), 0.5, bz(i) + 2.3, D);
  if (loose) plate(c, `+${loose}`, 'q', lx + 1.5, 1.4, lz + 2.4, D);
  const nTot = n + (loose ? 1 : 0);
  const totals = Array.from({ length: nTot }, (_, i) => (i < n ? per * (i + 1) : per * n + loose));
  const q = p.total === null ? plate(c, '?', 'q', 0, 4.2, -(rowsN - 1) * 2.1 - 2.4, 2.4) : null;
  const run = p.total !== null ? totals.map((t, i) => plate(c, `${t}`, i === totals.length - 1 ? 'win' : 'n', 0, 4.2, -(rowsN - 1) * 2.1 - 2.4, 2.2)) : [];
  run.forEach((r) => (r.userData.seq = true));
  const step = Math.min(0.2, 0.7 / Math.max(nTot, 1));
  c.tick((a) => {
    for (let i = 0; i < n; i++) {
      const pp = Math.max(pop((a.enter * 2 - 0.15 - i * 0.15) / 0.5), 0.001);
      const lift = p.total === null ? 0 : Math.sin(win(a.e, 0.1 + i * step, 0.1 + (i + 1.5) * step) * Math.PI) * 0.9;
      trays.set(i, bxs(i), lift, bz(i), pp);
      for (let j = 0; j < inTray; j++) {
        const o = each ? spot(j) : { x: 0, z: 0 };
        stars.set(i * inTray + j, bxs(i) + o.x * pp, 0.25 + lift + (each ? 0.35 * sc : 0.7), bz(i) + o.z * pp, (each ? sc : sc) * pp);
      }
    }
    for (let m = 0; m < loose; m++) {
      const pp = Math.max(pop((a.enter * 2 - 0.3 - m * 0.1) / 0.5), 0.001);
      stars.set(n * inTray + m, lx + (m % 3) * 1.5, 0.5, lz + Math.floor(m / 3) * 1.5, Math.min(sc, 1.5) * pp * (p.total === null ? 1 : 1 + 0.15 * Math.sin(a.t * 6 + m)));
    }
    trays.commit();
    stars.commit();
    if (q) q.scale.set(q.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), q.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    run.forEach((r, i) => {
      const last = i === run.length - 1;
      const on = win(a.e, 0.12 + i * step, 0.2 + i * step);
      const off = last ? 0 : win(a.e, 0.1 + (i + 1) * step, 0.16 + (i + 1) * step);
      fit(r, Math.max(on - off, 0.001));
    });
    if (p.total !== null && a.ok && a.e > 0.9) sp.go(0, 4, -(rowsN - 1) * 2.1);
  });
}

const ROOM_TINT = [0xbfe8c8, 0xcfe3ff, 0xffe0b8, 0xf6cfe6, 0xfff0a8, 0xd9d0ff];
const roomToken = (l: string) => (/serre|green/i.test(l) ? 'ball' : /labo|lab/i.test(l) ? 'flask' : /dock/i.test(l) ? 'crate' : /cuisine|kitchen/i.test(l) ? 'meal' : /gym/i.test(l) ? 'star' : /tour|tower/i.test(l) ? 'canister' : /robot/i.test(l) ? 'person' : 'cell');

/** Rooms in a row: one big tile per room with its icon and its name under it; the reveal walks the crew along the row and counts the rooms. */
export function rooms(c: Ctx, p: Extract<BayPlan, { kind: 'grid' }>) {
  c.focus = true;
  const n = p.cols;
  const slot = 3.1;
  const X = (x: number) => (x - 1 - (n - 1) / 2) * slot;
  const cell = (x: number) => p.cells.find((q) => q.x === x);
  const sol = solid(c);
  const sp = sparkles(c);
  const tiles: Mesh[] = [];
  const icons: Mesh[] = [];
  for (let x = 1; x <= n; x++) {
    const t = new Mesh(c.own(new BoxGeometry(2.7, 0.35, 2.7)), colour(c, '#' + ROOM_TINT[(x - 1) % 6]!.toString(16).padStart(6, '0'), { roughness: 0.8 }));
    t.position.set(X(x), 0.17, 0);
    t.receiveShadow = true;
    c.root.add(t);
    tiles.push(t);
    const cl = cell(x);
    if (cl) {
      const ic = new Mesh(c.own(tokenGeo(roomToken(cl.label)).scale(3.4, 3.4, 3.4)), sol);
      ic.position.set(X(x), 0.35, 0);
      ic.castShadow = true;
      c.root.add(ic);
      icons.push(ic);
      if (cl.label) plate(c, cl.label, 'q', X(x), 0.2, 2.2, 1.35);
    }
  }
  const sel = p.sel.map((k) => p.cells[k]!);
  const from = sel[0];
  const to = sel[1] ?? sel[sel.length - 1];
  const walker = new Mesh(c.own(tokenGeo('person').scale(2.4, 2.4, 2.4)), sol);
  walker.castShadow = true;
  walker.visible = p.mode !== 'count' && !!from;
  c.root.add(walker);
  const counted = p.mode === 'count' ? sel : sel.slice(1, -1);
  const nums = counted.map((q, i) => ({ q, pl: plate(c, `${i + 1}`, 'win', X(q.x), 3.6, 0.6, D) }));
  const ring = new Mesh(c.own(new TorusGeometry(1.5, 0.1, 6, 24)), colour(c, PAL.gold, { emissive: 0.7 }));
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  c.root.add(ring);
  const ask = p.sel.length === 0 ? plate(c, '?', 'q', 0, 4.2, 0.6, 2.4) : null;
  c.tick((a) => {
    tiles.forEach((t, i) => (t.scale.y = Math.max(pop((a.enter * 2 - i * 0.12) / 0.6), 0.001)));
    icons.forEach((m, i) => m.scale.setScalar(Math.max(pop((a.enter * 2 - 0.2 - i * 0.12) / 0.6), 0.001)));
    if (ask) ask.scale.set(ask.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), ask.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (from && to) {
      const f = win(a.e, 0.1, 0.7);
      walker.position.set(X(from.x + (to.x - from.x) * f), 0.4 + Math.abs(Math.sin(f * Math.PI * Math.max(Math.abs(to.x - from.x), 1))) * 0.6, 1.2);
    }
    nums.forEach((nn, i) => fit(nn.pl, win(a.e, 0.15 + i * 0.18, 0.28 + i * 0.18)));
    if (sel.length && p.mode === 'ring') {
      ring.visible = a.e > 0.2;
      ring.position.set(X(sel[0]!.x), 0.5, 0);
    }
    if (sel.length && a.ok && a.e > 0.9) sp.go(X(to!.x), 2, 0.8);
  });
}

/** One tank and the cans that fill it: the story's cans stand in a row with their litres on them; at the reveal each pours in and a running level counts up. */
export function tank1(c: Ctx, p: Extract<BayPlan, { kind: 'tanks' }>) {
  c.focus = true;
  const n = p.vals.length;
  const total = p.vals.reduce((s, v) => s + v, 0);
  const COL = [PAL.amber, PAL.teal, PAL.pink, PAL.lime];
  const frame = c.own(tankFrameGeo());
  const glass = c.own(new CylinderGeometry(0.88, 0.88, 3, 18, 1, true).translate(0, 1.7, 0));
  const liq = c.own(new CylinderGeometry(0.8, 0.8, 3, 18).translate(0, 1.7, 0));
  const tg = new Group();
  tg.scale.setScalar(1.7);
  const fm = new Mesh(frame, solid(c));
  fm.castShadow = true;
  const lq = new Mesh(liq, colour(c, '#4aa8ff', { emissive: 0.25, roughness: 0.3 }));
  const gl = new Mesh(glass, colour(c, '#d9f3ff', { opacity: 0.3, roughness: 0.05 }));
  tg.add(fm, lq, gl);
  const tx = n * 1.6 + 1.2;
  tg.position.set(tx, 0, 0);
  c.root.add(tg);
  const canPlates: ReturnType<typeof plate>[] = [];
  const cans = p.vals.map((v, i) => {
    const g = new Group();
    const body = new Mesh(c.own(new BoxGeometry(2.1, 2.6, 1.4)), colour(c, COL[i % 4]!, { roughness: 0.5 }));
    body.position.y = 1.3;
    body.castShadow = true;
    const cap = new Mesh(c.own(new CylinderGeometry(0.22, 0.22, 0.3, 8)), colour(c, '#2d2140'));
    cap.position.set(0.5, 2.9, 0);
    const handle = new Mesh(c.own(new TorusGeometry(0.35, 0.08, 6, 10)), colour(c, '#2d2140'));
    handle.position.set(-0.45, 2.9, 0);
    g.add(body, cap, handle);
    g.position.set(-tx / 2 + (i - (n - 1) / 2) * 3.0 - 1.6, 0, 0.6);
    c.root.add(g);
    canPlates.push(plate(c, `${v}`, 'q', g.position.x, 4.0, 0.9, D));
    return g;
  });
  void total;
  const sp = sparkles(c);
  const levels = p.vals.map((_, i) => p.vals.slice(0, i + 1).reduce((s, v) => s + v, 0));
  const run = p.total !== null ? levels.map((l, i) => plate(c, `${l}`, i === n - 1 ? 'win' : 'n', 0, 6.0, 0.9, 2.0)) : [];
  run.forEach((r) => (r.userData.seq = true));
  const ask = p.total === null ? plate(c, '?', 'q', 0, 6.0, 0.9, 2.4) : null;
  const cap = p.total !== null && p.capBig ? p.capBig : niceMax(total);
  c.tick((a) => {
    lq.scale.y = 0.02;
    cans.forEach((g, i) => {
      const w0 = 0.1 + i * 0.28;
      const f = win(a.e, w0, w0 + 0.22);
      const home = -tx / 2 + (i - (n - 1) / 2) * 3.0 - 1.6;
      const { v, y } = arc(home, tx - 0.6, f, 3.2);
      g.position.set(p.total === null ? home : f > 0.98 ? home : v, p.total === null ? 0 : f > 0.98 ? 0 : y, 0.6); // after pouring a can returns to its place, empty
      g.rotation.z = p.total === null ? 0 : -Math.sin(Math.min(f * 1.5, 1) * Math.PI) * 1.1;
      g.scale.setScalar(Math.max(pop((a.enter * 2 - 0.1 - i * 0.2) / 0.5), 0.001));
    });
    let lvl = 0;
    if (p.total !== null) {
      p.vals.forEach((v, i) => (lvl += (v / cap) * win(a.e, 0.2 + i * 0.28, 0.38 + i * 0.28)));
    }
    lq.scale.y = Math.max(0.02, lvl * 0.92);
    run.forEach((r, i) => {
      const last = i === run.length - 1;
      fit(r, Math.max(win(a.e, 0.2 + i * 0.28, 0.3 + i * 0.28) - (last ? 0 : win(a.e, 0.42 + i * 0.28, 0.48 + i * 0.28)), 0.001));
    });
    if (ask) ask.scale.set(ask.userData.sx * (1 + 0.08 * Math.sin(a.t * 4)), ask.userData.sy * (1 + 0.08 * Math.sin(a.t * 4)), 1);
    if (p.total !== null && a.ok && a.e > 0.92) sp.go(0, 5.2, 0.9);
  });
}
const niceMax = (v: number) => {
  const m = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return Math.ceil(v / (m / 2)) * (m / 2);
};

/** Number line as stepping stones: the marked number on a big stone with the rocket, a glowing "?" stone each side; the rocket hops onto the answer stone. */
export function stones(c: Ctx, p: Extract<BayPlan, { kind: 'track' }>) {
  c.focus = true;
  const mark = p.mark!;
  const ans = p.ans;
  const dir = ans === null ? 0 : Math.sign(ans - mark);
  const stone = c.own(new CylinderGeometry(1.25, 1.35, 0.4, 20));
  const mk = (x: number, tone: string) => {
    const m = new Mesh(stone, colour(c, tone, { roughness: 0.7 }));
    m.position.set(x, 0.2, 0);
    m.receiveShadow = true;
    c.root.add(m);
    return m;
  };
  const S = 3.2;
  const left = mk(-S, '#cfe3ff');
  const mid = mk(0, '#ffe0b8');
  const right = mk(S, '#cfe3ff');
  plate(c, `${mark}`, 'n', 0, 0.9, 1.5, 2.0);
  const qL = plate(c, '?', 'q', -S, 0.9, 1.5, 2.2);
  const qR = plate(c, '?', 'q', S, 0.9, 1.5, 2.2);
  const aTag = ans !== null ? plate(c, `${ans}`, 'win', dir * S, 0.9, 1.8, 2.4) : null;
  const rocket = new Mesh(c.own(rocketGeo()), solid(c));
  rocket.castShadow = true;
  const g = new Group();
  g.add(rocket);
  c.root.add(g);
  const sp = sparkles(c);
  c.tick((a) => {
    const f = ans === null ? 0 : win(a.e, 0.15, 0.6);
    const { v, y } = arc(0, dir * S, f, 2.2);
    g.position.set(v, 0.4 + y, 0);
    g.scale.setScalar(Math.max(pop((a.enter * 2 - 0.2) / 0.7), 0.001) * 1.1);
    [left, mid, right].forEach((m, i) => (m.scale.y = Math.max(pop((a.enter * 2 - i * 0.12) / 0.5), 0.001)));
    const pulse = 1 + 0.08 * Math.sin(a.t * 4);
    qL.scale.set(qL.userData.sx * pulse * (dir === -1 ? 0.001 : dir === 1 ? 0.6 : 1), qL.userData.sy * pulse * (dir === -1 ? 0.001 : dir === 1 ? 0.6 : 1), 1);
    qR.scale.set(qR.userData.sx * pulse * (dir === 1 ? 0.001 : dir === -1 ? 0.6 : 1), qR.userData.sy * pulse * (dir === 1 ? 0.001 : dir === -1 ? 0.6 : 1), 1);
    if (aTag) fit(aTag, win(a.e, 0.55, 0.75));
    if (ans !== null && a.ok && a.e > 0.7) sp.go(dir * S, 1.4, 0);
  });
}

/** A clock that fills the card: a short thick red hour hand, a long thin blue minute hand, the digital time written at the reveal. */
export function bigClock(c: Ctx, p: Extract<BayPlan, { kind: 'clock' }>) {
  c.focus = true;
  const cg = new Group(); // the clock leans back so its face looks up at the camera
  cg.rotation.x = -0.5;
  c.root.add(cg);
  const R = 3.2;
  const cy = 3.6;
  const face = new Mesh(c.own(new CylinderGeometry(R, R, 0.3, 40).rotateX(Math.PI / 2)), colour(c, '#fff8e6', { roughness: 0.5 }));
  face.position.set(0, cy, 0);
  face.castShadow = true;
  cg.add(face);
  const rim = new Mesh(c.own(new TorusGeometry(R, 0.2, 8, 40)), colour(c, '#e8b04a', { roughness: 0.4 }));
  rim.position.set(0, cy, 0.05);
  cg.add(rim);
  const post = new Mesh(c.own(new BoxGeometry(0.7, cy, 0.6)), colour(c, '#9b6633'));
  post.position.set(0, cy / 2 - 0.3, -0.3);
  cg.add(post);
  const marks = counted(c, new BoxGeometry(0.16, 0.5, 0.1), colour(c, '#2d2140'), 12);
  marks.mesh.userData.counted = false;
  marks.mesh.removeFromParent();
  cg.add(marks.mesh);
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    marks.set(k, Math.sin(a) * (R - 0.55), cy + Math.cos(a) * (R - 0.55), 0.25, 1, 0);
  }
  marks.mesh.rotation.z = 0;
  for (const k of [0, 3, 6, 9]) {
    const a = (k * Math.PI) / 6;
    cg.add(plate(c, `${k === 0 ? 12 : k}`, 'n', Math.sin(a) * (R - 1.3), cy + Math.cos(a) * (R - 1.3), 0.5, 1.5));
  }
  marks.commit();
  const hand = (len: number, w: number, hex: string, z: number) => {
    const g = new Group();
    const b = new Mesh(c.own(new BoxGeometry(w, len, 0.16)), colour(c, hex, { roughness: 0.4, emissive: 0 }));
    b.position.y = len / 2 - 0.2;
    g.add(b);
    g.position.set(0, cy, z);
    cg.add(g);
    return { g, b };
  };
  const hh = hand(1.7, 0.42, PAL.red, 0.28);
  const mh = hand(2.7, 0.2, '#3d6fd1', 0.4);
  const hub = new Mesh(c.own(new SphereGeometry(0.26, 10, 8)), colour(c, PAL.ink));
  hub.position.set(0, cy, 0.5);
  cg.add(hub);
  const hourA = ((p.hour % 12) + p.minute / 60) * 30;
  const minA = p.minute * 6;
  const dig = p.minute === 0 ? `${p.hour}:00` : `${p.hour}:${String(p.minute).padStart(2, '0')}`;
  const tag = p.view === 'pad' ? null : null;
  void tag;
  const digital = plate(c, dig, 'win', 0, cy - R - 1.0, 0.8, 2.2);
  const sp = sparkles(c);
  c.tick((a) => {
    const sweep = ease(a.enter * 1.6 - 0.1);
    hh.g.rotation.z = (-hourA * Math.PI * sweep) / 180;
    mh.g.rotation.z = (-minA * Math.PI * sweep) / 180;
    const pulse = 1 + 0.12 * Math.sin(a.t * 6) * ease(a.e * 2);
    hh.b.scale.x = pulse;
    mh.b.scale.x = pulse;
    fit(digital, win(a.e, 0.2, 0.45));
    if (p.view === 'pad' && a.ok && a.e > 0.5) sp.go(0, cy + R, 0.8);
  });
}

/** n things to share: a heap of them, boxes with slots; at the reveal the items fly into the slots, the leftovers glow and are marked. */
export function heapShare(c: Ctx, p: Extract<BayPlan, { kind: 'share' }>) {
  c.focus = true;
  const { a: total, b: per, holders, left, deal } = p;
  const per2 = deal ? Math.floor(total / p.b) : per;
  const H = Math.max(holders ?? 1, 1);
  const sol = solid(c);
  const mini = p.token === 'mini';
  const items = counted(c, tokenGeo(p.token).scale(mini ? 2.8 : 2.4, mini ? 2.8 : 2.4, mini ? 2.8 : 2.4), sol, total);
  c.expect = total;
  const crateG = c.own(crateGeo(2.6));
  const heap = (k: number) => {
    const ang = k * 2.399;
    const r = 0.8 * Math.sqrt(k + 1);
    return { x: -(3.4 + ((cols - 1) * 3.5) / 2) + Math.cos(ang) * r, z: Math.sin(ang) * r };
  };
  const cols = Math.min(H, 2);
  const rowsB = Math.ceil(H / cols);
  const bx = (h: number) => 3.4 + (h % cols) * 3.5;
  const bz = (h: number) => (Math.floor(h / cols) - (rowsB - 1) / 2) * 3.5;
  const boxes = Array.from({ length: H }, (_, h) => {
    const g = new Group();
    g.position.set(bx(h), 0, bz(h));
    const m = new Mesh(crateG, sol);
    m.castShadow = true;
    g.add(m);
    for (let s = 0; s < per2; s++) {
      const ring = new Mesh(c.own(new TorusGeometry(0.28, 0.05, 6, 12)), colour(c, '#ffffff', { opacity: 0.7 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(slotX(s, per2), 0.18, slotZ(s, per2));
      g.add(ring);
    }
    c.root.add(g);
    return g;
  });
  const totalTag = plate(c, `${total}`, 'q', -(3.4 + ((cols - 1) * 3.5) / 2), 3.6, 0, D);
  plate(c, `${per2}`, 'q', bx(0), 2.6, bz(0) + 1.0, 1.6);
  const sp = sparkles(c);
  const reste = holders !== null && left ? plate(c, `+${left}`, 'win', -(3.4 + ((cols - 1) * 3.5) / 2), 3.6, 0, 1.8) : null;
  const tot = holders !== null ? plate(c, `${holders}`, 'win', 3.4 + ((cols - 1) * 3.5) / 2, 4.2, 0, 2.0) : null;
  c.tick((a) => {
    for (let k = 0; k < total; k++) {
      const hp = heap(k);
      let x = hp.x;
      let y = 0;
      let z = hp.z;
      let sc = pop((a.enter * 2 - 0.1 - k * Math.min(0.012, 0.85 / Math.max(total, 1))) / 0.5);
      if (holders !== null && k < holders * per2) {
        const h = Math.floor(k / per2);
        const s = k % per2;
        const f = ease((a.e * 3.2 - 0.3 - k * Math.min(0.07, 2.0 / total)) / 0.7);
        x += (bx(h) + slotX(s, per2) - x) * f;
        z += (bz(h) + slotZ(s, per2) - z) * f;
        y = Math.sin(f * Math.PI) * 3 + f * 0.25;
      } else if (holders !== null) sc *= 1 + 0.18 * Math.sin(a.t * 6); // the leftovers glow
      items.set(k, x, y, z, sc);
    }
    items.commit();
    boxes.forEach((g, h) => {
      const shown = h === 0 ? 1 : holders !== null ? win(a.e, 0.05 + h * 0.08, 0.2 + h * 0.08) : 0;
      g.visible = shown > 0.02;
      g.scale.setScalar(Math.max(shown, 0.001));
    });
    if (holders !== null) fit(totalTag, Math.max(1 - win(a.e, 0.35, 0.5), 0.001));
    if (reste) fit(reste, win(a.e, 0.7, 0.9));
    if (tot) fit(tot, win(a.e, 0.8, 0.95));
    if (holders !== null && a.ok && a.e > 0.95) sp.go(bx(0), 3.4, 0.9);
  });
}
const slotX = (s: number, n: number) => ((s % Math.min(3, n)) - (Math.min(3, n) - 1) / 2) * 0.85;
const slotZ = (s: number, n: number) => (Math.floor(s / Math.min(3, n)) - (Math.ceil(n / 3) - 1) / 2) * 0.85;

/** A map of several rows: a board that leans toward the camera, one big tile per cell with its icon and its name, the column numbers under it and the row numbers beside it (one numbering). The reveal walks, counts or rings. */
export function map2d(c: Ctx, p: Extract<BayPlan, { kind: 'grid' }>) {
  c.focus = true;
  const { cols, rows } = p;
  const sx = 3.4;
  const sy = 3.6;
  const X = (x: number) => (x - 1 - (cols - 1) / 2) * sx;
  const Y = (y: number) => ((rows - 1) / 2 - (y - 1)) * sy;
  const g = new Group();
  g.rotation.x = -0.555;
  g.position.set(0, (rows * sy) / 2 + 0.8, 0);
  c.root.add(g);
  const sol = solid(c);
  const sp = sparkles(c);
  const board = new Mesh(c.own(new BoxGeometry(cols * sx + 1, rows * sy + 0.6, 0.3)), colour(c, '#fff8e6', { opacity: 0.6, roughness: 0.9 }));
  board.position.set(0, 0, -0.4);
  g.add(board);
  const tiles: Mesh[] = [];
  const icons: Mesh[] = [];
  for (let y = 1; y <= rows; y++) {
    for (let x = 1; x <= cols; x++) {
      const t = new Mesh(c.own(new BoxGeometry(sx - 0.35, sy - 0.5, 0.2)), colour(c, '#' + ROOM_TINT[(x + y) % 6]!.toString(16).padStart(6, '0'), { roughness: 0.8 }));
      t.position.set(X(x), Y(y), 0);
      g.add(t);
      tiles.push(t);
      const cl = p.cells.find((q) => q.x === x && q.y === y);
      if (cl) {
        const ic = new Mesh(c.own(tokenGeo(roomToken(cl.label)).rotateX(Math.PI / 2).scale(2.2, 2.2, 2.2)), sol);
        ic.position.set(X(x), Y(y) + 0.1, 0.2);
        g.add(ic);
        icons.push(ic);
        if (cl.label) g.add(plate(c, cl.label, 'q', X(x), Y(y) - sy * 0.3, 0.7, 1.25, 9));
      }
    }
  }
  for (let x = 1; x <= cols; x++) g.add(plate(c, `${x}`, 'n', X(x), Y(rows) - sy * 0.62, 0.5, 1.25));
  for (let y = 1; y <= rows; y++) g.add(plate(c, `${y}`, 'n', X(1) - sx * 0.62, Y(y), 0.5, 1.25));
  const sel = p.sel.map((k) => p.cells[k]!);
  const from = sel[0];
  const to = sel[1] ?? sel[sel.length - 1];
  const walker = new Mesh(c.own(tokenGeo('person').rotateX(Math.PI / 2).scale(2.4, 2.4, 2.4)), sol);
  walker.visible = p.mode === 'path' && !!from;
  g.add(walker);
  const route: { x: number; y: number }[] = [];
  if (p.mode === 'rover' && p.legs && sel[0]) {
    route.push({ x: sel[0].x, y: sel[0].y });
    for (let k = 1; k <= Math.abs(p.legs.right); k++) route.push({ x: sel[0].x + Math.sign(p.legs.right) * k, y: sel[0].y });
    for (let k = 1; k <= Math.abs(p.legs.down); k++) route.push({ x: sel[0].x + p.legs.right, y: sel[0].y + Math.sign(p.legs.down) * k });
  }
  if (route.length) walker.visible = true;
  const tiny = (c.h ?? 300) < 230; // a very short stage: rings instead of digits on the counted cells
  const counted = p.mode === 'count' ? sel : route.slice(1);
  const rings = tiny ? counted.map((q) => {
    const r = new Mesh(c.own(new TorusGeometry(1.2, 0.12, 6, 20)), colour(c, PAL.gold, { emissive: 0.7 }));
    r.position.set(X(q.x), Y(q.y), 0.4);
    r.visible = false;
    g.add(r);
    return r;
  }) : [];
  const nums = (tiny ? [] : counted).map((q, i) => {
    const pl = plate(c, `${i + 1}`, 'win', X(q.x), Y(q.y) + sy * 0.28 + (i % 2) * sy * 0.5, 0.9, 1.25); // small digits, alternately high and low: neighbours never touch
    g.add(pl);
    return { q, pl };
  });
  const ring = new Mesh(c.own(new TorusGeometry(1.4, 0.1, 6, 24)), colour(c, PAL.gold, { emissive: 0.7 }));
  ring.visible = false;
  g.add(ring);
  const ask = p.target !== null ? p.cells[p.target]! : null;
  const askP = ask ? plate(c, '?', 'q', X(ask.x), Y(ask.y), 0.9, 2.2) : null;
  if (askP) g.add(askP);
  c.tick((a) => {
    tiles.forEach((t, i) => t.scale.setScalar(Math.max(pop((a.enter * 2 - i * 0.05) / 0.6), 0.001)));
    icons.forEach((m, i) => m.scale.setScalar(Math.max(pop((a.enter * 2 - 0.2 - i * 0.08) / 0.6), 0.001)));
    if (from && to && p.mode === 'path') {
      const f = win(a.e, 0.1, 0.7);
      walker.position.set(X(from.x + (to.x - from.x) * f), Y(from.y + (to.y - from.y) * f), 0.5 + Math.abs(Math.sin(f * Math.PI * 3)) * 0.4);
    }
    if (route.length > 1) {
      const f = win(a.e, 0.1, 0.8) * (route.length - 1);
      const k = Math.min(Math.floor(f), route.length - 2);
      const A0 = route[k]!;
      const B0 = route[k + 1]!;
      walker.position.set(X(A0.x + (B0.x - A0.x) * (f - k)), Y(A0.y + (B0.y - A0.y) * (f - k)), 0.5);
    }
    rings.forEach((r, i) => (r.visible = a.e > 0.15 + i * 0.18));
    nums.forEach((nn, i) => fit(nn.pl, win(a.e, 0.15 + i * 0.18, 0.28 + i * 0.18)));
    if (sel.length && p.mode === 'ring') {
      ring.visible = a.e > 0.2;
      ring.position.set(X(sel[0]!.x), Y(sel[0]!.y), 0.4);
    }
    if (sel.length && a.ok && a.e > 0.9) sp.go(0, (rows * sy) / 2 + 1, 1);
  });
}
