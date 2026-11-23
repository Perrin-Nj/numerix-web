// Charts as standing stacks of the story's objects (bars) or rows of them (pictograph). Up to 40 are drawn one by one so they can be counted; a bigger bar is a lit column with its number.
import { BoxGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { PAL, colour, counted, ease, mesh, plate, pop, solid, sparkles, stag } from '../kit';
import type { BayPlan } from '../plan';

export function bars(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  if (p.style === 'thermo') return thermo(c, p);
  if (p.style === 'scale') return scale(c, p);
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
        if (p.style === 'stairs') {
          const h = Math.max(0.3, (it.v / p.max) * 0.5 * Math.min(it.v, 6));
          const st = mesh(c, new BoxGeometry(slot * 0.95, 0.4, 1.4), colour(c, '#c98a4b', { roughness: 0.8 }));
          st.position.set(cx, 0.2, 0.6);
          void h;
        }
        for (let j = 0; j < it.v; j++) pos.push({ x: cx + ((j % w) - (w - 1) / 2) * sz * 1.05, y: (p.style === 'stairs' ? 0.4 : 0) + Math.floor(j / w) * sz * 1.0, z: 0.6, k: pos.length, col });
      }
      if (it.label) plate(c, it.label, 'q', cx, -0.1 + 0.55, 1.6, 0.9);
    });
  } else {
    const maxC = Math.max(...p.items.map((i) => i.v), 1);
    const sz = Math.min(0.62, 8 / (maxC * 1.6), 4.4 / n);
    p.items.forEach((it, row) => {
      const y = (n - 1 - row) * Math.min(sz * 1.6, 1.4);
      for (let j = 0; j < it.v; j++) pos.push({ x: -4.2 + j * sz * 1.6, y, z: 0.6, k: pos.length, col: row });
      if (it.label) plate(c, it.label, 'q', -5.6, y + 0.5, 0.8, 0.9);
    });
  }
  const sc = p.pict ? Math.min(0.62, 8 / (Math.max(...p.items.map((i) => i.v), 1) * 1.6), 4.4 / n) * 1.6 : Math.min(2.0, (11 / n / (p.items.some((i) => i.v > 12) ? 3 : 1)) * 0.8 + 0.6);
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

/** One thermometer per reading: a slim glass tube whose liquid is value / max of the chart, with the label chip; the liquid rises one at a time. */
function thermo(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  const n = p.items.length;
  const slot = 11 / n;
  const tube = c.own(new CylinderGeometry(0.22, 0.22, 4, 12, 1, true).translate(0, 2.2, 0));
  const liq = c.own(new CylinderGeometry(0.16, 0.16, 4, 12).translate(0, 2.2, 0));
  const bulb = c.own(new SphereGeometry(0.4, 12, 8));
  const glass = c.own(new MeshStandardMaterial({ color: '#e9fbf6', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: DoubleSide }));
  const liquid = colour(c, '#ff6b5a', { emissive: 0.3, roughness: 0.3 });
  const items = p.items.map((it, i) => {
    const x = -5.5 + slot * (i + 0.5);
    const g = new Group();
    g.position.set(x, 0, 0.6);
    const l = new Mesh(liq, liquid);
    const b = new Mesh(bulb, liquid);
    b.position.y = 0.4;
    g.add(l, b, new Mesh(tube, glass));
    c.root.add(g);
    plate(c, `${it.v}`, 'n', x, 5.3, 0.6, 1);
    if (it.label) plate(c, it.label, 'q', x, -0.1 + 0.55, 1.4, 0.9);
    return { l, v: it.v };
  });
  c.tick((a) => items.forEach((it, i) => (it.l.scale.y = Math.max(0.02, (it.v / p.max) * 0.95 * ease(a.enter * 2 - 0.3 - i * 0.15)))));
}

/** A pet on a friendly platform scale for every bar: the needle points at value / max, the number is on the chip. */
function scale(c: Ctx, p: Extract<BayPlan, { kind: 'bars' }>) {
  const n = p.items.length;
  const slot = 11 / n;
  const sol = solid(c);
  const geo = tokenGeo(p.token);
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
    pst.position.set(x, 1.0, 0.0);
    const d = new Mesh(dial, colour(c, '#ffffff', { roughness: 0.4 }));
    d.position.set(x, 2.2, 0.15);
    const nd = new Mesh(needle, colour(c, '#e8553d'));
    nd.geometry.translate(0, 0.28, 0);
    nd.position.set(x, 2.2, 0.26);
    const pet = new Mesh(geo, sol);
    pet.position.set(x, 0.25, 0.6);
    pet.castShadow = true;
    c.root.add(b, pst, d, nd, pet);
    needles.push(nd);
    pets.push(pet);
    plate(c, `${it.v}`, 'n', x, 3.6, 0.6, 1);
    if (it.label) plate(c, it.label, 'q', x, -0.1 + 0.55, 1.6, 0.9);
  });
  c.tick((a) =>
    p.items.forEach((it, i) => {
      needles[i]!.rotation.z = -((it.v / p.max) * 1.5 - 0.75) * Math.PI * ease(a.enter * 2 - 0.3 - i * 0.1) + 0.75 * Math.PI * 0;
      const s = Math.max(pop((a.enter * 2 - 0.1 - i * 0.1) / 0.6), 0.001) * 1.7;
      pets[i]!.scale.setScalar(s);
      pets[i]!.position.y = 0.25 + Math.sin(stag(a.e, i, p.items.length, 0.1, 0.8, 0.3) * Math.PI) * 0.4;
    }),
  );
}
