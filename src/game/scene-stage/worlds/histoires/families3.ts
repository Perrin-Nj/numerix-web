// Families of the histoires scenes, part 3: patterns (seq), the way round a field (perim) and rounding to estimate (est).
import { nextOf } from '../../gl3d/plan';
import { val, type HistPlan, type Params } from './plan';
import { holderFixed, SP } from './layout';
import type { Fixed, Label, Layout, Piece } from './stage';

type Sq = Extract<Params, { k: 'seq' }>;
const sign = (d: number) => (d < 0 ? '−' : '+');

/** the terms of a pattern: the given ones, a hidden one in the middle (value unknown before the reveal), or the ones after them up to the asked rank */
function termsOf(p: HistPlan, P: Sq): { all: (number | null)[]; given: number; askAt: number } {
  const K = P.terms.map((k) => val(p, k));
  if (P.hidden !== undefined) {
    const all: (number | null)[] = [...K];
    all.splice(P.hidden, 0, p.ans);
    return { all, given: K.length, askAt: P.hidden };
  }
  const want = P.ask ?? K.length + 1;
  const all: (number | null)[] = [...K];
  const vals = [...K];
  while (all.length < want) {
    const nx = p.R ? (all.length === want - 1 && p.ans !== null ? p.ans : nextOf(vals)) : null;
    all.push(nx);
    if (nx !== null) vals.push(nx);
    else vals.push(NaN);
  }
  return { all, given: K.length, askAt: want - 1 };
}
const stepText = (v: number[]): string | null => {
  const d = v.slice(1).map((x, i) => x - v[i]!);
  if (d.length && d.every((x) => x === d[0])) return `${sign(d[0]!)}${Math.abs(d[0]!)}`;
  const r = v.slice(1).map((x, i) => x / v[i]!);
  if (r.length && r.every((x) => x === r[0]) && Number.isInteger(r[0]!)) return `× ${r[0]}`;
  return null;
};

