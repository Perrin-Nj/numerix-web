// Families of the histoires scenes, part 5 (grades 5 and 6): area, fractions, fractions of a quantity, base-ten groups and combinations.
import { val, type HistPlan, type Params } from './plan';
import { fmt } from './families4';
import type { Fixed, Label, Layout, Piece } from './stage';

const sym = (v: number) => String(v);
type Rc = { x: number; z: number; w: number; h: number; col: string; hole?: { x: number; z: number; w: number; h: number } };

/** rectangles of unit tiles (metres): a field, an L-shaped yard, a wall with a door. Tiles fill in row by row at the reveal. */
export function area(p: HistPlan, P: Extract<Params, { k: 'area' }>): Layout {
  const R = p.R;
  const s = P.s.map((k) => val(p, k));
  let rc: Rc[] = [];
  let unkLen = false;
  if (P.shape === 'rect') rc = [{ x: 0, z: 0, w: s[0]!, h: s[1]!, col: '6bbf4a' }];
  else if (P.shape === 'sq') rc = [{ x: 0, z: 0, w: s[0]!, h: s[0]!, col: '6bbf4a' }];
  else if (P.shape === 'unk') {
    const w = s[1]!;
    const len = p.ans ?? Math.round(w * 1.6);
    unkLen = true;
    rc = [{ x: 0, z: 0, w: len, h: w, col: '6bbf4a' }];
  } else if (P.shape === 'ell') rc = [{ x: 0, z: 0, w: s[0]!, h: s[1]!, col: '6bbf4a' }, { x: s[0]!, z: s[1]! - s[3]!, w: s[2]!, h: s[3]!, col: 'f28a1e' }];
  else if (P.shape === 'corner') rc = [{ x: 0, z: 0, w: s[0]!, h: s[1]!, col: '6bbf4a', hole: { x: s[0]! - s[2]!, z: s[1]! - s[3]!, w: s[2]!, h: s[3]! } }];
  else rc = [{ x: 0, z: 0, w: s[0]!, h: s[1]!, col: 'e6c88f', hole: { x: (s[0]! - s[2]!) / 2, z: s[1]! - s[3]!, w: s[2]!, h: s[3]! } }];
  const W = Math.max(...rc.map((r) => r.x + r.w));
  const D = Math.max(...rc.map((r) => r.z + r.h));
  const t = Math.min(10 / W, 6.5 / D, 1.0);
  const ox = -(W * t) / 2;
  const oz = -(D * t) / 2;
  const fixed: Fixed[] = [];
  const pieces: Piece[] = [];
  const labels: Label[] = [];
  let tiles = 0;
  const total = rc.reduce((a, r) => a + r.w * r.h - (r.hole ? r.hole.w * r.hole.h : 0), 0);
  rc.forEach((r, ri) => {
    fixed.push({ tok: `plane:${(r.w * t).toFixed(2)}:${(r.h * t).toFixed(2)}:${r.col === '6bbf4a' ? 'cfe3a0' : r.col === 'f28a1e' ? 'f6d9a8' : 'efe3c8'}`, x: ox + (r.x + r.w / 2) * t, y: 0, z: oz + (r.z + r.h / 2) * t });
    if (r.hole) fixed.push({ tok: `plane:${(r.hole.w * t).toFixed(2)}:${(r.hole.h * t).toFixed(2)}:7a4a2e`, x: ox + (r.hole.x + r.hole.w / 2) * t, y: 0.05, z: oz + (r.hole.z + r.hole.h / 2) * t });
    if (R)
      for (let j = 0; j < r.h; j++)
        for (let i = 0; i < r.w; i++) {
          if (r.hole && i >= r.hole.x && i < r.hole.x + r.hole.w && j >= r.hole.z && j < r.hole.z + r.hole.h) continue;
          pieces.push({ tok: `plane:${(t * 0.9).toFixed(2)}:${(t * 0.9).toFixed(2)}:${r.col}`, x: ox + (r.x + i + 0.5) * t, z: oz + (r.z + j + 0.5) * t, y: 0.05, only: 'r', at: (tiles++ / Math.max(total, 1)) * 0.8, hop: 0.3 });
        }
    void ri;
  });
  // side labels
  const lw = P.shape === 'unk' ? `${W} m` : `${P.shape === 'sq' ? s[0] : s[0]} m`;
  if (P.shape === 'unk') {
    labels.push({ text: `${s[0]} m²`, x: 0, y: 0.5, z: 0, tone: 'q', only: 'q' });
    labels.push({ text: `${s[1]} m`, x: ox - 1.3, y: 0.5, z: 0, tone: 'q', only: 'both' });
    labels.push({ text: R ? `${W} m` : '?', x: 0, y: 0.5, z: -(D * t) / 2 - 1.2, tone: R ? 'win' : 'q', only: R ? 'r' : 'q', at: 0.85 });
    if (!R) labels.push({ text: '?', x: 0, y: 0.5, z: -(D * t) / 2 - 1.2, tone: 'q', only: 'q' });
  } else if (P.shape === 'ell') {
    labels.push({ text: `${s[0]} × ${s[1]} m`, x: ox + (s[0]! * t) / 2, y: 0.5, z: oz - 1.1, tone: 'q', only: 'both' });
    labels.push({ text: `${s[2]} × ${s[3]} m`, x: ox + (s[0]! + s[2]! / 2) * t + 1.3, y: 0.5, z: oz + (s[1]! - s[3]! / 2) * t, tone: 'q', only: 'both' });
    if (R) labels.push({ text: `${s[0]! * s[1]!} + ${s[2]! * s[3]!}`, x: 0, y: 0.5, z: (D * t) / 2 + 1.2, tone: 'n', only: 'r', at: 0.6 });
  } else if (P.shape === 'minus' || P.shape === 'corner') {
    labels.push({ text: `${s[0]} × ${s[1]} m`, x: 0, y: 0.5, z: oz - 1.1, tone: 'q', only: 'both' });
    labels.push({ text: `${s[2]} × ${s[3]} m`, x: ox + (W * t) / 2 + 3.2, y: 0.5, z: oz + (s[1]! - s[3]! / 2) * t, tone: 'out', only: 'both' });
    if (R) labels.push({ text: `${s[0]! * s[1]!} − ${s[2]! * s[3]!}`, x: 0, y: 0.5, z: (D * t) / 2 + 1.2, tone: 'n', only: 'r', at: 0.6 });
  } else {
    labels.push({ text: lw, x: 0, y: 0.5, z: oz - 1.1, tone: 'q', only: 'both' });
    labels.push({ text: `${P.shape === 'sq' ? s[0] : s[1]} m`, x: ox - 1.3, y: 0.5, z: 0, tone: 'q', only: 'both' });
    if (R) labels.push({ text: `${s[0]} × ${P.shape === 'sq' ? s[0] : s[1]}`, x: 0, y: 0.5, z: (D * t) / 2 + 1.2, tone: 'n', only: 'r', at: 0.6 });
  }
  if (R) labels.push({ text: unkLen ? `= ${p.ans} m` : `= ${p.ans ?? total} m²`, x: (W * t) / 2 + 2.2, y: 1.2, z: 0, tone: 'win', only: 'r', at: 0.9 });
  return { pieces, fixed, labels, pitch: 1.1, win: { x: 0, y: 2, z: 0 } };
}

