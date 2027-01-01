// Letter and counting scenes: first/last letter of a word, count the letters, count syllables on drums, count the words of a line, books on shelves.
import { MathUtils } from 'three';
import { BoxGeometry, type Group } from 'three';
import { PAL, colour, counted, ease, fit, plate, pop, sparkles, stag } from '../../../gl3d/kit';
import type { LangScene } from '../data';
import { TILE_COLS } from '../kit/tiles';
import { animate, counter, enterK, glide, place, rowsOf, sc, tileCol, type Kit } from './common';

type S<K extends LangScene['k']> = Extract<LangScene, { k: K }>;
export const wordW = (s: string) => Math.max(1.3, 0.38 * s.length + 0.9);
const hh = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

/** The word as ONE block at the question; at the reveal it breaks into its letter blocks. Returns the letter tiles and a driver. */
function wordToLetters(k: Kit, word: string, rowsMax: number, z: number, cols: readonly string[]) {
  const { c, T } = k;
  const n = word.length;
  const pos = rowsOf(Array(n).fill(1.0), rowsMax, 0.14);
  const rows = Math.max(...pos.map((q) => q.row)) + 1;
  const whole = T.tile(word, { w: Math.min(0.5 * n + 1.4, 7.4), col: '#ffd166' });
  whole.g.position.set(0, 0, z + (rows - 1) * 0.6);
  c.root.add(whole.g);
  const letters = [...word].map((ch, i) => {
    const t = T.tile(ch, { w: 1, col: tileCol(i, cols) });
    t.g.position.set(pos[i]!.x, 0, z + pos[i]!.row * 1.25);
    c.root.add(t.g);
    return t;
  });
  /** f 0..1: the word splits into letters */
  const drive = (f: number) => {
    sc(whole.g, 1 - ease(f * 4));
    letters.forEach((t, i) => sc(t.g, f <= 0 ? 0 : pop((f - 0.16 - (0.18 * i) / n) / 0.3)));
  };
  return { letters, whole, drive, pos, rows };
}

export function letterAt(k: Kit, s: S<'letterAt'>) {
  const { c, T, plan } = k;
  const R = plan.R;
  const n = s.word.length;
  const pic = place(k, [{ m: s.m, s: 1.6, x: plan.v % 2 ? 1.2 : -1.2 }], 0, -2.0);
  const row = wordToLetters(k, s.word, 8, 0.3, TILE_COLS);
  const t = s.at === 'first' ? 0 : n - 1;
  const opts = s.opts.map((o, j) => {
    const tl = T.tile(o, { w: 1, col: tileCol(j + 2, TILE_COLS) });
    const x = (j - (s.opts.length - 1) / 2) * 1.9;
    tl.g.position.set(x, 0, 2.7);
    c.root.add(tl.g);
    return { tl, x };
  });
  const sp = sparkles(c);
  const tx = row.pos[t]!.x;
  const win = R ? plate(c, s.ans, 'win', tx, 2.0, 1.9, 1.45) : null;
  if (win) fit(win, 0);
  let fired = false;
  animate(k, pic);
  c.tick((a) => {
    const e = a.e;
    row.drive(ease((e - 0.04) * 5));
    row.letters.forEach((l, i) => {
      const up = i === t ? ease((e - 0.4) * 4) : 0;
      l.g.position.y = up * 0.35;
      l.glow(up);
    });
    opts.forEach((o, j) => {
      const enter = enterK(a, j, opts.length);
      if (j === s.right) {
        const f = ease((e - 0.38) / 0.4);
        glide(o.tl.g, [o.x, 2.7], [tx, 1.7], f, 1.1);
        o.tl.glow(f);
      } else {
        o.tl.g.position.set(o.x, 0, 2.7);
        sc(o.tl.g, 1 - 0.25 * ease((e - 0.35) * 3));
        return;
      }
      sc(o.tl.g, enter);
    });
    if (win) fit(win, ease((e - 0.75) * 5));
    if (!fired && a.ok && e >= 0.95) {
      fired = true;
      sp.go(tx, 1.2, 1.7);
    }
  });
}

