// Families of the histoires scenes, part 2: equal groups (grid: rows, strips, baskets) and sharing.
import { val, type HistPlan, type Params } from './plan';
import { HOLD_D, HOLD_W, holderFixed, inHolder, pieceOf, rows, SP } from './layout';
import type { Fixed, Label, Layout, Piece } from './stage';

type Gd = Extract<Params, { k: 'grid' }>;
const KENTE = ['yellow', 'red', 'green', 'blue', 'orange', 'purple', 'teal', 'pink', 'brown'];

/** r groups of m: rows of things, strips of squares, or one holder per group. The reveal skip-counts m, 2m, ... along them and lands on the total. */
export function grid(p: HistPlan, P: Gd): Layout {
  const R = p.R;
  const r = val(p, P.r);
  const m = val(p, P.m);
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  let w = 0;
  let d = 0;
  const cum = (i: number) => String((i + 1) * m);
  if (P.lay === 'rows') {
    const per = m;
    w = per * SP;
    d = r * SP * 1.1;
    for (let i = 0; i < r; i++) {
      rows(m, per, 0, 0).forEach((s, k) => pieces.push(pieceOf(P.tok, { ...s, z: (i - (r - 1) / 2) * SP * 1.12 }, { at: i / r, hop: 0.45, ...(R && k === 0 ? {} : {}) })));
      if (r <= 4 || (i + 1) % 2 === 0) labels.push({ text: cum(i), x: w / 2 + 1.1, y: 0.7, z: (i - (r - 1) / 2) * SP * 1.12, tone: 'n', only: 'r', at: i / r });
    }
  } else if (P.lay === 'cols') {
    w = r * SP;
    d = m * SP;
    for (let j = 0; j < r; j++) {
      for (let k = 0; k < m; k++) pieces.push({ tok: `${P.tok}/${KENTE[j % KENTE.length]}`, x: (j - (r - 1) / 2) * SP, z: (k - (m - 1) / 2) * SP, y: 0, s: 1.05, at: j / r, hop: 0.45 });
      labels.push({ text: cum(j), x: (j - (r - 1) / 2) * SP, y: 0.5, z: -(m / 2) * SP - 0.9, tone: 'n', only: 'r', at: j / r });
    }
    labels.push({ text: `${m}`, x: -(r / 2) * SP - 1.0, y: 0.5, z: 0, tone: 'q' });
  } else {
    const kind = P.hold ?? 'basket';
    const perRow = r <= 3 ? r : r === 4 ? 4 : r <= 6 ? 3 : 5;
    const nr = Math.ceil(r / perRow);
    const pw = (HOLD_W[kind] ?? 2) * (kind === 'basket' ? 1.15 : 1.1);
    const pd = (HOLD_D[kind] ?? 1.8) * 1.15;
    w = perRow * pw;
    d = nr * pd;
    for (let g = 0; g < r; g++) {
      const inRow = Math.min(perRow, r - Math.floor(g / perRow) * perRow);
      const hx = ((g % perRow) - (inRow - 1) / 2) * pw;
      const hz = (Math.floor(g / perRow) - (nr - 1) / 2) * pd;
      const hf = holderFixed(kind, hx, hz);
      if (hf) fixed.push(P.tint ? { ...hf, tok: hf.tok } : hf);
      inHolder(kind, m, hx, hz).forEach((s) => pieces.push(pieceOf(P.tok, s, { at: g / r, hop: 0.5 })));
      labels.push({ text: cum(g), x: hx, y: 1.5, z: hz - pd / 2 + 0.1, tone: 'n', only: 'r', at: g / r });
    }
    labels.push({ text: String(m), x: -w / 2 - 0.9, y: 0.7, z: 0, tone: 'q' });
  }
  if (P.dec === 'mat') fixed.push({ tok: 'mat', x: 0, y: -0.02, z: 0, s: Math.max(w, d * 1.5) / 3 + 0.3 });
  if (P.dec === 'baobab') fixed.push({ tok: 'baobab', x: -w / 2 - 3.2, z: -d / 2 - 1.5, s: 0.95 });
  if (P.dec === 'tree') fixed.push({ tok: 'tree', x: w / 2 + 3, z: -d / 2 - 1.5, s: 0.85 });
  if (P.dec === 'stall') fixed.push({ tok: 'stall', x: 0, z: -d / 2 - 2.1, s: 1.1 });
  if (R) labels.push({ text: `= ${p.ans ?? r * m}`, x: 0, y: 2.2, z: -d / 2 - 1.8, tone: 'win', only: 'r', at: 0.95 });
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: -1 }, pitch: 0.95 };
}

type Sh = Extract<Params, { k: 'share' }>;
/** t things shared out into h holders: they walk into the holders at the reveal, each holder shows its share */
export function share(p: HistPlan, P: Sh): Layout {
  const R = p.R;
  const t = val(p, P.t);
  const h = val(p, P.h) || 1;
  const per = Math.round(t / h);
  const kind = P.hold;
  const perRow = h <= 4 ? h : Math.ceil(h / 2);
  const nr = Math.ceil(h / perRow);
  const pw = (kind === 'canoe' ? 3.7 : 2.1) * 1;
  const pd = kind === 'canoe' ? 2.1 : 2.1;
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const hz0 = -((nr - 1) * pd) / 2 - 1.6;
  const hold: { x: number; z: number }[] = [];
  for (let g = 0; g < h; g++) {
    const inRow = Math.min(perRow, h - Math.floor(g / perRow) * perRow);
    const hx = ((g % perRow) - (inRow - 1) / 2) * pw;
    const hz = hz0 + Math.floor(g / perRow) * pd;
    hold.push({ x: hx, z: hz });
    const hf = holderFixed(kind, hx, hz);
    if (hf) fixed.push(hf);
  }
  const perLine = t <= 14 ? Math.ceil(t / 2) : 10;
  const sc = t > 30 ? 0.8 : 1;
  const sp = SP * (t > 30 ? 0.8 : 1);
  const front = hz0 + (nr - 1) * pd + 3.1;
  const slots = rows(t, perLine, 0, front, sp, sp * 1.05);
  slots.forEach((s, i) => {
    const g = Math.floor(i / per);
    const inner = inHolder(kind, per, hold[g]!.x, hold[g]!.z)[i % per]!;
    pieces.push({ tok: P.tok, x: s.x, z: s.z, s: sc, y: 0, X: inner.x, Z: inner.z, Y: inner.y, S: inner.s * (kind === 'canoe' ? 1.0 : 1.15), at: i / t, hop: 0.9 });
  });
  labels.push({ text: String(t), x: -(perLine * sp) / 2 - 1.2, y: 0.6, z: front, tone: 'q' });
  if (R) hold.forEach((hh, g) => labels.push({ text: String(per), x: hh.x, y: 1.9, z: hh.z - 0.2, tone: 'win', only: 'r', at: 0.55 + (g / h) * 0.3 }));
  if (P.dec === 'dock') fixed.push({ tok: 'dock', x: 0, z: front + 0.2, s: 2.2 });
  if (P.dec === 'river') fixed.push({ tok: 'river', x: 0, z: hz0 + 0.4, s: 1.3 });
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: hz0 }, pitch: 0.95 };
}
