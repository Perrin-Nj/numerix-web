// Grade 5-6 scenes: analyse a sentence on word tiles (the asked group is underlined, the reveal lights it and names it), link two columns, put actions in order.
import { MathUtils, type Group } from 'three';
import { PAL, ease, fit, plate, sparkles } from '../../../gl3d/kit';
import type { LangScene } from '../data';
import { TILE_COLS } from '../kit/tiles';
import { enterK, glide, rowsOf, sc, type Kit } from './common';
import { stand, twin } from './cards';
import { wordW } from './letters';

type S<K extends LangScene['k']> = Extract<LangScene, { k: K }>;
const MARK_COLS = [PAL.gold, '#7fd6c9', '#ff9fb8'];

export function parse(k: Kit, s: S<'parse'>) {
  const { c, T, p, plan } = k;
  const R = plan.R;
  const ws = s.words.map(wordW);
  const pos = rowsOf(ws, 8.4, 0.22);
  const rows = Math.max(...pos.map((q) => q.row)) + 1;
  const rowZ = (r: number) => 0.9 + r * 2.5 - (rows - 1) * 0.6;
  const tl = s.words.map((w, i) => {
    const t = T.tile(w, { w: ws[i]!, col: '#fff3d6' });
    t.g.position.set(pos[i]!.x, 0, rowZ(pos[i]!.row));
    c.root.add(t.g);
    return t;
  });
  const span = (a: number, b: number) => {
    const xs = [a, b].map((i) => pos[i]!);
    const row = xs[0]!.row;
    const x0 = xs[0]!.x - ws[a]! / 2;
    const x1 = xs[1]!.x + ws[b]! / 2;
    return { x: (x0 + x1) / 2, w: x1 - x0, z: rowZ(row) };
  };
  // the question underlines the group it asks about
  if (s.ask) {
    const q = span(s.ask[0], s.ask[1]);
    p.box(c.root as Group, '#9aa3b8', [q.w, 0.06, 0.16], [q.x, 0.03, q.z + 0.62]);
  }
  const st = Math.min(0.3, 0.3 / Math.max(1, s.marks.length - 1));
  const ms = R ? s.marks.map((m, i) => {
    const q = span(m.a, m.b);
    const bar = p.box(c.root as Group, MARK_COLS[i % 3]!, [q.w, 0.12, 0.26], [q.x, 0.08, q.z + 0.66]);
    bar.scale.x = 0.001;
    const lab = plate(c, m.label, m.label === s.ans ? 'win' : 'q', q.x, 0.2, rowZ(rows - 1) + 1.7, 1.45, 14);
    fit(lab, 0);
    return { m, q, bar, lab };
  }) : [];
  const extra = R && !s.marks.some((m) => m.label === s.ans) ? plate(c, s.ans, 'win', 0, 0.2, rowZ(rows - 1) + 1.7, 1.6) : null;
  if (extra) fit(extra, 0);
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    tl.forEach((t, i) => {
      sc(t.g, enterK(a, i, tl.length));
      let g = 0;
      ms.forEach((q, mi) => {
        if (i >= q.m.a && i <= q.m.b) g = Math.max(g, ease((e - 0.15 - mi * st) * 4));
      });
      t.glow(g * 0.8);
      t.g.position.y = g > 0 ? Math.sin(Math.PI * Math.min(g, 1)) * 0.2 : 0;
    });
    ms.forEach((q, mi) => {
      const f = ease((e - 0.2 - mi * st) * 4);
      q.bar.scale.x = Math.max(q.q.w * f, 0.001);
      fit(q.lab, ease((e - 0.35 - mi * st) * 4));
    });
    if (extra) fit(extra, ease((e - 0.7) * 4));
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, rowZ(0));
    }
  });
}

export function pairs(k: Kit, s: S<'pairs'>) {
  const { c, plan } = k;
  const R = plan.R;
  const n = s.left.length;
  const long = s.right.some((r) => r.length > 16) || s.left.some((l) => l.length > 16);
  const X = long ? 3.4 : 3.2;
  const Z = (r: number) => (r - (n - 1) / 2) * (long ? 2.4 : 1.9) + 0.6;
  // two mats frame both columns, so the camera keeps the plates apart and the picture reads as two lists
  k.p.box(c.root as Group, '#e9dcc0', [3.3, 0.06, n * 1.9], [-X, 0.03, 0.6]);
  k.p.box(c.root as Group, '#cfe3d8', [3.3, 0.06, n * 1.9], [X, 0.03, 0.6]);
  s.left.forEach((l, i) => plate(c, l, 'n', -X, 0.2, Z(i), 1.45, long ? 22 : 14));
  const rp = s.right.map((r, j) => ({ j, tw: twin(k, r, X, 0.2, Z(j), 1.45, long ? 13 : 14, 'win') }));
  const beads = R ? s.left.map((_, i) => Array.from({ length: 7 }, () => k.p.ball(c.root as Group, PAL.gold, [0.08, 0.08, 0.08], [0, 0.3, 0], [0, 0, 0], { emissive: PAL.gold }))) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    rp.forEach(({ j, tw }) => {
      const i = s.to.indexOf(j);
      const f = ease((e - 0.1 - i * 0.18) / 0.3);
      const z = MathUtils.lerp(Z(j), Z(i), f);
      tw.set(f, X, 0.2 + Math.sin(Math.PI * MathUtils.clamp(f, 0, 1)) * 0.6, z);
    });
    beads.forEach((row, i) =>
      row.forEach((b, q) => {
        const f = q / (row.length - 1);
        const vis = ease((e - 0.45 - i * 0.12) * 4) > f;
        b.position.set(MathUtils.lerp(-X + 1.6, X - 1.6, f), 0.3, Z(i));
        b.scale.setScalar(vis ? 0.08 : 0.0001);
      }),
    );
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 0.6);
    }
  });
}

export function steps(k: Kit, s: S<'steps'>) {
  const { c, plan } = k;
  const R = plan.R;
  const n = s.items.length;
  // a 2-column grid: plates never crowd one row, and each number stands beside its own slot
  const X = (i: number) => ((i % 2) - 0.5) * 4.2;
  const Zs = (i: number) => Math.floor(i / 2) * 3.0 - 0.3;
  const st = s.items.map((cd, i) => {
    const o = stand(k, cd, X(i), Zs(i), 0.95);
    const pl = plate(c, cd.w, 'q', X(i), 0.2, Zs(i) + 1.4, 1.45, 12);
    return { o, pl, i };
  });
  const place = (i: number) => s.order.indexOf(i);
  const nums = R ? s.items.map((_, i) => { const q = plate(c, String(i + 1), 'win', X(i) - 1.5, 0.2, Zs(i), 1.6); fit(q, 0); return q; }) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    st.forEach(({ o, pl, i }) => {
      const f = ease((e - 0.1 - place(i) * 0.14) / 0.3);
      const px = MathUtils.lerp(X(i), X(place(i)), f);
      const pzz = MathUtils.lerp(Zs(i), Zs(place(i)), f);
      glide(o.g, [X(i), Zs(i)], [X(place(i)), Zs(place(i))], f, 0.9);
      pl.position.set(px, 0.2, pzz + 1.4);
      sc(o.g, enterK(a, i, n));
    });
    nums.forEach((q, i) => fit(q, ease((e - 0.6 - i * 0.08) * 5)));
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 0.8);
    }
  });
  void TILE_COLS;
}