export function spellCount(k: Kit, s: S<'spellCount'>) {
  const { c, plan } = k;
  const n = s.word.length;
  const pic = place(k, [{ m: s.m, s: s.m === 'hippo' ? 1.3 : 1.5, x: plan.v % 2 ? 2.4 : -2.4 }], 0, -2.4);
  const row = wordToLetters(k, s.word, n > 6 ? 6.6 : 8, 0.6, TILE_COLS);
  const show = counter(k, n, 0, 1.9, 0.6 + (row.rows - 1) * 0.6);
  const sp = sparkles(c);
  animate(k, pic);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    row.drive(ease((e - 0.04) * 5));
    const m = MathUtils.clamp((e - 0.3) / 0.6, 0, 1);
    const cur = Math.floor(m * n + 0.0001);
    row.letters.forEach((l, i) => {
      const hop = i === cur - 1 ? Math.abs(Math.sin(((m * n) % 1) * Math.PI)) * 0.35 : 0;
      l.g.position.y = hop;
      l.glow(i < cur ? 0.7 : 0);
    });
    show(cur);
    if (!fired && a.ok && cur >= n) {
      fired = true;
      sp.go(0, 1.8, 0.6);
    }
  });
}

export function syllCount(k: Kit, s: S<'syllCount'>) {
  const { c, p, T, plan } = k;
  const R = plan.R;
  const N = 6;
  const pic = place(k, [{ m: s.m, s: s.m === 'helicopter' ? 1.0 : 1.5, x: plan.v % 2 ? 2.8 : -2.6 }], 0, -2.2);
  const wp = plate(c, s.word, 'q', pic[0]!.x, 0.2, -0.2, 1.45);
  void wp;
  const SX = 1.3;
  const pads: { g: Group; top: Group; x: number; z: number; base: string }[] = [];
  for (let i = 0; i < N; i++) {
    const g = p.group();
    const x = (i - (N - 1) / 2) * SX;
    const z = s.style === 'stones' ? 1.6 + (i % 2 ? 0.45 : -0.2) : 1.7;
    const top = p.group(g);
    const col = tileCol(i, ['#e8553d', '#4aa8e8', '#ffd166', '#4fd1c5', '#ff8fb1', '#b6e35a']);
    if (s.style === 'drums') {
      p.cyl(top, '#8a5a2a', 0.5, 0.5, 0.5, [0, 0.25, 0]);
      p.cyl(top, '#fffaf0', 0.46, 0.46, 0.06, [0, 0.52, 0]);
      p.cyl(top, col, 0.5, 0.5, 0.1, [0, 0.3, 0]);
    } else if (s.style === 'stones') {
      p.cyl(top, '#a9a4b8', 0.52, 0.56, 0.28, [0, 0.14, 0]);
      p.cyl(top, '#c9c4d6', 0.46, 0.46, 0.04, [0, 0.29, 0]);
    } else {
      p.box(top, '#5b4f78', [0.95, 0.2, 0.95], [0, 0.1, 0]);
      p.box(top, col, [0.8, 0.06, 0.8], [0, 0.22, 0]);
    }
    g.position.set(x, 0, z);
    c.root.add(g);
    pads.push({ g, top, x, z, base: col });
  }
  const nS = s.syl.length;
  const syl = R ? s.syl.map((t, i) => { const sp = plate(c, t, 'q', pads[i]!.x, 1.15, pads[i]!.z, 1.45); fit(sp, 0); return sp; }) : [];
  const show = counter(k, nS, 0, 2.4, 1.7);
  const sp = sparkles(c);
  animate(k, pic);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    const m = MathUtils.clamp((e - 0.1) / 0.8, 0, 1);
    const cur = Math.floor(m * nS + 0.0001);
    pads.forEach((pd, i) => {
      const active = R && i < nS && i < cur;
      const hop = R && i === cur - 1 ? Math.abs(Math.sin(((m * nS) % 1) * Math.PI)) * 0.25 : 0;
      pd.top.position.y = hop;
      pd.top.scale.setScalar(1 + (active ? 0.06 : 0));
      sc(pd.g, enterK(a, i, N));
    });
    syl.forEach((sp2, i) => fit(sp2, i < cur ? ease((m * nS - i) * 3) : 0));
    show(cur);
    if (!fired && a.ok && cur >= nS) {
      fired = true;
      sp.go(0, 1.4, 1.7);
    }
  });
  void T;
}