export function seq(p: HistPlan, P: Sq): Layout {
  const R = p.R;
  const { all, given, askAt } = termsOf(p, P);
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const known = all.filter((v): v is number => v !== null);
  const step = P.step === 'none' ? null : stepText(known.length === all.length ? known : all.slice(0, given).filter((v): v is number => v !== null));
  const nb = all.length;
  const show = (i: number) => all[i] !== null || R; // a block with items
  const hiddenQ = (i: number) => !R && all[i] === null;
  const sub = (i: number) => (i >= given || P.hidden === i) && R; // revealed block
  const last = nb - 1;
  let W = 0;
  let front = 0;

  if (P.lay === 'line' || P.lay === 'pat' || P.lay === 'signs') {
    // a row of things in a pattern, the next one missing
    const len = P.lay === 'pat' ? (P.pat?.length ?? 2) * 2 + 1 : given;
    const toks = (i: number) => (P.lay === 'pat' ? P.pat![i % P.pat!.length]! : P.tok);
    const total = P.lay === 'pat' ? len + 1 : nb;
    const sp = P.lay === 'signs' ? 2.2 : P.lay === 'pat' ? 1.5 : 1.3;
    for (let i = 0; i < total; i++) {
      const x = (i - (total - 1) / 2) * sp;
      const isAsk = i === total - 1;
      if (isAsk && !R) {
        fixed.push({ tok: 'plane:0.9:0.9:fff3d6', x, z: 0, only: 'q' });
        labels.push({ text: '?', x, y: 1.2, z: 0, tone: 'q' });
        continue;
      }
      const big = P.lay === 'pat' ? 1.1 : 1.05;
      pieces.push({ tok: toks(i), x, z: 0, s: big, at: isAsk ? 0.2 : 0, only: isAsk ? 'r' : undefined, hop: isAsk ? 0.9 : 0.3 });
      if (P.lay === 'signs') labels.push({ text: String(all[i] ?? p.ans), x, y: 1.7, z: 0, tone: isAsk ? 'win' : 'n', only: isAsk ? 'r' : 'both', at: 0.4 });
      if (P.lay === 'signs' && i < total - 1 && R && step) labels.push({ text: step, x: x + sp / 2, y: 0.5, z: 0.9, tone: 'out', only: 'r', at: 0.2 + i * 0.08 });
    }
    W = total * sp;
  } else if (P.lay === 'tri' || P.lay === 'rows') {
    // rows that grow, centred: a triangle of kente squares, a staircase wall of bricks
    const sp = P.lay === 'tri' ? 0.98 : 1.02;
    const dz = P.lay === 'tri' ? 1.0 : 0.62;
    all.forEach((v, i) => {
      const z = (i - (nb - 1) / 2) * dz;
      if (v === null) {
        fixed.push({ tok: `plane:${Math.max(3, known[known.length - 1]! * 0.6)}:0.7:fff3d6`, x: 0, z, only: 'q' });
        labels.push({ text: '?', x: 0, y: 1.0, z, tone: 'q' });
        return;
      }
      for (let k = 0; k < v; k++) pieces.push({ tok: P.lay === 'tri' ? `kente/${['yellow', 'red', 'green', 'blue', 'orange'][(k + i) % 5]}` : 'brick', x: (k - (v - 1) / 2) * sp, z, s: P.lay === 'tri' ? 1.0 : 0.95, only: sub(i) ? 'r' : undefined, at: 0.15 + (i - given) * 0.18 + k * 0.01, hop: 0.5 });
      labels.push({ text: String(v), x: -(v / 2) * sp - 1.0, y: 0.5, z, tone: sub(i) && i === last ? 'win' : 'n', only: sub(i) ? 'r' : 'both', at: 0.3 + (i - given) * 0.15 });
    });
    W = (Math.max(...known) + 2) * sp;
    front = nb * dz;
  } else if (P.lay === 'sq') {
    // squares of side 2, 3, 4...: the asked pattern is the next square(s)
    const sides = all.map((v, i) => (v === null ? (known.length ? Math.round(Math.sqrt(known[known.length - 1]!)) + (i - known.length + 1) : 0) : Math.round(Math.sqrt(v))));
    const sp = 0.82;
    const gap = 1.2;
    let x0 = -(sides.reduce((a, s) => a + s * sp + gap, 0) - gap) / 2;
    all.forEach((v, i) => {
      const s = sides[i]!;
      const cx = x0 + (s * sp) / 2;
      x0 += s * sp + gap;
      if (v === null) {
        fixed.push({ tok: `plane:${s * sp}:${s * sp}:fff3d6`, x: cx, z: 0, only: 'q' });
        labels.push({ text: '?', x: cx, y: 1.0, z: 0, tone: 'q' });
        return;
      }
      for (let r = 0; r < s; r++) for (let q = 0; q < s; q++) pieces.push({ tok: `zellige/${['blue', 'teal', 'orange', 'green', 'purple', 'red'][i % 6]}`, x: cx + (q - (s - 1) / 2) * sp, z: (r - (s - 1) / 2) * sp + (6 - s) * sp * 0.5 * 0, s: 0.95, only: sub(i) ? 'r' : undefined, at: 0.2 + (i - given) * 0.3 + (r * s + q) * 0.004, hop: 0.4 });
      labels.push({ text: String(v), x: cx, y: 0.5, z: (s * sp) / 2 + 1.0, tone: sub(i) && i === last ? 'win' : 'n', only: sub(i) ? 'r' : 'both', at: 0.5 + (i - given) * 0.2 });
    });
    W = (sides.reduce((a, s) => a + s * sp + gap, 0) - gap) * 1;
    front = 4;
  } else {
    // growing blocks side by side: piles, trays of ten, footprints. Blocks sit on one front line and grow backwards.
    const agg = P.unit === 'ten';
    const maxv = Math.max(...known, p.ans ?? 0);
    const bw = agg ? 3 : Math.min(5, Math.max(2, Math.ceil(maxv / 5)));
    const sp = agg ? 0.6 : 0.95;
    const gap = agg ? 1.0 : 1.1;
    const bwid = agg ? 3.1 : bw * sp;
    const x0 = -(nb * bwid + (nb - 1) * gap) / 2 + bwid / 2;
    all.forEach((v, i) => {
      const cx = x0 + i * (bwid + gap);
      let depth = 0;
      if (v === null) {
        // a covered or empty place: a cloth (hidden) or an empty tray (next)
        const hid = P.hidden === i;
        fixed.push(hid ? { tok: 'mat/orange', x: cx, z: -1.2, s: bwid / 3 + 0.1, only: 'q' } : { tok: 'plane:' + bwid + ':1.6:fff3d6', x: cx, z: -0.8, only: 'q' });
        labels.push({ text: '?', x: cx, y: 1.3, z: -0.8, tone: 'q' });
        depth = 1.6;
      } else {
        if (agg) {
          const tens = Math.floor(v / 10);
          const rem = v % 10;
          for (let t = 0; t < tens; t++) pieces.push({ tok: `ten:${P.tok}`, x: cx, z: -t * 1.45, s: 1, only: sub(i) ? 'r' : undefined, at: 0.2 + t * 0.05 + (i - given) * 0.1, hop: 0.6 });
          for (let k = 0; k < rem; k++) pieces.push({ tok: P.tok, x: cx + ((k % 5) - 2) * sp, z: -tens * 1.45 - Math.floor(k / 5) * 0.62, s: 0.65, y: 0.1, only: sub(i) ? 'r' : undefined, at: 0.3 + k * 0.01, hop: 0.4 });
          depth = tens * 1.45 + (rem ? Math.ceil(rem / 5) * 0.62 : 0);
        } else {
          for (let k = 0; k < v; k++) pieces.push({ tok: P.tok, x: cx + ((k % bw) - (bw - 1) / 2) * sp, z: -Math.floor(k / bw) * sp, s: 0.85, only: sub(i) ? 'r' : undefined, at: 0.2 + (i - given) * 0.12 + k * 0.01, hop: 0.45, y: P.hold === 'tray' ? 0.1 : 0 });
          depth = Math.ceil(v / bw) * sp;
        }
        if (P.hold === 'tray' && !agg) fixed.push({ tok: 'tray', x: cx, z: -(Math.ceil(v / bw) - 1) * sp * 0.5, s: Math.max(bwid / 2.9, 0.9), only: sub(i) ? 'r' : undefined, at: 0.2 });
        labels.push({ text: String(v), x: cx, y: 0.5, z: 1.1, tone: sub(i) && i === last ? 'win' : 'n', only: sub(i) ? 'r' : 'both', at: 0.35 + (i - given) * 0.1 });
      }
      void depth;
    });
    W = nb * (bwid + gap);
    front = 1.1;
    if (R && step) for (let i = 0; i < nb - 1; i++) labels.push({ text: step, x: x0 + i * (bwid + gap) + (bwid + gap) / 2, y: 0.9, z: 2.3, tone: 'out', only: 'r', at: 0.3 + i * 0.08 });
  }
  void W; void front; void show; void hiddenQ; void SP; void holderFixed;
  if (R && p.ans !== null && P.lay !== 'signs' && P.lay !== 'tri' && P.lay !== 'rows' && P.lay !== 'sq' && P.lay !== 'cols' && P.lay !== 'trays' && P.lay !== 'foot' && P.lay !== 'baskets') labels.push({ text: `= ${p.ans ?? ''}`, x: 0, y: 2.0, z: -1.5, tone: 'win', only: 'r', at: 0.9 });
  void askAt;
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: -1 }, pitch: P.lay === 'line' || P.lay === 'pat' || P.lay === 'signs' ? 0.7 : 0.95 };
}

