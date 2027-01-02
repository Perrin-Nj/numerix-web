// Charts as standing stacks of the story's objects (bars) or rows of them (pictograph). Up to 40 are drawn one by one so they can be counted; a bigger bar is a lit column with its number.
import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { PAL, colour, counted, ease, fit, mesh, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

export function bars(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  if (p.style === 'thermo') return thermo(c, p);
  if (p.style === 'scale') return scale(c, p);
  const stairs = p.style === 'stairs';
  const showV = (i: number) => p.hide !== i || (p.ans !== null && p.ans !== undefined); // the asked bar keeps its number for the reveal
  const slots = p.items.length + (p.ghost ? 1 : 0);
  const n = slots;
  const bigAll = p.items.some((i) => i.v > 40); // one representation for every bar: columns when any bar is too big to count
  const sol = solid(c);
  // one instanced mesh per kind of object (each bar draws what its own label names)
  const ANIMALS = new Set(['cat', 'dog', 'rabbit', 'hamster', 'guinea', 'ferret', 'mouse', 'bird', 'giraffe']);
  const kinds = [...new Set([...p.items.map((i) => i.token ?? p.token), p.token, 'cell'])];
  const need = new Map<string, number>(kinds.map((k) => [k, 0]));
  const place: { x: number; y: number; z: number; col: number; kind: string; idx: number; late?: boolean; fig?: boolean }[] = [];
  const slot = 11 / n;
  const maxV = Math.max(...p.items.map((i) => i.v), p.next ?? 0, 1);
  const w = (v: number) => (v <= 3 ? 1 : v <= 8 ? 2 : v <= 15 ? 3 : v <= 24 ? 4 : 6); // a stack is a small block, never a tower: the count reads as rows of a few
  const F = 1.9; // pitch of the objects of a stack over its cell size: objects touch, never pile into each other
  const sz = (v: number) => Math.min(0.62, (0.85 * slot) / (w(v) * F), 5 / (Math.ceil(maxV / w(v)) * F));
  const add = (kind: string, x: number, y: number, col: number, late = false) => {
    const idx = need.get(kind)!;
    need.set(kind, idx + 1);
    place.push({ x, y, z: 0.6, col, kind, idx, late });
  };
  if (!p.pict) {
    p.items.forEach((it, col) => {
      const cx = -5.5 + slot * (col + 0.5);
      const kind = it.token ?? p.token;
      if (bigAll) {
        const h = Math.max(1, (it.v / p.max) * 4.6);
        if (/flacon|flask|vial|bouteille/i.test(it.label)) {
          // a flask: a glass bottle with a neck and a cap, its liquid as high as its drops
          const wB = Math.min(1.5, slot * 0.7);
          const glass = mesh(c, new CylinderGeometry(wB / 2, wB / 2, 4.6, 16, 1, true).translate(0, 2.3, 0), c.own(new MeshStandardMaterial({ color: '#e9fbf6', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: DoubleSide })), false);
          glass.position.set(cx, 0, 0.6);
          const liq = mesh(c, new CylinderGeometry(wB / 2 - 0.08, wB / 2 - 0.08, Math.max(0.2, (it.v / p.max) * 4.4), 16).translate(0, Math.max(0.2, (it.v / p.max) * 4.4) / 2, 0), colour(c, '#4aa8ff', { emissive: 0.25, roughness: 0.3 }), false);
          liq.position.set(cx, 0.08, 0.6);
          const neck = mesh(c, new CylinderGeometry(wB * 0.2, wB * 0.2, 0.6, 12).translate(0, 4.9, 0), colour(c, '#e9fbf6', { opacity: 0.5 }), false);
          neck.position.set(cx, 0, 0.6);
          const cap = mesh(c, new CylinderGeometry(wB * 0.26, wB * 0.26, 0.3, 12).translate(0, 5.3, 0), colour(c, '#e8553d'));
          cap.position.set(cx, 0, 0.6);
          plate(c, `${it.v}`, 'n', cx, 0.08 + Math.max(0.2, (it.v / p.max) * 4.4) + 0.5, 1.4, 1);
        } else {
          const slab = mesh(c, new BoxGeometry(Math.min(1.2, slot * 0.6), h, 0.8), colour(c, PAL.gold, { emissive: 0.35, roughness: 0.4 }));
          slab.position.set(cx, h / 2, 0.6);
          plate(c, `${it.v}`, 'n', cx, h + 0.9, 0.6, 1);
        }
      } else {
        if (stairs) mesh(c, new BoxGeometry(slot * 0.95, 0.4, 1.4), colour(c, '#c98a4b', { roughness: 0.8 })).position.set(cx, 0.2, 0.6);
        const ww = w(it.v);
        const s1 = sz(it.v);
        // a big bar of animals is a block of unit cubes (countable, never a clump) with one animal of its species standing on top
        const blocky = ANIMALS.has(kind) && it.v > 5 && !stairs;
        for (let j = 0; j < it.v; j++) add(blocky ? 'cell' : kind, cx + ((j % ww) - (ww - 1) / 2) * s1 * F, (stairs ? 0.4 : 0) + Math.floor(j / ww) * s1 * F, col);
        if (blocky) {
          const idx = need.get(kind)!;
          need.set(kind, idx + 1);
          place.push({ x: cx, y: Math.ceil(it.v / ww) * s1 * F + 0.05, z: 0.9, col, kind, idx, fig: true });
        }
        if (!stairs && showV(col)) plate(c, `${it.v}`, 'n', cx, Math.ceil(it.v / ww) * s1 * F + (ANIMALS.has(kind) && it.v > 5 ? 2.0 : 0.9), 0.9, 1.1);
      }
      if (it.label) plate(c, it.label, 'q', cx, 0.55, 1.6, 0.9);
      if (stairs && col > 0) plate(c, `${it.v - p.items[col - 1]!.v >= 0 ? '+' : '−'}${Math.abs(it.v - p.items[col - 1]!.v)}`, 'out', cx - slot / 2, 2.6, 1.2, 0.9);
    });
    if (p.ghost) {
      // the dotted step that waits at the end: a "?" until the reveal fills it with the next count
      const cx = -5.5 + slot * (n - 0.5);
      const gs = mesh(c, new BoxGeometry(slot * 0.95, 0.4, 1.4), colour(c, '#cfe8ff', { opacity: 0.35, emissive: 0.3 }), false);
      gs.position.set(cx, 0.2, 0.6);
      if (p.ghostLabel) plate(c, p.ghostLabel, 'q', cx, 0.55, 1.6, 0.9);
      if (p.next === null || p.next === undefined) plate(c, '?', 'q', cx, 1.6, 0.9, 1.1);
      else if (!bigAll && p.next <= 60) {
        const ww = w(p.next);
        const s1 = sz(p.next);
        for (let j = 0; j < p.next; j++) add(p.items[p.items.length - 1]!.token ?? p.token, cx + ((j % ww) - (ww - 1) / 2) * s1 * F, 0.4 + Math.floor(j / ww) * s1 * F, n - 1, true);
        plate(c, `${p.next}`, 'win', cx, 0.4 + Math.ceil(p.next / ww) * s1 * F + 1.0, 0.9, 1.2);
      } else plate(c, `${p.next}`, 'win', cx, 3, 0.9, 1.2);
    }
  } else {
    const maxC = Math.max(...p.items.map((i) => i.v), 1);
    const s1 = Math.min(n === 1 ? 1.0 : 0.62, 8 / (maxC * 1.6), 4.4 / n);
    p.items.forEach((it, row) => {
      const y = (p.items.length - 1 - row) * Math.min(s1 * 3.4, 2.4);
      for (let j = 0; j < it.v; j++) add(it.token ?? p.token, -4.2 + j * s1 * 1.6, y, row);
      if (it.label) plate(c, it.label, 'q', -5.6, y + 0.5, 0.8, 0.9);
      if (showV(row)) plate(c, `${it.v}`, 'n', -4.2 + it.v * s1 * 1.6 + 0.4, y + 0.5, 0.8, 1);
    });
  }
  // the released answer lands on the chart: a total over the bars, or the rounded estimate
  const hi = Math.max(...p.items.map((i) => (bigAll ? (i.v / p.max) * 4.6 : Math.ceil(i.v / w(i.v)) * sz(i.v) * F)), 1);
  const ansText = p.est ?? (p.ans !== null && p.ans !== undefined && !p.ghost && p.hide === null ? `${p.ans}` : null);
  const ansPlate = ansText && (p.est || p.hide === null) && !stairs ? plate(c, ansText, 'win', 0, hi + 2.6, 0.9, 1.3) : null;
  const scaleOf = (kind: string, col: number) => {
    void kind;
    if (p.pict) return Math.min(n === 1 ? 1.0 : 0.62, 8 / (Math.max(...p.items.map((i) => i.v), 1) * 1.6), 4.4 / n) * 1.45;
    const v = p.items[Math.min(col, p.items.length - 1)]!.v;
    return sz(col >= p.items.length ? (p.next ?? v) : v) * F * 1.05;
  };
  const meshes = new Map(kinds.map((k) => [k, counted(c, tokenGeo(k), sol, Math.max(need.get(k)!, 1))]));
  meshes.forEach((m, k) => (m.mesh.count = need.get(k)!));
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    place.forEach((q) => {
      const wave = Math.sin(stag(a.e, q.col, n, 0.1, 0.8, 0.3) * Math.PI) * 0.6; // the stacks hop one column at a time
      const born = q.late ? pop((a.e * 2.2 - 0.3) / 0.6) : pop((a.enter * 2 - 0.1 - q.col * 0.12) / 0.5);
      meshes.get(q.kind)!.set(q.idx, q.x, q.y + wave, q.z, (q.fig ? Math.min(1.5, slot * 0.55) : scaleOf(q.kind, q.col)) * born);
    });
    meshes.forEach((m) => m.commit());
    if (ansPlate) fit(ansPlate, ease(a.e * 2 - 0.9));
    if (!fired && a.ok && a.e > 0.8) {
      fired = true;
      sp.go(0, 4, 0.6);
    }
  });
}

