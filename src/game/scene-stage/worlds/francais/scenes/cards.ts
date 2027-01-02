// Picture-card scenes: pick the right card, choose a word for a picture, true or false, families in baskets, opposites on seesaws.
import { MathUtils, type Group, type Sprite } from 'three';
import { PAL, ease, fit, plate, pop, sparkles } from '../../../gl3d/kit';
import type { Card, LangScene } from '../data';
import { model } from '../kit/models';
import { TILE_COLS } from '../kit/tiles';
import { animate, enterK, glide, place, ring, sc, tileCol, type Kit } from './common';
import { wordW } from './letters';

type S<K extends LangScene['k']> = Extract<LangScene, { k: K }>;

/** A card: a round pedestal with the model on it, its word on a plate below. */
export function stand(k: Kit, cd: Card, x: number, z: number, big = 1.15) {
  const { c, p } = k;
  const g = p.group(c.root as Group);
  p.cyl(g, '#f6e7c1', 0.85, 0.9, 0.14, [0, 0.07, 0]);
  p.cyl(g, '#e0c88c', 0.88, 0.92, 0.04, [0, 0.02, 0]);
  const m = model(p, cd.m);
  m.position.y = 0.14;
  m.scale.setScalar(big);
  m.rotation.y = ['wolf', 'cat', 'dog', 'horse', 'pig', 'duck', 'bird', 'snail', 'kangaroo', 'elephant', 'hippo', 'giraffe', 'mouse', 'boat', 'rabbit', 'hammer', 'saw', 'screwdriver'].includes(cd.m) ? -0.5 : 0;
  g.add(m);
  g.position.set(x, 0, z);
  return { g, x, z, base: 1 };
}

const SW = (frFirst: boolean) => (frFirst ? 1 : 1);
void SW;

export function cards(k: Kit, s: S<'cards'>) {
  const { c, plan } = k;
  const R = plan.R;
  const n = s.cards.length;
  const gap = n > 3 ? 2.3 : 2.9;
  const z = s.ref ? 1.5 : 0.5;
  const ref = s.ref ? stand(k, s.ref, plan.v % 2 ? 1.0 : -1.0, -2.2, 1.0) : null;
  if (ref && s.ref) plate(c, s.ref.w, 'q', ref.x, 0.2, ref.z + 1.2, 1.45);
  const wp: ReturnType<typeof twin>[] = [];
  const st = s.cards.map((cd, i) => {
    const o = stand(k, cd, (i - (n - 1) / 2) * gap, z);
    wp.push(twin(k, cd.w, o.x, 0.2, o.z + 1.25, 1.45, 10)); // the word turns gold in place: no second plate on top of it
    return o;
  });
  const hasSyl = s.cards.some((q) => q.syl);
  const sylP = R && hasSyl ? s.cards.map((cd, i) => { const sp = plate(c, (cd.syl ?? []).join('·'), i === s.right ? 'win' : 'n', st[i]!.x, 0.2, z + 2.3, 1.45); fit(sp, 0); return sp; }) : [];
  const mark = R && s.mark ? [plate(c, s.mark, 'win', st[s.right]!.x, 2.7, z, 1.6), ref ? plate(c, s.mark, 'win', ref.x, 2.2, ref.z, 1.6) : null] : [];
  mark.forEach((m) => m && fit(m, 0));
  const ansP = R && s.cards[s.right]!.w !== s.ans ? plate(c, s.ans, 'win', st[s.right]!.x, 1.9, z, 1.45) : null;
  if (ansP) fit(ansP, 0);
  const hl = ring(k, st[s.right]!.x, z, 1.15);
  const dots = R && ref ? Array.from({ length: 9 }, (_, i) => k.p.ball(c.root as Group, PAL.gold, [0.07, 0.07, 0.07], [0, 0, 0], [0, 0, 0], { emissive: PAL.gold })) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    if (ref) sc(ref.g, enterK(a, 0, n + 1));
    st.forEach((o, i) => {
      const enter = enterK(a, i + 1, n + 1);
      const f = ease((e - 0.25) / 0.35);
      const right = i === s.right;
      o.g.position.y = right ? f * 0.55 + Math.max(0, Math.sin(a.t * 4)) * 0.08 * f : 0;
      sc(o.g, enter * (right ? 1 + 0.18 * f : 1 - 0.14 * f));
    });
    hl(R ? ease((e - 0.25) * 4) * 1 : 0);
    sylP.forEach((q, i) => fit(q, ease((e - 0.3 - i * 0.12) * 4)));
    mark.forEach((m) => m && fit(m, ease((e - 0.6) * 4)));
    if (ansP) fit(ansP, ease((e - 0.5) * 4));
    wp.forEach((w, i) => { if (R && i === s.right) w.set(ease((e - 0.5) * 4)); });
    if (ref && dots.length) {
      const x0 = ref.x;
      const x1 = st[s.right]!.x;
      dots.forEach((d, i) => {
        const f = i / (dots.length - 1);
        const vis = ease((e - 0.5) * 3) > f ? 1 : 0;
        d.position.set(MathUtils.lerp(x0, x1, f), 1.2 + Math.sin(Math.PI * f) * 1.1, MathUtils.lerp(ref.z, z, f));
        d.scale.setScalar(vis * 0.07 + 0.0001);
      });
    }
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(st[s.right]!.x, 1.6, z);
    }
  });
}