// ---------------------------------------------------------------------------------------------------------------- perimeter
type Pm = Extract<Params, { k: 'perim' }>;
type Pt = [number, number];

/** the outline of the field in metres (x right, z towards the camera) and the label of every side */
function outline(p: HistPlan, P: Pm): { path: Pt[]; sides: { label: string; at: Pt; out: Pt }[]; cut?: { poly: Pt[]; label: string } } {
  const s = P.s.map((k) => val(p, k));
  if (P.shape === 'sq') return { path: [[0, 0], [s[0]!, 0], [s[0]!, s[0]!], [0, s[0]!]], sides: [{ label: `${s[0]} m`, at: [s[0]! / 2, 0], out: [0, -1] }, { label: '', at: [0, 0], out: [0, 0] }] };
  if (P.shape === 'tri') {
    const [a, b, c] = s as [number, number, number];
    const x = (a * a + c * c - b * b) / (2 * a);
    const z = Math.sqrt(Math.max(c * c - x * x, 0.01));
    const path: Pt[] = [[0, 0], [a, 0], [x, -z]];
    return { path, sides: [{ label: `${a} m`, at: [a / 2, 0], out: [0, 1] }, { label: `${b} m`, at: [(a + x) / 2, -z / 2], out: [1, 0] }, { label: `${c} m`, at: [x / 2, -z / 2], out: [-1, 0] }] };
  }
  if (P.shape === 'ell') {
    const [w, h, cw, ch] = s as [number, number, number, number];
    const path: Pt[] = [[0, 0], [w - cw, 0], [w - cw, ch], [w, ch], [w, h], [0, h]];
    return { path, sides: [{ label: `${w} m`, at: [w / 2, h], out: [0, 1] }, { label: `${h} m`, at: [0, h / 2], out: [-1, 0] }], cut: { poly: [[w - cw, 0], [w, 0], [w, ch], [w - cw, ch]], label: `${cw} × ${ch}` } };
  }
  const w = s[0]!;
  const h = P.shape === 'unk' ? (p.ans ?? w * 0.6) : s[1]!;
  const hl = P.shape === 'unk' || (P.s[1]!.startsWith('#') && !p.R) ? '?' : `${h} m`;
  return { path: [[0, 0], [w, 0], [w, h], [0, h]], sides: [{ label: `${w} m`, at: [w / 2, h], out: [0, 1] }, { label: hl, at: [0, h / 2], out: [-1, 0] }] };
}