/** One thermometer per reading: a slim glass tube whose liquid is value / max of the chart, with the label chip; the liquid rises one at a time. */
function thermo(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  const n = p.items.length;
  const showV = (i: number) => p.hide !== i || (p.ans !== null && p.ans !== undefined);
  const slot = 11 / n;
  const tube = c.own(new CylinderGeometry(0.36, 0.36, 4, 14, 1, true).translate(0, 2.2, 0));
  const liq = c.own(new CylinderGeometry(0.27, 0.27, 4, 14).translate(0, 2.2, 0));
  const bulb = c.own(new SphereGeometry(0.62, 14, 10));
  const glass = c.own(new MeshStandardMaterial({ color: '#e9fbf6', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: DoubleSide }));
  const liquid = colour(c, '#ff6b5a', { emissive: 0.3, roughness: 0.3 });
  const items = p.items.map((it, i) => {
    const x = -5.5 + slot * (i + 0.5);
    const g = new Group();
    g.position.set(x, 0, 0.6);
    const l = new Mesh(liq, liquid);
    const b = new Mesh(bulb, liquid);
    b.position.y = 0.62;
    g.add(l, b, new Mesh(tube, glass));
    c.root.add(g);
    const vp = showV(i) ? plate(c, `${it.v}`, p.hide === i ? 'win' : 'n', x, 0.8 + (it.v / p.max) * 0.95 * 4 + 0.9, 0.6, 1) : null; // the reading sits on top of its own liquid
    if (it.label) plate(c, it.label, 'q', x, -0.1 + 0.55, 1.4, 0.9);
    return { l, v: it.v, vp };
  });
  if (p.ans !== null && p.ans !== undefined && p.hide === null) plate(c, `${p.ans}`, 'win', 0, 1.2 + Math.max(...p.items.map((q) => q.v / p.max)) * 3.8 + 1.4, 0.8, 1.3); // a difference or a count sits just above the tallest reading
  c.tick((a) =>
    items.forEach((it, i) => {
      it.l.scale.y = Math.max(0.02, (it.v / p.max) * 0.95 * ease(a.enter * 2 - 0.3 - i * 0.15));
      if (it.vp) fit(it.vp, ease(a.enter * 2 - 0.6 - i * 0.15));
    }),
  );
}

