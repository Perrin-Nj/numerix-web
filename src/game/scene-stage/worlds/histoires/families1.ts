// Families of the histoires scenes, part 1: adding (join) and taking away (take). Each returns a Layout for the question or the reveal state.
import { val, type G, type HistPlan, type Params } from './plan';
import { HOLD_D, HOLD_W, inHolder, holderFixed, pieceOf, rows, SP, tens, trays, type Slot } from './layout';
import type { Fixed, Label, Layout, Piece } from './stage';

type J = Extract<Params, { k: 'join' }>;
type Holder = { tok: string; x: number; z: number; n: number; s?: number };
type Loc = { slots: Slot[]; holders: Holder[]; w: number; d: number; cnt: number; units: { x: number; z: number; n: number }[] };
export const T = (p: HistPlan, fr: string, en: string) => (p.lang === 'fr' ? fr : en);

/** one group laid out around (0, 0): loose in a row, in trays of ten, or one holder per unit */
function local(g: G, cnt: number, units: number): Loc {
  const u = (g.u as number | undefined) ?? 1;
  if (u > 1) {
    const perRow = g.agg ? Math.min(units, 5) : units <= 3 ? units : units <= 6 ? 3 : 4;
    const kind = g.unit ?? 'tray';
    const pw = g.agg ? 1.5 : HOLD_W[kind] ?? 3.3;
    const pd = g.agg ? 1.4 : HOLD_D[kind] ?? 1.8;
    const nr = Math.ceil(units / perRow);
    const slots: Slot[] = [];
    const holders: Holder[] = [];
    const us: Loc['units'] = [];
    for (let j = 0; j < units; j++) {
      const inRow = Math.min(perRow, units - Math.floor(j / perRow) * perRow);
      const hx = ((j % perRow) - (inRow - 1) / 2) * pw;
      const hz = (Math.floor(j / perRow) - (nr - 1) / 2) * pd;
      us.push({ x: hx, z: hz, n: u });
      if (g.agg) slots.push({ x: hx, z: hz, s: 1.1, y: 0 });
      else {
        holders.push({ tok: kind, x: hx, z: hz, n: u });
        slots.push(...inHolder(kind, u, hx, hz));
      }
    }
    return { slots, holders, w: perRow * pw, d: nr * pd, cnt: g.agg ? units : cnt, units: us };
  }
  if (!g.loose && (g.tr || cnt > 10)) {
    const t = trays(cnt, 0, 0, g.unit ?? 'tray');
    return { slots: t.slots, holders: t.holders.map((h) => ({ tok: g.unit ?? 'tray', ...h })), w: t.w, d: t.d, cnt, units: t.holders };
  }
  const per = cnt > 10 ? 5 : 10; // a long loose row would stretch the camera fit: wrap at five
  const slots = rows(cnt, per, 0, 0);
  return { slots, holders: [], w: Math.min(cnt, per) * SP, d: Math.ceil(cnt / per) * SP, cnt, units: [{ x: 0, z: 0, n: cnt }] };
}