/** Two plates of one text: the plain one fades into the gold one (they share a spot on purpose). */
export function twin(k: Kit, text: string, x: number, y: number, z: number, s: number, wrap: number, tone: 'win' | 'out' = 'win') {
  const a = plate(k.c, text, 'q', x, y, z, s, wrap);
  a.userData.seq = true;
  if (!k.plan.R) return { a, b: null as Sprite | null, set: (_f: number, _x?: number, _y?: number, _z?: number) => undefined };
  const b = plate(k.c, text, tone, x, y, z, s, wrap);
  b.userData.seq = true;
  fit(b, 0);
  k.c.tick(() => fit(b, 0)); // a resize resets plate scales: the gold twin stays hidden unless set() shows it later in the same frame
  return {
    a,
    b,
    set(f: number, px = x, py = y, pz = z) {
      fit(a, 1 - f);
      fit(b, f);
      a.position.set(px, py, pz);
      b.position.set(px, py, pz);
    },
  };
}

export function choose(k: Kit, s: S<'choose'>) {
  const { c, p, T, plan } = k;
  const R = plan.R;
  const down = s.move === 'down';
  const longOpts = !down && s.opts.some((o) => o.length > 14);
  const nO = s.opts.length;
  const short = s.stem && s.stem.length <= 14 && s.opts.every((o) => o.length <= 4) ? true : false;
  const sentence = !!s.stem && !short;
  // picture first: a long sentence is ONE banner above the picture, the options stay small chips below it
  const bigPic = longOpts || sentence;
  const pic = place(k, bigPic ? s.pic.map((q) => ({ ...q, s: (q.s ?? 1) * (longOpts ? 1.7 : 1.9) })) : s.pic, longOpts ? 1.0 : 0, down ? -1.2 : bigPic ? -1.0 : -1.5);
  const long = !short && s.opts.some((o) => o.length > 14);
  const BANNER_Y = 4.0;
  const BANNER_Z = -2.2;
  let slotX = 0;
  let stemTile: ReturnType<typeof T.tile> | null = null;
  const RZ = 1.0;
  // the stem: a noun tile after an empty slot (articles), or a sentence with a gap
  if (short && s.stem) {
    const w = wordW(s.stem);
    const total = 1.5 + 0.25 + w;
    slotX = -total / 2 + 0.75;
    T.slot(c.root as Group, 1.5, slotX, RZ);
    stemTile = T.tile(s.stem, { w, col: '#fffaf0' });
    stemTile.g.position.set(-total / 2 + 1.75 + w / 2, 0, RZ);
    c.root.add(stemTile.g);
  }
  const stemPlate = sentence ? twin(k, s.stem!.replace('…', '…'), 0, BANNER_Y, BANNER_Z, (s.stem!.length > 45 ? 1.45 : 1.75), 24, 'win') : null;
  // the options
  const tiles3 = short ? s.opts.map((o, j) => {
    const t = T.tile(o, { w: wordW(o), col: tileCol(j, TILE_COLS) });
    const x = (j - (nO - 1) / 2) * 2.2;
    t.g.position.set(x, 0, 2.9);
    c.root.add(t.g);
    return { t, x };
  }) : [];
  const px = (j: number) => (j - (nO - 1) / 2) * (sentence ? 3.5 : 3.0);
  const pz = (_j: number) => (sentence ? 2.3 : s.cut ? 3.7 : 2.6);
  const py = (j: number) => 0.2 + (long ? 0 : 0);
  void py;
  const optP = !short && !longOpts ? s.opts.map((o, j) => twin(k, o, px(j), 0.2, pz(j), 1.45, 10)) : [];
  // long options are already on the answer buttons: the scene shows the picture, and at the reveal the right sentence as one banner
  const banner = R && longOpts ? plate(c, s.ans, 'win', 0, BANNER_Y, BANNER_Z, 1.45, 22) : null;
  if (banner) fit(banner, 0);
  const counts = R && s.count ? pic.map((q, i) => { const sp = plate(c, String(i + 1), 'win', q.x, 1.3 * q.s + 0.6, q.z, 1.45); fit(sp, 0); return sp; }) : [];
  const fi = s.focus !== undefined ? pic[s.focus]! : null;
  const hl = fi ? ring(k, fi.x, fi.z, 0.9 * Math.max(fi.s, 0.9)) : null;
  // the gold sentence once the gap is filled
  const filled = R && sentence ? plate(c, s.stem!.replace('…', s.ans), 'win', 0, BANNER_Y, BANNER_Z, (s.stem!.length > 45 ? 1.45 : 1.75), 24) : null;
  if (filled) {
    filled.userData.seq = true;
    fit(filled, 0);
  }
  const win = R && !short && !sentence ? null : null;
  void win;
  // cut stones: the syllables of the right word laid out on the path
  const stones = R && s.cut ? s.cut.map((t, i) => { const st = T.tile(t, { w: 0.5 * t.length + 1.0, stone: true, col: tileCol(i + 1, TILE_COLS) }); sc(st.g, 0); c.root.add(st.g); return st; }) : [];
  const stonesX = (() => {
    if (!s.cut) return [] as number[];
    const ws = s.cut.map((t) => 0.5 * t.length + 1.0 + 0.25);
    const tot = ws.reduce((a, b) => a + b, 0);
    let x = -tot / 2;
    return ws.map((w) => { const r = x + w / 2; x += w; return r; });
  })();
  // vocabulaire.108: an arrow near the child flips from up to down and the child walks down the stairs
  const arrow = down ? p.cone(c.root as Group, PAL.gold, 0.22, 0.5, [0, 0, 0]) : null;
  const ansT = R && short ? plate(c, s.ans, 'win', slotX, 1.9, RZ, 1.45) : null;
  if (ansT) fit(ansT, 0);
  const sp = sparkles(c);
  let fired = false;
  const kid = pic.find((q) => q.id === 'kid');
  const stairs = pic[0]!;
  const stepX = (kk: number) => stairs.x + (-0.82 + kk * 0.55) * stairs.s;
  const stepY = (kk: number) => 0.25 * (kk + 1) * stairs.s;
  c.tick((a) => {
    const e = a.e;
    pic.forEach((q, i) => {
      const hop = fi === q && !down && e > 0.3 ? Math.abs(Math.sin(a.t * 5)) * 0.25 * Math.min((e - 0.3) * 4, 1) : 0;
      q.g.position.y = hop;
      if (!(down && q === kid)) sc(q.g, q.base * enterK(a, i, pic.length));
    });
    if (down && kid && arrow) {
      sc(kid.g, kid.base * enterK(a, 1, 2));
      const f = ease((e - 0.3) / 0.5);
      const gx = MathUtils.lerp(stepX(1), stepX(-1) - 0.3, f);
      const gy = MathUtils.lerp(stepY(1), 0, f);
      kid.g.position.set(gx, gy, stairs.z + 0.9);
      arrow.position.set(stepX(1), stepY(1) + 1.6 * kid.s + 0.3 + Math.sin(a.t * 4) * 0.05, stairs.z + 0.9);
      arrow.rotation.z = ease((e - 0.15) * 5) * Math.PI;
    }
    hl?.(R ? ease((e - 0.25) * 4) : 0);
    if (banner) fit(banner, ease((e - 0.4) * 3));
    if (ansT) fit(ansT, ease((e - 0.6) * 4));
    counts.forEach((q, i) => fit(q, ease((e - 0.15 - i * 0.14) * 5)));
    // short options: the right tile glides into the slot
    tiles3.forEach(({ t, x }, j) => {
      if (j === s.right) {
        const f = ease((e - 0.25) / 0.45);
        glide(t.g, [x, 2.9], [slotX, RZ], f, 1.0, 0, 0.06);
        t.glow(f);
        sc(t.g, enterK(a, j, nO));
      } else {
        t.g.position.set(x, 0, 2.9);
        sc(t.g, enterK(a, j, nO) * (1 - 0.28 * ease((e - 0.3) * 3)));
      }
    });
    // plate options: the right one turns gold and lifts
    optP.forEach((o, j) => {
      if (!R) return;
      if (j === s.right) {
        const f = ease((e - 0.25) / 0.4);
        o.set(f, sentence ? px(j) * (1 - 0.9 * f) : px(j), 0.2 + f * (sentence || s.cut ? 0 : 0.6), pz(j));
      } else fit(o.a, s.cut || sentence ? 1 - ease((e - 0.3) * 3) : 1 - 0.2 * ease((e - 0.3) * 3));
    });
    if (stemPlate && filled) {
      const f = ease((e - 0.55) / 0.3);
      fit(stemPlate.a, 1 - f);
      fit(filled, f);
    }
    stones.forEach((st, i) => {
      const f = ease((e - 0.55 - i * 0.12) * 5);
      st.g.position.set(stonesX[i]!, Math.abs(Math.sin(f * Math.PI)) * 0.5, RZ + 0.2);
      sc(st.g, f);
    });
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 1.5);
    }
  });
  void SW;
}