/** A pet on a friendly platform scale for every bar: the needle points at value / max, the number is on the chip. */
function scale(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  const n = p.items.length;
  const slot = 11 / n;
  const sol = solid(c);
  const base = c.own(new BoxGeometry(Math.min(2.2, slot * 0.8), 0.25, 1.6));
  const post = c.own(new BoxGeometry(0.3, 1.6, 0.3));
  const dial = c.own(new CylinderGeometry(0.7, 0.7, 0.12, 20).rotateX(Math.PI / 2));
  const needle = c.own(new BoxGeometry(0.06, 0.6, 0.05));
  const needles: Mesh[] = [];
  const pets: Mesh[] = [];
  p.items.forEach((it, i) => {
    const x = -5.5 + slot * (i + 0.5);
    const b = new Mesh(base, colour(c, '#9be0d6', { roughness: 0.5 }));
    b.position.set(x, 0.12, 0.6);
    const pst = new Mesh(post, colour(c, '#ffffff'));
    pst.position.set(x + slot * 0.36, 1.0, 0.0);
    const d = new Mesh(dial, colour(c, '#ffffff', { roughness: 0.4 }));
    d.position.set(x + slot * 0.36, 2.2, 0.15);
    const nd = new Mesh(needle, colour(c, '#e8553d'));
    nd.geometry.translate(0, 0.28, 0);
    nd.position.set(x + slot * 0.36, 2.2, 0.26);
    const pet = new Mesh(c.own(tokenGeo(it.token ?? p.token)), sol);
    pet.position.set(x - slot * 0.12, 0.25, 0.6);
    pet.castShadow = true;
    c.root.add(b, pst, d, nd, pet);
    needles.push(nd);
    pets.push(pet);
    plate(c, `${it.v}`, 'n', x + slot * 0.36, 3.5, 0.6, 1);
    if (it.label) plate(c, it.label, 'q', x, -0.1 + 0.55, 1.6, 0.9);
  });
  const sAns = p.est ?? (p.ans !== null && p.ans !== undefined ? `${p.ans}` : null);
  const sPlate = sAns ? plate(c, sAns, 'win', 0, 5.6, 0.9, 1.3) : null;
  c.tick((a) => {
    if (sPlate) fit(sPlate, ease(a.e * 2 - 0.9));
    p.items.forEach((it, i) => {
      needles[i]!.rotation.z = -((it.v / p.max) * 1.5 - 0.75) * Math.PI * ease(a.enter * 2 - 0.3 - i * 0.1) + 0.75 * Math.PI * 0;
      const s = Math.max(pop((a.enter * 2 - 0.1 - i * 0.1) / 0.6), 0.001) * (p.items.length === 1 ? 1.25 : p.items.length >= 3 ? 2.0 : 1.7);
      pets[i]!.scale.setScalar(s);
      pets[i]!.position.y = 0.25 + Math.sin(stag(a.e, i, p.items.length, 0.1, 0.8, 0.3) * Math.PI) * 0.4;
    });
  });
}