export function words(k: Kit, s: S<'words'>) {
  const { c, T, p, plan } = k;
  const R = plan.R;
  const ws = s.words.map(wordW);
  const pos = rowsOf(ws, 8.2, 0.2);
  const rows = Math.max(...pos.map((q) => q.row)) + 1;
  // blackboard behind the words
  const bw = Math.max(...pos.map((q, i) => Math.abs(q.x) + ws[i]! / 2)) * 2 + 0.8;
  p.box(c.root as Group, '#7a5230', [bw + 0.4, 2.2 + (rows - 1) * 1.3, 0.2], [0, 1.5 + (rows - 1) * 0.65, -2.0]);
  p.box(c.root as Group, '#2f6b4f', [bw, 2.0 + (rows - 1) * 1.3, 0.1], [0, 1.5 + (rows - 1) * 0.65, -1.88]);
  const pic = s.pic ? place(k, s.pic, plan.v % 2 ? 3.4 : -3.4, -0.2, 0.9) : [];
  const tilesT = s.words.map((w, i) => {
    const t = T.tile(w, { w: ws[i]!, col: tileCol(i, TILE_COLS) });
    t.g.position.set(pos[i]!.x, 0, 0.6 + pos[i]!.row * 1.25 - (rows - 1) * 0.3);
    c.root.add(t.g);
    return t;
  });
  const chips = R
    ? s.words.map((w, i) => {
        const last = w.slice(-1);
        const hit = s.mode === 'endS' ? last === 's' : true;
        const ch = T.tile(s.mode === 'endS' ? last : String(i + 1), { w: 0.7, h: 0.6, col: hit ? PAL.gold : '#c9c4d6' });
        const x = s.mode === 'endS' ? pos[i]!.x + ws[i]! / 2 - 0.2 : pos[i]!.x;
        ch.g.position.set(x, 0.95, tilesT[i]!.g.position.z);
        sc(ch.g, 0);
        c.root.add(ch.g);
        return { ch, hit };
      })
    : [];
  const total = s.mode === 'endS' ? chips.filter((q) => q.hit).length : s.words.length;
  const show = counter(k, total, 0, 2.4, 0.6);
  const sp = sparkles(c);
  animate(k, pic);
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    const m = MathUtils.clamp((e - 0.1) / 0.8, 0, 1);
    const cur = Math.floor(m * s.words.length + 0.0001);
    let hits = 0;
    tilesT.forEach((t, i) => {
      sc(t.g, enterK(a, i, tilesT.length));
      const on = R && i < cur;
      const hop = R && i === cur - 1 ? Math.abs(Math.sin(((m * s.words.length) % 1) * Math.PI)) * 0.3 : 0;
      t.g.position.y = hop;
      const hit = chips[i]?.hit ?? false;
      t.glow(on && hit ? 0.6 : 0);
      if (chips[i]) {
        sc(chips[i]!.ch.g, on ? pop((m * s.words.length - i) * 2.5) : 0);
        if (on && hit) hits++;
      }
    });
    show(R ? (s.mode === 'endS' ? hits : cur) : 0);
    if (!fired && a.ok && cur >= s.words.length) {
      fired = true;
      sp.go(0, 2.0, 0.6);
    }
  });
}