export function join(p: HistPlan, P: J): Layout {
  const R = p.R;
  const n = (k: string) => val(p, k);
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const locs = P.g.map((g) => local(g, n(g.c) * ((g.u as number | undefined) ?? 1), n(g.c)));
  if (P.lay === 'ring') return ring(p, P);
  const gap = P.lay === 'depth' ? 1.8 : 1.8;
  const total = locs.reduce((a, l) => a + l.cnt, 0);
  const depth = P.lay === 'depth';
  const sumW = locs.reduce((a, l) => a + l.w, 0) + gap * (locs.length - 1);
  const sumD = locs.reduce((a, l) => a + l.d, 0) + gap * (locs.length - 1);
  let off = depth ? -sumD / 2 : -sumW / 2;
  const merge = !P.count && P.g.every((g) => ((g.u as number | undefined) ?? 1) === 1);
  const useTrays = P.g.some((g) => g.tr) || total > 20; // up to 20 loose things gather into two rows of ten: the camera fit stays wide enough
  const comb = merge ? (useTrays ? trays(total, 0, 0) : { holders: [], slots: tens(total, 0, 0), w: 10 * SP, d: 2 * SP }) : null;
  let idx = 0;
  const cumul: { x: number; z: number; v: number; rank: number }[] = [];
  let running = 0;
  P.g.forEach((g, gi) => {
    const l = locs[gi]!;
    const ox = depth ? 0 : off + l.w / 2;
    const oz = depth ? off + l.d / 2 : 0;
    off += (depth ? l.d : l.w) + gap;
    const y0 = P.dec === 'shelf' ? 0.14 : 0;
    if (P.dec === 'shelf') fixed.push({ tok: `shelf/${g.tint ?? 'brown'}`, x: ox, z: oz + 0.05, s: Math.max(l.w / 9, 0.95) + 0.1 });
    l.holders.forEach((h) => fixed.push({ tok: h.tok, x: ox + h.x, z: oz + h.z, s: h.tok === 'canoe' ? 2.4 : 1, only: comb && R ? 'q' : undefined }));
    if (g.hold) fixed.push({ tok: g.hold, x: ox, z: oz - l.d / 2 - 1.1, s: 1.6, only: R && comb ? 'q' : undefined });
    l.slots.forEach((s, i) => {
      const pc = pieceOf(g.agg ? 'sack' : g.tok, { ...s, y: s.y + y0 }, { at: (idx + i) / Math.max(total, 1) });
      if (g.tint && g.agg) pc.tok = `sack/${g.tint}`;
      pc.x += ox;
      pc.z += oz;
      if (comb && R) {
        const t = comb.slots[idx + i]!;
        pc.X = t.x;
        pc.Z = t.z;
        pc.S = t.s;
        pc.Y = t.y;
        pc.hop = 0.7;
      }
      pieces.push(pc);
    });
    idx += l.slots.length;
    // the plate of the group: its count, beside the group (before the reveal)
    const px = depth ? ox - l.w / 2 - 1.4 : ox;
    const pz = depth ? oz : oz - l.d / 2 - 0.5;
    const unitsTxt = ((g.u as number | undefined) ?? 1) > 1 ? `${n(g.c)} × ${g.u}` : String(l.cnt);
    labels.push({ text: unitsTxt, x: px, y: depth ? 0.6 : 1.7, z: pz, tone: 'q' });
    // skip count over each unit (count reveal)
    if (!comb && R) {
      const perUnit = g.agg ? false : l.units.length <= 6;
      if (perUnit) l.units.forEach((u) => ((running += u.n), cumul.push({ x: ox + u.x, z: oz + u.z, v: running, rank: cumul.length })));
      else {
        running += l.cnt * (g.agg ? ((g.u as number | undefined) ?? 1) : 1);
        cumul.push({ x: ox, z: oz, v: running, rank: cumul.length });
      }
    }
  });
  if (comb && R) {
    comb.holders.forEach((h) => fixed.push({ tok: 'tray', x: h.x, z: h.z, only: 'r' }));
  }
  if (R) {
    cumul.forEach((c, i) => labels.push({ text: String(c.v), x: c.x, y: 1.7, z: c.z - 0.6, tone: i === cumul.length - 1 && false ? 'win' : 'n', only: 'r', at: i / Math.max(cumul.length, 1) }));
    const top = comb ? -(comb.d / 2) - 1.2 : -(depth ? sumD / 2 : 1.6);
    labels.push({ text: `= ${p.ans ?? total}`, x: 0, y: 2.1, z: top - 0.2, tone: 'win', only: 'r', at: 0.9 });
  }
  if (P.dec) decor(P.dec, fixed, sumW, sumD, R && !!comb);
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: -1 }, pitch: depth || total > 20 ? 0.95 : 0.8 };
}

/** scenery under and behind a scene (not counted) */
export function decor(name: string, fixed: Fixed[], w: number, d: number, merged = false) {
  if (name === 'fire') fixed.push({ tok: 'fire', x: 0, z: 0, s: 1.1, only: merged ? 'q' : undefined });
  else if (name === 'mat') fixed.push({ tok: 'mat', x: 0, y: -0.02, z: 0.1, s: Math.max(1.6, w / 4.5) });
  else if (name === 'tree') fixed.push({ tok: 'tree', x: -w / 2 - 2.6, z: -2, s: 0.9 });
  else if (name === 'talk') fixed.push({ tok: 'talk', x: 0, z: -3.2, s: 1.7 });
  else if (name === 'baobab') fixed.push({ tok: 'baobab', x: w / 2 + 3.2, z: -3.2, s: 1 });
}