/** a whole cut in equal parts, some of them shaded: a ring (gourd, bread), a strip (field, drum skin) or a row of things */
export function frac(p: HistPlan, P: Extract<Params, { k: 'frac' }>): Layout {
  const R = p.R;
  const den = val(p, P.den);
  const num = P.num === 'ans' ? (R ? (p.ans ?? 0) : 0) : val(p, P.num);
  const fixed: Fixed[] = [];
  const pieces: Piece[] = [];
  const labels: Label[] = [];
  const on = (i: number) => i < num;
  const marks = !!P.marks;
  if (P.shape === 'ring') {
    for (let i = 0; i < den; i++) fixed.push({ tok: `wedge:${den}:${i}:${on(i) ? 'f28a1e' : 'f6e3b4'}`, x: 0, z: 0, s: 1.6, y: on(i) ? 0.05 : 0 });
    if (R) {
      fixed.push({ tok: 'plane:0.1:0.4:2b2118', x: 0, y: 0.34, z: 0, s: 1, only: 'r' });
      fixed.push({ tok: 'plane:0.1:4:2b2118', x: 0, y: 0.5, z: 0, s: 1, only: 'r', at: 0.4 });
      labels.push({ text: '½', x: 0, y: 0.7, z: -3.2, tone: 'n', only: 'r', at: 0.5 });
    }
  } else if (P.shape === 'strip') {
    const w = 10 / den;
    for (let i = 0; i < den; i++) fixed.push({ tok: `plane:${(w - 0.08).toFixed(2)}:1.6:${on(i) ? 'f28a1e' : 'f6e3b4'}`, x: -5 + w * (i + 0.5), y: on(i) ? 0.05 : 0, z: 0 });
    if (R) {
      fixed.push({ tok: 'plane:0.1:2.4:2b2118', x: 0, y: 0.4, z: 0, only: 'r', at: 0.4 });
      labels.push({ text: '½', x: 0, y: 0.7, z: -2.2, tone: 'n', only: 'r', at: 0.5 });
    }
  } else {
    const sp = Math.min(1.15, 9.5 / den);
    for (let i = 0; i < den; i++) pieces.push({ tok: P.tok ?? 'bead', x: (i - (den - 1) / 2) * sp, z: on(i) ? 1.4 : 0, s: 1.0, at: i / den, hop: 0.5 });
    if (R) labels.push({ text: '½', x: 0, y: 0.7, z: -1.3, tone: 'n', only: 'r', at: 0.5 });
  }
  if (marks && R) labels.push({ text: '¼', x: P.shape === 'ring' ? 1.7 : 0, y: 0.7, z: P.shape === 'ring' ? 0 : 2.2, tone: 'n', only: 'r', at: 0.5 });
  labels.push({ text: `${den}`, x: P.shape === 'strip' ? -6.2 : P.shape === 'ring' ? -3.6 : -5.6, y: 0.5, z: 0, tone: 'q', only: 'q' });
  if (R) labels.push({ text: `${num}/${den}`, x: 0, y: 1.2, z: P.shape === 'strip' ? 2.4 : P.shape === 'ring' ? 3.4 : 2.8, tone: 'win', only: 'r', at: 0.85 });
  return { pieces, fixed, labels, pitch: P.shape === 'ring' ? 1.05 : 0.9, win: { x: 0, y: 2, z: 0 } };
}