export function tf(k: Kit, s: S<'tf'>) {
  const { c, plan } = k;
  const R = plan.R;
  const pic = place(k, s.pic.map((q) => ({ ...q, s: (q.s ?? 1) * 1.6 })), 0, -0.8);
  const bubble = twin(k, s.say, 0, 3.0, -1.6, 1.5, s.say.length > 30 ? 22 : 13, s.right ? 'win' : 'out');
  const stamp = R ? plate(c, plan.fr ? s.ans : s.right ? 'True' : 'False', s.right ? 'win' : 'out', 0, 1.0, 2.6, 2.0) : null;
  if (stamp) fit(stamp, 0);
  const counts = R && s.count ? pic.filter((_q, i) => s.pic[i]!.m !== 'table').map((q, i) => { const sp = plate(c, String(i + 1), 'n', q.x, 1.3 * q.s + 0.6, q.z, 1.45); fit(sp, 0); return sp; }) : [];
  const fi = s.focus !== undefined ? pic[s.focus]! : null;
  const hl = fi ? ring(k, fi.x, fi.z, 0.9) : null;
  const sp = sparkles(c);
  let fired = false;
  animate(k, pic, (a, it) => {
    if (fi === it && a.e > 0.3) it.g.position.y = Math.abs(Math.sin(a.t * 5)) * 0.2 * Math.min((a.e - 0.3) * 4, 1);
  });
  c.tick((a) => {
    const e = a.e;
    counts.forEach((q, i) => fit(q, ease((e - 0.1 - i * 0.14) * 5)));
    bubble.set(ease((e - 0.5) * 4));
    if (stamp) fit(stamp, pop((e - 0.65) / 0.3));
    hl?.(R ? ease((e - 0.25) * 4) : 0);
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 1.5);
    }
  });
}