export function perim(p: HistPlan, P: Pm): Layout {
  const R = p.R;
  const { path, sides, cut } = outline(p, P);
  const xs = path.map((q) => q[0]);
  const zs = path.map((q) => q[1]);
  const W = Math.max(...xs) - Math.min(...xs);
  const D = Math.max(...zs) - Math.min(...zs);
  const k = Math.min(9 / Math.max(W, D * 1.4), 1.7);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cz = (Math.max(...zs) + Math.min(...zs)) / 2;
  const P3 = (q: Pt): Pt => [(q[0] - cx) * k, (q[1] - cz) * k];
  const pts = path.map(P3);
  const fixed: Fixed[] = [];
  const pieces: Piece[] = [];
  const labels: Label[] = [];
  const hex = (n: number) => n.toString(16).padStart(6, '0');
  fixed.push({ tok: `poly:${pts.map((q) => q.map((v) => v.toFixed(2)).join(',')).join(';')}:${hex(P.dec === 'goat' ? 0xb9c77a : 0xd8bd7c)}`, x: 0, z: 0, y: 0.0 });
  if (cut) fixed.push({ tok: `poly:${cut.poly.map((q) => P3(q).map((v) => v.toFixed(2)).join(',')).join(';')}:${hex(0xcfc9c0)}`, x: 0, z: 0, y: 0.05 });
  // rails and posts along every edge
  const n = pts.length;
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % n]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    fixed.push({ tok: `rail:${len.toFixed(2)}:8a5a2b`, x: (a[0] + b[0]) / 2, y: 0, z: (a[1] + b[1]) / 2, ry: ang });
    fixed.push({ tok: `rail:${len.toFixed(2)}:b8873a`, x: (a[0] + b[0]) / 2, y: 0.28, z: (a[1] + b[1]) / 2, ry: ang });
    fixed.push({ tok: 'fpost', x: a[0], z: a[1], s: 1.1 });
  });
  const inside = (f: number, g: number): [number, number] => [(f - 0.5) * W * k * 0.5, (g - 0.5) * D * k * 0.5];
  const deco: Record<string, string[]> = { veg: ['veg', 'veg', 'veg', 'veg', 'veg', 'veg'], goat: ['goat', 'goat', 'goat'], yam: ['yam', 'yam', 'yam', 'yam', 'yam'], stall: ['stall'], fountain: ['fountain'], flag: [] };
  (deco[P.dec ?? ''] ?? []).forEach((t, i, a) => {
    const [dx, dz] = P.dec === 'stall' || P.dec === 'fountain' ? [0, 0] : inside((i % 3) / 2 + 0.2, Math.floor(i / 3) / 1.4 + 0.5);
    fixed.push({ tok: t, x: dx + (a.length === 1 ? 0 : 0), z: dz, s: t === 'stall' ? 0.5 : t === 'fountain' ? 0.8 : 1.2 });
  });
  fixed.push({ tok: 'child/orange', x: pts[0]![0] - 0.9, z: pts[0]![1] + 0.9, s: 1.3 });
  // side labels, outside the fence
  sides.forEach((s) => {
    if (!s.label) return;
    const q = P3(s.at);
    labels.push({ text: s.label, x: q[0] + s.out[0] * 1.5, y: 0.7, z: q[1] + s.out[1] * 1.3, tone: s.label === '?' ? 'q' : 'n', only: 'q' });
    if (R) labels.push({ text: s.label === '?' ? `${p.ans ?? ''} m` : s.label, x: q[0] + s.out[0] * 1.5, y: 0.7, z: q[1] + s.out[1] * 1.3, tone: s.label === '?' ? 'win' : 'n', only: 'r', at: 0.2 });
  });
  if (P.shape === 'sq') {
    // all four sides are the same length: one label on each of two sides
    const q = P3([path[1]![0], path[1]![1] / 2]);
    labels.push({ text: `${sides[0]!.label}`, x: q[0] + 1.6, y: 0.7, z: q[1], tone: 'n', only: 'both' });
  }
  if (cut) {
    const m = P3([(cut.poly[0]![0] + cut.poly[1]![0]) / 2, (cut.poly[0]![1] + cut.poly[2]![1]) / 2]);
    labels.push({ text: cut.label, x: m[0], y: 0.8, z: m[1], tone: 'q', only: 'both' });
  }
  // the metres: one peg per metre along the way round, laid in order at the reveal (the fence length when it is given)
  if (R) {
    const total = P.shape === 'unk' ? val(p, P.s[2]!) : null;
    let acc = 0;
    const raw = path;
    const L = raw.reduce((t, a, i) => t + Math.hypot(raw[(i + 1) % raw.length]![0] - a[0], raw[(i + 1) % raw.length]![1] - a[1]), 0);
    const count = Math.round(total ?? L);
    raw.forEach((a, i) => {
      const b = raw[(i + 1) % raw.length]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.round(len));
      for (let j = 0; j < steps && pieces.length < count; j++) {
        const f = j / steps;
        const q = P3([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        pieces.push({ tok: 'peg', x: q[0], z: q[1], y: 0.06, s: 0.9, only: 'r', at: acc++ / Math.max(count, 1), hop: 0.5 });
      }
    });
    labels.push({ text: P.shape === 'unk' ? `${val(p, P.s[2]!)} m` : `= ${p.ans ?? count} m`, x: 0, y: 1.6, z: 0, tone: 'win', only: 'r', at: 0.95 });
  } else if (P.shape === 'unk') labels.push({ text: `${val(p, P.s[2]!)} m`, x: 0, y: 1.4, z: 0, tone: 'q', only: 'q' });
  void SP;
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: 0 }, pitch: 1.15 };
}