/** a ring of chairs around the tree; the others join the ring at the reveal */
function ring(p: HistPlan, P: J): Layout {
  const R = p.R;
  const a = val(p, P.g[0]!.c);
  const b = val(p, P.g[1]!.c);
  const pieces: Piece[] = [];
  const r0 = 3.3;
  const r1 = 3.9;
  const face = (t: number) => Math.atan2(-Math.cos(t), -Math.sin(t));
  for (let i = 0; i < a + b; i++) {
    const t0 = (i / a) * Math.PI * 2;
    const t1 = (i / (a + b)) * Math.PI * 2;
    const blue = i < a;
    const cur = blue ? { x: Math.cos(t0) * r0, z: Math.sin(t0) * r0, ry: face(t0) } : { x: r0 + 3.6, z: (i - a - (b - 1) / 2) * 1.0, ry: Math.PI / 2 };
    pieces.push({ tok: blue ? P.g[0]!.tok : P.g[1]!.tok, x: cur.x, z: cur.z, ry: cur.ry, s: 1.05, X: Math.cos(t1) * r1, Z: Math.sin(t1) * r1, RY: face(t1), at: i / (a + b), hop: 0.6 });
  }
  const labels: Label[] = [
    { text: String(a), x: -r0 - 1.8, y: 0.6, z: 0, tone: 'q' },
    { text: String(b), x: r0 + 3.6, y: 1.7, z: -(b / 2) - 1.2, tone: 'q' },
  ];
  if (R) labels.push({ text: `= ${p.ans ?? a + b}`, x: 0, y: 2.2, z: -r1 - 1.6, tone: 'win', only: 'r', at: 0.9 });
  return { pieces, fixed: [{ tok: 'tree', x: 0, z: 0, s: 0.75 }], labels, win: { x: 0, y: 2.5, z: 0 }, pitch: 1.05 };
}

type K = Extract<Params, { k: 'take' }>;
/** n things in rows; the last d of them go away (ghosted, flown off, sent to a stall or a jar, turned face down) at the reveal */
export function take(p: HistPlan, P: K): Layout {
  const R = p.R;
  const c = val(p, P.c);
  const d = val(p, P.d);
  const useTrays = !!P.trays || c > 20;
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const pieces: Piece[] = [];
  let slots: Slot[];
  let w: number;
  if (useTrays) {
    const t = trays(c, 0, 0, 'crate');
    slots = t.slots;
    w = t.w;
    t.holders.forEach((h) => fixed.push({ tok: 'crate', x: h.x, z: h.z }));
  } else {
    slots = rows(c, c > 10 ? Math.ceil(c / 2) : c, 0, 0, SP, SP * 1.05);
    w = (c > 10 ? Math.ceil(c / 2) : c) * SP;
  }
  const away = new Set(Array.from({ length: d }, (_, k) => c - 1 - k));
  const dest = (k: number): Slot => {
    const col = k % 5;
    const row = Math.floor(k / 5);
    return { x: w / 2 + 3.8 + (col - 2) * 0.85, z: 0.4 + row * 0.95, s: 0.8, y: 0.15 };
  };
  let kk = 0;
  slots.forEach((s, i) => {
    const gone = away.has(i);
    const pc: Piece = { ...pieceOf(P.tok, s), at: i / c };
    if (gone && R) {
      const g = P.gone;
      if (g === 'ghost') pc.ghost = true;
      if (g === 'fly') Object.assign(pc, { X: s.x + 3 + (kk % 3), Z: s.z - 4.5, Y: 3.4 + (kk % 4) * 0.4, S: 0.6, hop: 0.2, ghost: false, at: kk / d });
      if (g === 'to') {
        const t = dest(kk);
        Object.assign(pc, { X: t.x, Z: t.z, Y: 0.15, S: 0.85, hop: 0.9, at: kk / d });
      }
      if (g === 'ghost') pc.at = kk / d;
      if (g === 'flip') pc.tok = P.tok;
      kk++;
    }
    pieces.push(pc);
  });
  if (P.gone === 'flip' && R) {
    // each removed card shows its blue back: the front shrinks away while the back grows
    pieces.forEach((pc) => {
      if (away.has(pieces.indexOf(pc))) {
        pc.only = 'q';
        pieces.push({ ...pc, tok: 'cardb', only: 'r', S: pc.s ?? 1, at: pc.at, hop: 0.6 });
      }
    });
  }
  if (P.to) fixed.push({ tok: P.to, x: w / 2 + 4, z: -0.4, s: P.to === 'jar' ? 1.5 : 1, y: 0 });
  if (P.dec === 'baobab') fixed.push({ tok: 'baobab', x: -w / 2 - 3, z: -3.5, s: 1 });
  if (P.dec === 'tree') fixed.push({ tok: 'tree', x: -w / 2 - 3, z: -3, s: 0.9 });
  labels.push({ text: String(c), x: -w / 2 - 1.2, y: 0.6, z: 0, tone: 'q' });
  if (P.per) labels.push({ text: `${val(p, P.per)} ${P.unit ?? ''}`.trim(), x: -w / 2 - 1.2, y: 0.6, z: 1.4, tone: 'q', only: 'q' });
  if (R) {
    labels.push({ text: `− ${d}`, x: w / 2 + 3.8, y: 1.9, z: -1.2, tone: 'out', only: 'r', at: 0.3 });
    labels.push({ text: `= ${p.ans ?? c - d}${P.unit ? ' ' + P.unit : ''}`, x: 0, y: 2.2, z: -2.4, tone: 'win', only: 'r', at: 0.9 });
  }
  void holderFixed;
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: -1 }, pitch: 0.85 };
}