export function families(k: Kit, s: S<'families'>) {
  const { c, p, plan } = k;
  const n = s.cards.length;
  const gap = 2.9;
  const baskets = s.baskets.map((b, i) => {
    const x = (i - (n - 1) / 2) * gap;
    const g = model(p, 'basket');
    g.position.set(x, 0, -1.6);
    c.root.add(g);
    plate(c, b, 'q', x, 0.3, -0.5, 1.45);
    return { g, x };
  });
  const st = s.cards.map((cd, i) => {
    const o = stand(k, cd, (i - (n - 1) / 2) * gap, 2.3, 1.05);
    plate(c, cd.w, 'q', o.x, 0.2, o.z + 1.2, 1.45);
    return o;
  });
  const tags = plan.R ? s.cards.map((cd, i) => { const q = plate(c, cd.w, 'win', baskets[s.to[i]!]!.x, 1.8, -1.6, 1.45); fit(q, 0); return q; }) : [];
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    tags.forEach((q, i) => fit(q, ease((e - 0.5 - i * 0.15) * 4)));
    baskets.forEach((b, i) => sc(b.g, 1.15 * enterK(a, i, n)));
    st.forEach((o, i) => {
      const f = ease((e - 0.12 - i * 0.2) / 0.3);
      const b = baskets[s.to[i]!]!;
      glide(o.g, [o.x, o.z], [b.x + (i - 1) * 0.06, -1.6], f, 1.6, 0, 0.55);
      sc(o.g, enterK(a, i + 3, n * 2) * (1 - 0.45 * f));
    });
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 0);
    }
  });
  void plan;
}