// ---------------------------------------------------------------------------------------------------------------- estimate
type Es = Extract<Params, { k: 'est' }>;
/** a number as hundreds, tens and ones */
const parts = (v: number, big: boolean) => (big ? { h: Math.floor(v / 100), t: Math.floor((v % 100) / 10), u: v % 10 } : { h: 0, t: Math.floor(v / 10), u: v % 10 });

/** two numbers (or one number and what is taken from it) drawn as trays of ten and loose ones; the reveal rounds each to the nearest ten (or hundred) and adds or subtracts them */
export function est(p: HistPlan, P: Es): Layout {
  const R = p.R;
  const a = val(p, P.a);
  const b = val(p, P.b);
  const big = !!P.big;
  const unit = big ? 100 : 10;
  const rnd = (v: number) => Math.round(v / unit) * unit;
  const pieces: Piece[] = [];
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const tray = big ? 'hund' : 'ten';
  const bw = big ? 3.9 : 3.1;
  const dz = big ? 3.9 : 1.5;
  /** lays out the pieces of v with its origin at x (column of trays growing backwards), returns the extent */
  const group = (v: number, cx: number, tag: string, cols: number, roundTo: number) => {
    const { h, t, u } = parts(v, big);
    const bigN = big ? h : t;
    const mid = big ? t : 0;
    const items: { tok: string; x: number; z: number; s: number; y?: number; kind: 'big' | 'mid' | 'one' }[] = [];
    for (let i = 0; i < bigN; i++) items.push({ tok: `${tray}:${P.tok}`, x: cx + (i % cols) * bw - ((cols - 1) * bw) / 2, z: -Math.floor(i / cols) * dz, s: big ? 1 : 1, kind: 'big' });
    const rowsBig = Math.ceil(bigN / cols);
    for (let i = 0; i < mid; i++) items.push({ tok: `ten:${P.tok}`, x: cx + ((i % 3) - 1) * 1.7 - ((cols - 1) * bw) / 2 * 0 + 0, z: -rowsBig * dz - Math.floor(i / 3) * 0.78, s: 0.55, kind: 'mid' });
    const midRows = Math.ceil(mid / 3);
    for (let i = 0; i < u; i++) items.push({ tok: P.tok, x: cx + ((i % 5) - 2) * 0.62, z: -rowsBig * dz - midRows * 0.78 - 0.5 - Math.floor(i / 5) * 0.62, s: 0.6, y: 0.05, kind: 'one' });
    const goUp = rnd(v) > v;
    let k = 0;
    items.forEach((it) => {
      const small = it.kind !== 'big';
      const pc: Piece = { tok: it.tok, x: it.x, z: it.z, s: it.s, y: it.y ?? 0, at: k++ / 20 };
      if (R && small) {
        // the ones and tens that do not make a whole tray (hundred) fade away; when the number rounds up they are gathered into one more
        Object.assign(pc, { ghost: true, hop: 0.2 });
        if (goUp) Object.assign(pc, { X: cx + bw * 0.0, Z: it.z - 1.0, S: 0.2, ghost: false, only: 'q' });
      }
      pieces.push(pc);
    });
    if (R && roundTo > v) pieces.push({ tok: `${tray}:${P.tok}`, x: cx, z: -rowsBig * dz - (big ? 0 : 0.0), s: 1, only: 'r', at: 0.55, hop: 1 });
    void tag;
    return { rows: rowsBig + (small(mid, u) ? 1 : 0) };
  };
  const small = (m: number, u: number) => m > 0 || u > 0;
  const cols = big ? 1 : 1;
  const ra = rnd(a);
  const rb = rnd(b);
  if (P.op === 'add') {
    const xa = big ? -4.2 : -3.2;
    const xb = big ? 4.2 : 3.2;
    group(a, xa, 'a', cols, ra);
    group(b, xb, 'b', cols, rb);
    labels.push({ text: String(a), x: xa, y: 0.5, z: 1.3, tone: 'q' });
    labels.push({ text: String(b), x: xb, y: 0.5, z: 1.3, tone: 'q' });
    if (R) {
      labels.push({ text: `${a} → ${ra}`, x: xa, y: 1.4, z: 2.3, tone: 'n', only: 'r', at: 0.3 });
      labels.push({ text: `${b} → ${rb}`, x: xb, y: 1.4, z: 2.3, tone: 'n', only: 'r', at: 0.4 });
      labels.push({ text: `≈ ${p.ans ?? ra + rb}`, x: 0, y: 2.0, z: -0.5, tone: 'win', only: 'r', at: 0.9 });
    }
  } else {
    // one group, the last b (rounded) of it taken away
    group(a, 0, 'a', cols, ra);
    labels.push({ text: String(a), x: -2.2, y: 0.5, z: 1.3, tone: 'q' });
    labels.push({ text: `− ${b}`, x: 2.6, y: 0.5, z: 1.3, tone: 'q' });
    if (R) {
      const nb = Math.round(rb / unit);
      const bigPieces = pieces.filter((x) => x.tok === `${tray}:${P.tok}` && x.only !== 'r');
      bigPieces.slice(bigPieces.length - Math.min(nb, bigPieces.length)).forEach((x, i) => Object.assign(x, { ghost: true, at: 0.5 + i * 0.05 }));
      labels.push({ text: `${a} → ${ra}`, x: -2.2, y: 1.4, z: 2.3, tone: 'n', only: 'r', at: 0.3 });
      labels.push({ text: `${b} → ${rb}`, x: 2.6, y: 1.4, z: 2.3, tone: 'out', only: 'r', at: 0.45 });
      labels.push({ text: `≈ ${p.ans ?? ra - rb}`, x: 3.6, y: 2.0, z: -1.5, tone: 'win', only: 'r', at: 0.9 });
    }
  }
  if (P.dec === 'bus') fixed.push({ tok: 'bus', x: 0, z: -6, s: 1.6 });
  return { pieces, fixed, labels, win: { x: 0, y: 2, z: -1 }, pitch: 0.95 };
}
