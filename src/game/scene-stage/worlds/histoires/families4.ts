// Families of the histoires scenes, part 4 (grades 5 and 6): tape bars (decimals sum and difference), equal parts and unit conversions.
import { val, type HistPlan, type Params } from './plan';
import type { Fixed, Label, Layout, Piece } from './stage';

const COLS = ['f2b705', 'c8321e', '1f8a4c', '2f6fd0', 'f28a1e'];
export const fmt = (p: HistPlan, v: number) => String(+v.toFixed(3)).replace('.', p.lang === 'fr' ? ',' : '.');
const bar = (w: number, hex: string, x: number, z: number, y = 0, h = 0.8): Fixed => ({ tok: `plane:${w.toFixed(3)}:${h}:${hex}`, x, y, z });
const L = 10;

/** decimals on a tape: pieces end to end (sum), or the used part taken from the total (difference) */
export function tape(p: HistPlan, P: Extract<Params, { k: 'bar' }>): Layout {
  const R = p.R;
  const pos = P.pos.map((k) => val(p, k));
  const neg = (P.neg ?? []).map((k) => val(p, k));
  const S = pos.reduce((a, b) => a + b, 0);
  const U = neg.reduce((a, b) => a + b, 0);
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  let x = -L / 2;
  pos.forEach((v, i) => {
    const w = (v / S) * L;
    fixed.push(bar(w - 0.06, COLS[i % 5]!, x + w / 2, -1.2));
    labels.push({ text: `${fmt(p, v)} ${P.unit}`, x: x + w / 2, y: 0.5, z: -1.2, tone: 'q', only: 'both' });
    x += w;
  });
  fixed.push({ tok: 'mat', x: 0, y: -0.03, z: 0.2, s: 4 });
  if (!neg.length) {
    if (R) {
      fixed.push({ ...bar(L, 'ffd166', 0, 1.4, 0, 0.8), only: 'r', at: 0.5 });
      labels.push({ text: `= ${fmt(p, p.ans ?? S)} ${P.unit}`, x: 0, y: 0.5, z: 1.4, tone: 'win', only: 'r', at: 0.8 });
    }
  } else {
    let ux = -L / 2;
    neg.forEach((v, i) => {
      const w = (v / S) * L;
      fixed.push({ ...bar(w - 0.06, 'b0a090', ux + w / 2, 1.0, 0, 0.6), only: R ? undefined : 'q' });
      labels.push({ text: `− ${fmt(p, v)} ${P.unit}`, x: ux + w / 2, y: 0.5, z: 1.0, tone: 'out', only: 'both' });
      ux += w;
      void i;
    });
    if (R) {
      const w = ((S - U) / S) * L;
      fixed.push({ ...bar(w - 0.06, 'ffd166', -L / 2 + (U / S) * L + w / 2, -1.2, 0.05, 0.85), only: 'r', at: 0.4 });
      labels.push({ text: `= ${fmt(p, p.ans ?? S - U)} ${P.unit}`, x: -L / 2 + (U / S) * L + w / 2, y: 0.5, z: -2.6, tone: 'win', only: 'r', at: 0.8 });
    }
  }
  return { pieces: [], fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}

/** equal parts: a total cut in cells; the missing count, size or total is the answer */
export function parts(p: HistPlan, P: Extract<Params, { k: 'parts' }>): Layout {
  const R = p.R;
  const c0 = P.count ? val(p, P.count) : null;
  const v0 = P.per ? val(p, P.per) : null;
  const t0 = P.total ? val(p, P.total) : null;
  const ans = p.ans;
  const n = c0 ?? (R && ans !== null ? ans : null);
  const per = v0 ?? (R && ans !== null && !P.per && P.count ? (t0 !== null ? ans : ans) : null);
  const total = t0 ?? (R && ans !== null && !P.total ? ans : null) ?? (P.extra ? P.extra.reduce((a, k) => a + val(p, k), 0) : null);
  const fixed: Fixed[] = [];
  const labels: Label[] = [];
  const pieces: Piece[] = [];
  const cells = n ?? 0;
  fixed.push({ tok: 'mat', x: 0, y: -0.03, z: 0.2, s: 4 });
  if (P.extra) {
    // the whole is a left part and a part given away: two colours
    const tot = P.extra.reduce((a, k) => a + val(p, k), 0);
    let x = -L / 2;
    P.extra.forEach((k, i) => {
      const w = (val(p, k) / tot) * L;
      fixed.push(bar(w - 0.05, i ? 'b0a090' : 'f2b705', x + w / 2, 0));
      labels.push({ text: `${val(p, k)} ${P.unit}`, x: x + w / 2, y: 0.5, z: -1.4, tone: i ? 'out' : 'q', only: 'both' });
      x += w;
    });
  } else fixed.push(bar(L, 'f2b705', 0, 0));
  if (cells > 0) {
    for (let i = 1; i < cells; i++) fixed.push({ tok: 'plane:0.05:0.95:2b2118', x: -L / 2 + (L * i) / cells, y: 0.06, z: 0, only: c0 === null ? 'r' : undefined, at: i / cells });
    if (P.tok && cells <= 20) for (let i = 0; i < cells; i++) pieces.push({ tok: P.tok, x: -L / 2 + (L * (i + 0.5)) / cells, z: -1.5, s: cells > 12 ? 0.55 : 0.8, only: c0 === null ? 'r' : undefined, at: i / cells, hop: 0.5 });
  } else if (v0 !== null && total !== null) {
    // the size of one cell is known, the count is not: one cell is marked on the bar
    const w = (v0 / total) * L;
    fixed.push({ tok: `plane:${(w - 0.06).toFixed(2)}:0.95:c8321e`, x: -L / 2 + w / 2, y: 0.05, z: 0 });
    labels.push({ text: `${v0} ${P.unit}`, x: -L / 2 + w / 2, y: 0.5, z: 1.3, tone: 'q' });
  }
  const totTxt = total !== null ? `${total} ${P.unit}` : '?';
  if (!P.extra) labels.push({ text: totTxt, x: 0, y: 0.5, z: -1.6 - (P.tok ? 1 : 0), tone: total !== null && t0 === null ? 'win' : 'q', only: t0 === null && total !== null ? 'r' : 'both' });
  if (t0 === null && !P.extra && total === null) labels.push({ text: '?', x: 0, y: 0.5, z: -1.6 - (P.tok ? 1 : 0), tone: 'q' });
  if (c0 !== null && v0 === null) {
    labels.push({ text: `${c0}`, x: -L / 2 - 1.1, y: 0.5, z: 0, tone: 'q' });
    if (R && ans !== null) labels.push({ text: `= ${ans} ${P.unit}`, x: -L / 2 + L / cells / 2, y: 0.5, z: 1.4, tone: 'win', only: 'r', at: 0.7 });
  } else if (v0 !== null && c0 === null) {
    if (R && ans !== null) labels.push({ text: `= ${ans}`, x: 0, y: 1.2, z: 1.6, tone: 'win', only: 'r', at: 0.8 });
  } else if (c0 !== null && v0 !== null && R && ans !== null) labels.push({ text: `= ${ans} ${P.unit}`, x: 0, y: 0.5, z: 1.4, tone: 'win', only: 'r', at: 0.8 });
  void per;
  return { pieces, fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}

/** a length in one unit drawn as cells; at the reveal the same length is cut into (or gathered into) cells of the other unit */
export function conv(p: HistPlan, P: Extract<Params, { k: 'conv' }>): Layout {
  const R = p.R;
  const ents = P.top.map((t) => ({ n: val(p, t.n), w: val(p, t.w) }));
  const sum = ents.reduce((a, e) => a + e.n * e.w, 0);
  const u = L / sum;
  const pieces: Piece[] = [];
  const labels: Label[] = [];
  const fixed: Fixed[] = [{ tok: 'mat', x: 0, y: -0.03, z: 0.2, s: 4 }];
  let x = -L / 2;
  let k = 0;
  ents.forEach((e) => {
    for (let i = 0; i < e.n; i++) {
      const w = e.w * u;
      pieces.push({ tok: `plane:${(w - 0.05).toFixed(3)}:0.9:${COLS[(e.w > 1 ? 0 : 1) + (i % 2) * 2]}`, x: x + w / 2, z: -1.2, at: k++ / 60, hop: 0.2, only: P.group > 1 && R ? 'q' : undefined });
      x += w;
    }
  });
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, q: string) => String(val(p, q)));
  labels.push({ text: fill(P.topTpl), x: 0, y: 0.5, z: -2.5, tone: 'q', only: 'both' });
  if (R) {
    const cells = Math.round(sum / P.group);
    const w = L / cells;
    for (let i = 0; i < cells; i++) pieces.push({ tok: `plane:${(w - 0.04).toFixed(3)}:0.7:${i % 2 ? '1f8a4c' : '2f9a54'}`, x: -L / 2 + w * (i + 0.5), z: 1.2, only: 'r', at: 0.2 + (i / cells) * 0.5, hop: 0.6 });
    if (P.mid) labels.push({ text: `${sum} ${P.mid}`, x: 0, y: 0.5, z: 0.0, tone: 'n', only: 'r', at: 0.4 });
    labels.push({ text: `= ${p.ans ?? cells} ${P.botUnit}`, x: 0, y: 0.5, z: 2.5, tone: 'win', only: 'r', at: 0.85 });
  }
  return { pieces, fixed, labels, pitch: 1.0, win: { x: 0, y: 2, z: 0 } };
}