export function opp(k: Kit, s: S<'opp'>) {
  const { c, p, plan } = k;
  const R = plan.R;
  const n = s.rows.length;
  const cols = 2;
  const rowsN = Math.ceil(n / cols);
  const X = (i: number) => ((i % cols) - (cols - 1) / 2) * 4.4;
  const Z = (i: number) => -1.8 + Math.floor(i / cols) * 2.4;
  const planks: { g: Group; l: Group; i: number }[] = [];
  s.rows.forEach((r, i) => {
    const g = p.group(c.root as Group);
    p.cone(g, '#8a5a2a', 0.35, 0.45, [0, 0.22, 0]);
    const plank = p.group(g);
    p.box(plank, '#d9b58a', [2.6, 0.1, 0.55], [0, 0.55, 0]);
    p.cyl(plank, '#f6e7c1', 0.3, 0.3, 0.05, [1.05, 0.62, 0]);
    const m = model(p, r.m);
    m.position.set(-0.95, 0.6, 0);
    m.scale.setScalar(0.62);
    plank.add(m);
    g.position.set(X(i), 0, Z(i));
    planks.push({ g, l: plank, i });
    plate(c, r.l, 'q', X(i) - 0.95, 0.2, Z(i) + 0.55, 1.45);
  });
  // the reveal draws a gold link from each word to its opposite
  const links = R ? s.rows.map((_r, i) => { const b = p.group(c.root as Group); p.box(b, '#f2b632', [1.9, 0.07, 0.14], [0, 0.04, 0]); b.position.set(X(i), 0, Z(i) + 0.5); return b; }) : [];
  // the loose answers in a tray in front, in a mixed order
  const rz = Z(n - 1) + 2.0 + (rowsN > 1 ? 0.3 : 0);
  const loose = s.order.map((ri, j) => {
    const x = (j - (n - 1) / 2) * 2.0;
    const sp = plate(c, s.rows[ri]!.r, 'n', x, 0.2, rz, 1.45, 8);
    sp.userData.seq = false;
    return { sp, x, ri };
  });
  const sp = sparkles(c);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    planks.forEach((q, i) => sc(q.g, enterK(a, i, n)));
    links.forEach((b, i) => b.scale.set(Math.max(0.001, ease((e - 0.25 - i * 0.05) / 0.3)), 1, 1));
    loose.forEach((l, j) => {
      const f = ease((e - 0.1 - j * 0.12) / 0.3);
      const tx = X(l.ri) + 0.95;
      const tz = Z(l.ri) + 0.0;
      const y = MathUtils.lerp(0.2, 0.2, f) + Math.sin(Math.PI * MathUtils.clamp(f, 0, 1)) * 0.8;
      l.sp.position.set(MathUtils.lerp(l.x, tx, f), y, MathUtils.lerp(rz, tz, f));
    });
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.6, 0);
    }
  });
  void R;
}