export function lines(k: Kit, s: S<'lines'>) {
  const { c, plan } = k;
  const R = plan.R;
  const total = s.groups.reduce((a, b) => a + b, 0);
  c.expect = total;
  const cell = c.own(new BoxGeometry(0.5, 0.2, 0.62));
  const set = counted(c, cell, colour(c, '#ffffff', { roughness: 0.6 }), total);
  c.root.children.forEach(() => undefined);
  // the notebook page
  const p = k.p;
  const page = p.group(c.root as Group);
  p.box(page, '#fffaf0', [8.4, 0.12, 1.2 + s.groups.length * 1.35], [0, 0.06, 0.2 + (s.groups.length - 1) * 0.65]);
  p.box(page, '#e8553d', [0.08, 0.14, 1.2 + s.groups.length * 1.35], [-3.9, 0.07, 0.2 + (s.groups.length - 1) * 0.65]);
  const pic = place(k, [{ m: s.m, s: 1.6, x: 5.2, z: 0, ry: 0.2 }], 0, 0.4);
  const cols = ['#4aa8e8', '#e8553d', '#ffd166', '#4fd1c5', '#ff8fb1', '#b6e35a'];
  const cellPos: { x: number; z: number }[] = [];
  s.groups.forEach((g, r) => {
    const x0 = -3.3;
    for (let i = 0; i < g; i++) cellPos.push({ x: x0 + i * 0.52 + (i >= 12 ? 0 : 0), z: -0.4 + r * 1.35 });
  });
  const show = counter(k, total, 4.9, 2.4, 0.6);
  void show;
  const sp = sparkles(c);
  animate(k, pic);
  const sum = R ? counter(k, total, 0, 2.2, 0.9) : (_v: number) => undefined;
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    const m = MathUtils.clamp((e - 0.1) / 0.8, 0, 1);
    const cur = Math.floor(m * total + 0.0001);
    cellPos.forEach((q, i) => {
      const enter = Math.max(pop((a.enter * 2.2 - (i / total) * 1.2) / 0.8), 0.001);
      const lit = R && i < cur;
      set.set(i, q.x, 0.2 + (lit && i === cur - 1 ? 0.25 : 0), q.z, enter);
      set.tint(i, lit ? 1 : 0.9, lit ? 0.75 : 0.9, lit ? 0.2 : 0.9);
      void cols;
    });
    set.commit();
    sum(R ? Math.min(cur, total) : 0);
    if (!fired && a.ok && cur >= total) {
      fired = true;
      sp.go(0, 1.8, 0.9);
    }
  });
}

export function stacks(k: Kit, s: S<'stacks'>) {
  const { c, p, plan } = k;
  const R = plan.R;
  const total = s.n * s.per;
  c.expect = total;
  const book = c.own(new BoxGeometry(0.9, 0.16, 0.62));
  const set = counted(c, book, colour(c, '#ffffff', { roughness: 0.6 }), total);
  // a long shelf, a stack per slot
  p.box(c.root as Group, '#c98a4b', [s.n * 1.35 + 0.5, 0.16, 1.3], [0, 0.08, 0]);
  p.box(c.root as Group, '#9b6633', [s.n * 1.35 + 0.5, 1.9, 0.12], [0, 1.1, -0.78]);
  const cols = ['#e8553d', '#4aa8e8', '#ffd166', '#4fd1c5', '#ff8fb1', '#b6e35a', '#c3a6ff'];
  const sp = sparkles(c);
  const sum = R ? counter(k, s.n, 0, 3.0, 0.4) : (_v: number) => undefined;
  const run = R ? Array.from({ length: s.n }, (_, i) => { const q = plate(c, String((i + 1) * s.per), i === s.n - 1 ? 'win' : 'n', (i - (s.n - 1) / 2) * 1.35, 2.2, 0.4, i === s.n - 1 ? 1.6 : 1.3); q.userData.seq = true; fit(q, 0); return q; }) : [];
  void sum;
  let fired = false;
  c.tick((a) => {
    const e = a.e;
    const m = MathUtils.clamp((e - 0.1) / 0.8, 0, 1);
    const done = Math.floor(m * s.n + 0.0001);
    for (let st = 0; st < s.n; st++) {
      for (let b = 0; b < s.per; b++) {
        const i = st * s.per + b;
        const enter = Math.max(pop((a.enter * 2.2 - (i / total) * 1.2) / 0.8), 0.001);
        const lit = R && st < done;
        set.set(i, (st - (s.n - 1) / 2) * 1.35 + (b % 2 ? 0.05 : -0.05), 0.24 + b * 0.17, 0.0, enter, (b % 3) * 0.05);
        const [tr, tg, tb] = lit ? [1, 0.85, 0.35] : hex(cols[(st + b) % cols.length]!);
        set.tint(i, tr!, tg!, tb!);
      }
    }
    set.commit();
    run.forEach((q, i) => fit(q, R && i === done - 1 ? 1 : 0));
    if (!fired && a.ok && done >= s.n) {
      fired = true;
      sp.go(0, 2.4, 0.4);
    }
  });
}
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
void stag;
void hh;
