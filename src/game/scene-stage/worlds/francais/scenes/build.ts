// Ordering scenes: letters into a word, syllable stones into a word, words into a sentence, letters or words into alphabetical order.
// The tiles sit scrambled; the reveal slides each one into its slot, left to right. One row of tiles gets its own rail, longer ones are re-ordered on their own numbered pads.
import type { Group } from 'three';
import { PAL, ease, fit, plate, sparkles } from '../../../gl3d/kit';
import type { LangScene } from '../data';
import { model } from '../kit/models';
import { TILE_COLS, type Tile } from '../kit/tiles';
import { animate, enterK, glide, place, rowsOf, sc, tileCol, type Kit } from './common';
import { wordW } from './letters';

type S<K extends LangScene['k']> = Extract<LangScene, { k: K }>;

export function build(k: Kit, s: S<'build'>) {
  const { c, T, p, plan } = k;
  const R = plan.R;
  const n = s.tiles.length;
  const sorting = !!s.items;
  const w = s.tiles.map((t) => (sorting ? 3.7 : s.stone ? Math.max(1.5, 0.4 * t.length + 1.0) : s.sentence ? wordW(t) : 1.0));
  const maxW = sorting ? 8.0 : s.stone ? 9.0 : 7.6;
  const disp = rowsOf(w, maxW, 0.22);
  const rows = Math.max(...disp.map((q) => q.row)) + 1;
  // slot of every tile: where its text stands in the answer (equal texts take the next free slot)
  const used = Array(n).fill(false) as boolean[];
  const slotOf = s.tiles.map((t) => {
    const j = s.answer.findIndex((a, q) => a === t && !used[q]);
    used[j] = true;
    return j;
  });
  const ansW = s.answer.map((a) => w[s.tiles.indexOf(a)]!);
  const dst = rowsOf(ansW, maxW, 0.22);
  const sep = rows === 1 && !sorting; // one row: its own rail behind the loose tiles
  const rowGap = sorting ? 2.1 : 2.3;
  const zLoose = sep ? 2.9 : 0.4;
  const zRail = 0.9;
  const pic = s.pic ? place(k, s.pic, 0, sep ? -2.1 : -2.8) : [];
  // pads / rail slots (in the order of the answer)
  const railZ = (j: number) => (sep ? zRail : zLoose + dst[j]!.row * rowGap);
  const rail = p.group(c.root as Group);
  if (sep) p.box(rail, '#b89a6a', [dst.reduce((m, q, j) => Math.max(m, Math.abs(q.x) + ansW[j]! / 2), 0) * 2 + 0.6, 0.08, 1.35], [0, 0.0, zRail]);
  s.answer.forEach((_, j) => T.slot(rail, ansW[j]!, dst[j]!.x, railZ(j)));
  const tl: { t: Tile; i: number }[] = s.tiles.map((txt, i) => {
    const t = T.tile(txt, { w: sorting ? 2.5 : w[i]!, col: tileCol(i, TILE_COLS), stone: s.stone });
    if (s.items) {
      const m = model(p, s.items[i]!.m);
      m.position.y = 0;
      m.scale.setScalar(0.85);
      m.position.x = -1.75; // beside the block, never on its text
      t.g.add(m);
    }
    c.root.add(t.g);
    return { t, i };
  });
  const win = R ? plate(c, s.ans, 'win', 0, 3.3, -1.8, 1.5, 22) : null;
  if (win) fit(win, 0);
  const sp = sparkles(c);
  let fired = false;
  animate(k, pic);
  c.tick((a) => {
    const e = a.e;
    tl.forEach(({ t, i }) => {
      const j = slotOf[i]!;
      const f = ease((e - 0.05 - (0.4 * j) / Math.max(n, 1)) / 0.25);
      const off = sorting ? 0.9 : 0; // the picture of a block stands on its left
      const from: [number, number] = [disp[i]!.x + off, zLoose + disp[i]!.row * rowGap];
      const to: [number, number] = [dst[j]!.x + off, railZ(j)];
      glide(t.g, from, to, f, sorting ? 1.2 : 1.0, 0, sep ? 0.07 : 0.07 * ease(f));
      sc(t.g, enterK(a, i, n));
      t.glow(f >= 1 ? 0.35 : 0);
    });
    if (win) fit(win, ease((e - 0.55) * 4));
    if (!fired && a.ok && e >= 0.9) {
      fired = true;
      sp.go(0, 1.4, sep ? zRail : zLoose);
    }
  });
  void PAL;
  void (null as unknown as Group);
}