/** den blocks with total/den things in each; the fractions named by the question are coloured blocks */
export function fracof(p: HistPlan, P: Extract<Params, { k: 'fracof' }>): Layout {
  const R = p.R;
  const den = val(p, P.den);
  const given = P.total ? val(p, P.total) : null;
  const fixed: Fixed[] = [];
  const pieces: Piece[] = [];
  const labels: Label[] = [];
  let acc = 0;
  const cls: { col: string; n: number; ask?: boolean }[] = [];
  P.segs.forEach((sg) => {
    const n = sg.num === '' ? den - acc : val(p, sg.num) * (sg.of ?? 1);
    cls.push({ col: sg.col, n, ask: sg.num === '' || undefined });
    acc += n;
  });
  // a total unknown (2/5 of the group is 18): the shaded blocks hold what is given
  const shaded = cls[0]!.n;
  const totalKnown = given ?? (R && p.ans !== null ? p.ans : null);
  const m = given !== null ? given / den : P.part ? val(p, P.part) / Math.max(shaded, 1) : p.ans !== null && R ? p.ans / den : null;
  const per = m ?? 0;
  const perRow = den <= 6 ? den : Math.ceil(den / 2);
  const bw = Math.min(per || 4, 6) * 0.62 + 0.5;
  const bd = Math.ceil((per || 4) / 6) * 0.62 + 0.5;
  const pitchX = Math.max(bw, 2.4) + 0.5;
  for (let b = 0; b < den; b++) {
    let c = 'efe3c8';
    let k = b;
    for (const q of cls) {
      if (k < q.n) {
        c = q.col;
        break;
      }
      k -= q.n;
    }
    const bx = ((b % perRow) - (perRow - 1) / 2) * pitchX;
    const bz = (Math.floor(b / perRow) - (Math.ceil(den / perRow) - 1) / 2) * (bd + 0.7);
    fixed.push({ tok: `plane:${bw.toFixed(2)}:${bd.toFixed(2)}:${c}`, x: bx, z: bz, y: 0 });
    const unknownHere = given === null && !R && b >= shaded;
    if (per > 0 && !unknownHere) {
      const fill = given === null && !R ? shaded : den;
      if (b < fill)
        for (let i = 0; i < per; i++) pieces.push({ tok: P.tok, x: bx + ((i % 6) - (Math.min(per, 6) - 1) / 2) * 0.62, z: bz + (Math.floor(i / 6) - (Math.ceil(per / 6) - 1) / 2) * 0.62, y: 0.06, s: 0.62, only: given === null && b >= shaded ? 'r' : undefined, at: b / den, hop: 0.4 });
    } else if (given === null && !R && b < shaded) void 0;
  }
  if (given === null && !R) {
    const g = 18; // not used: the given amount is bound by the route as `total` of the shaded blocks
    void g;
  }
  if (P.sub && R && per) {
    const n2 = Math.round((shaded * per) / val(p, P.sub.den));
    let k = 0;
    for (let b = 0; b < shaded && k < n2; b++) {
      const bx = ((b % perRow) - (perRow - 1) / 2) * pitchX;
      const bz = (Math.floor(b / perRow) - (Math.ceil(den / perRow) - 1) / 2) * (bd + 0.7);
      for (let i = 0; i < per && k < n2; i++, k++) pieces.push({ tok: P.sub.tok, x: bx + ((i % 6) - (Math.min(per, 6) - 1) / 2) * 0.62, z: bz + (Math.floor(i / 6) - (Math.ceil(per / 6) - 1) / 2) * 0.62, y: 0.1, s: 0.75, only: 'r', at: 0.5 + (k / n2) * 0.3, hop: 0.6 });
    }
  }
  cls.forEach((q, i) => labels.push({ text: `${q.n}/${den}`, x: -((perRow - 1) / 2) * pitchX - 2.3, y: 0.5 + i * 0.01, z: (i - (cls.length - 1) / 2) * 1.6, tone: 'q', only: 'q' }));
  if (R) {
    labels.push({ text: `= ${p.ans}${P.unit ? ' ' + P.unit : ''}`, x: 0, y: 1.6, z: -(Math.ceil(den / perRow) * (bd + 0.7)) / 2 - 1.3, tone: 'win', only: 'r', at: 0.9 });
    if (per) labels.push({ text: fmt(p, per), x: ((perRow - 1) / 2) * pitchX + 2.4, y: 0.5, z: 0, tone: 'n', only: 'r', at: 0.4 });
  }
  void totalKnown;
  return { pieces, fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}

// ----------------------------------------------------------------------------------------------- base ten
type Bt = Extract<Params, { k: 'bt' }>;
const parts = (v: number) => ({ h: Math.floor(v / 100), t: Math.floor((v % 100) / 10), u: v % 10 });
/** hundreds, tens and ones of v as counted pieces around (cx, cz): returns them and the depth used */
function base10(v: number, tok: string, cx: number, cz: number, k = 1, perRow = 5): { pcs: Piece[]; d: number; w: number } {
  const { h, t, u } = parts(v);
  const pcs: Piece[] = [];
  const hw = 2.1 * k;
  let z = cz;
  const hr = Math.ceil(h / perRow);
  for (let i = 0; i < h; i++) pcs.push({ tok: `hund:${tok}`, x: cx + ((i % perRow) - (Math.min(perRow, h) - 1) / 2) * (hw + 0.1), z: z + Math.floor(i / perRow) * (hw + 0.1), s: 0.55 * k });
  z += hr * (hw + 0.1);
  const tr = Math.ceil(t / 5);
  for (let i = 0; i < t; i++) pcs.push({ tok: `ten:${tok}`, x: cx + ((i % 5) - (Math.min(5, t) - 1) / 2) * 1.6 * k, z: z + Math.floor(i / 5) * 0.8 * k, s: 0.5 * k });
  z += tr * 0.8 * k;
  for (let i = 0; i < u; i++) pcs.push({ tok, x: cx + (i - (u - 1) / 2) * 0.55 * k, z: z + 0.2, s: 0.6 * k, y: 0.05 });
  z += u ? 0.7 * k : 0;
  return { pcs, d: z - cz, w: Math.max(Math.min(perRow, h) * (hw + 0.1), Math.min(5, t) * 1.6 * k, u * 0.55 * k) };
}

export function bt(p: HistPlan, P: Bt): Layout {
  const R = p.R;
  const n = val(p, P.n);
  const v = val(p, P.v);
  const ans = p.ans;
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  if (P.mode === 'mul') {
    // n groups of v: each group shows v in hundreds, tens and ones; at the reveal they regroup into the total
    const perRow = n <= 4 ? n : Math.ceil(n / 2);
    const gk = 1.0;
    const cellW = 3.6;
    const one = base10(v, P.tok, 0, 0, gk, 3);
    for (let g = 0; g < n; g++) {
      const gx = ((g % perRow) - (Math.min(perRow, n - Math.floor(g / perRow) * perRow) - 1) / 2) * cellW;
      const gz = (Math.floor(g / perRow) - (Math.ceil(n / perRow) - 1) / 2) * (one.d + 1.4) - (R ? 3.2 : 0);
      if (P.hold) fixed.push({ tok: P.hold, x: gx, z: gz - 0.8, s: P.hold === 'bus' ? 0.6 : 0.7, only: R ? 'q' : undefined, X: 0, Z: 0 });
      base10(v, P.tok, gx, gz, gk, 3).pcs.forEach((q) => pieces.push({ ...q, only: R ? 'q' : undefined, at: (g / n) * 0.25, X: 0, Z: 0 }));
    }
    labels.push({ text: `${n} × ${v}`, x: -((perRow - 1) / 2) * cellW - 2.4, y: 0.6, z: 0, tone: 'q', only: 'q' });
    if (R && ans !== null) {
      const tot = base10(ans, P.tok, 0, 1.2, 1, 5);
      tot.pcs.forEach((q, i) => pieces.push({ ...q, only: 'r', at: 0.3 + i * 0.02, hop: 0.7 }));
      if (P.sub) labels.push({ text: `${n * v} − ${val(p, P.sub)}`, x: 0, y: 1.2, z: -3.4, tone: 'n', only: 'r', at: 0.6 });
      labels.push({ text: `= ${ans}${P.unit ? ' ' + P.unit : ''}`, x: 0, y: 1.6, z: -1.6, tone: 'win', only: 'r', at: 0.9 });
    }
  } else if (P.mode === 'div') {
    // v shared into n equal bags
    const src = base10(v, P.tok, 0, 3.4, 1, 4);
    src.pcs.forEach((q) => pieces.push({ ...q, only: R ? 'q' : undefined }));
    const bw = 3.2;
    for (let b = 0; b < n; b++) {
      const bx = (b - (n - 1) / 2) * bw;
      fixed.push({ tok: P.hold, x: bx, z: -2.4, s: 1.6 });
      if (R && ans !== null) base10(ans, P.tok, bx, -0.3, 0.55, 2).pcs.forEach((q, i) => pieces.push({ ...q, only: 'r', at: 0.3 + b * 0.1 + i * 0.01, hop: 0.7 }));
      if (R && ans !== null) labels.push({ text: `${ans}`, x: bx, y: 2.3, z: -2.4, tone: 'win', only: 'r', at: 0.7 });
    }
    labels.push({ text: `${v}`, x: -3.6, y: 0.6, z: 3.6, tone: 'q', only: 'q' });
  } else {
    // boxes: v things packed n by n; the boxes appear beside the heap
    base10(v, P.tok, -3.2, 0, 0.8, 3).pcs.forEach((q) => pieces.push(q));
    labels.push({ text: `${v}`, x: -6.8, y: 0.6, z: 0, tone: 'q', only: 'both' });
    labels.push({ text: `${n} / ${P.hold === 'box' ? '□' : ''}`.replace(' / □', ''), x: -3.2, y: 0.5, z: -4.4, tone: 'q', only: 'q' });
    if (R && ans !== null) {
      base10(ans, 'box', 4.8, 0, 0.8, 3).pcs.forEach((q, i) => pieces.push({ ...q, only: 'r', at: 0.3 + i * 0.015, hop: 0.7 }));
      labels.push({ text: `= ${ans}`, x: 4.8, y: 1.6, z: -3.8, tone: 'win', only: 'r', at: 0.9 });
    }
  }
  return { pieces, fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}

// ----------------------------------------------------------------------------------------------- combinations
type Cb = Extract<Params, { k: 'comb' }>;
export function comb(p: HistPlan, P: Cb): Layout {
  const R = p.R;
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const A = P.a;
  const B = P.b ?? [];
  const C = P.c ?? [];
  const sp = 0.95;
  // the options, laid in a row (or rows) before the reveal
  const opts = (P.kind === 'grid' ? [A.map((a) => `tile/${a}`), B.map((b) => `${b}/white`)] : [A, B, C]).filter((x) => x.length);
  opts.forEach((row, ri) => row.forEach((tok, i) => pieces.push({ tok, x: (i - (row.length - 1) / 2) * sp * 1.4 - (P.kind === 'perm' || P.kind === 'pairs' ? 0 : 0), z: -2.6 + ri * 1.5 - (R ? 1.6 : 0), s: 0.9, Z: -5.6 + ri * 1.0, S: 0.6, at: 0, hop: 0.2 })));
  let combos: string[][] = [];
  if (P.kind === 'grid') A.forEach((a) => B.forEach((b) => combos.push([`${b}/${a}`])));
  if (P.kind === 'meal') A.forEach((a) => B.forEach((b) => C.forEach((c) => combos.push([a, b, c]))));
  if (P.kind === 'coins') for (let m = 0; m < 8; m++) combos.push([0, 1, 2].map((q) => ((m >> (2 - q)) & 1 ? 'coin/black' : 'coin/gold')));
  if (P.kind === 'perm') {
    const perms = (a: string[]): string[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    combos = perms(A);
  }
  if (P.kind === 'pairs') A.forEach((a, i) => A.forEach((b, j) => i !== j && combos.push([a, b.replace('/', '/')])));
  if (P.kind === 'dice') for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) combos.push([`die${i}/red`, `die${j}/blue`]);
  const cols = combos.length <= 8 ? 4 : combos.length <= 24 ? (P.kind === 'meal' ? 4 : 4) : 6;
  const per = Math.max(...combos.map((c) => c.filter(Boolean).length), 1);
  const cw = per * 0.5 + 0.7;
  const rowsN = Math.ceil(combos.length / cols);
  if (R)
    combos.forEach((c, i) => {
      const cx = ((i % cols) - (cols - 1) / 2) * cw;
      const cz = Math.floor(i / cols) * 0.75 - ((rowsN - 1) * 0.75) / 2 + 1.2;
      c.filter(Boolean).forEach((tok, k) => pieces.push({ tok, x: cx + (k - (c.filter(Boolean).length - 1) / 2) * 0.5, z: cz, s: P.kind === 'dice' ? 0.55 : 0.55, y: 0.02, only: 'r', at: 0.15 + (i / combos.length) * 0.7, hop: 0.5 }));
    });
  if (R) labels.push({ text: `= ${p.ans ?? combos.length}`, x: 0, y: 1.6, z: -4.6, tone: 'win', only: 'r', at: 0.95 });
  void sym;
  return { pieces, fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}
