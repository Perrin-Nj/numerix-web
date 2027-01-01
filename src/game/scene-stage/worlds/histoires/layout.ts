// Layout helpers shared by the histoires families: where things sit in a tray, a basket, a canoe or a row. Pure, no three.js.
import type { Fixed, Piece } from './stage';

export const SP = 1.15;
export type Slot = { x: number; z: number; s: number; y: number };
export const HOLD_W: Record<string, number> = { tray: 3.3, crate: 3.3, net: 3.3, basket: 1.9, loop: 1.3, canoe: 3.4, pile: 1.7, none: 1.3 };
export const HOLD_D: Record<string, number> = { tray: 1.8, crate: 1.8, net: 1.8, basket: 1.9, loop: 1.2, canoe: 1.5, pile: 1.5, none: 1.2 };
const HOLD_S: Record<string, number> = { canoe: 2.4, basket: 1, loop: 1, pile: 1 };

/** the n things of one holder (tray: 2 rows of 5, basket and pile: a cluster, loop: a pair, canoe: two rows along the hull) at holder centre (cx, cz) */
export function inHolder(kind: string, n: number, cx: number, cz: number): Slot[] {
  const out: Slot[] = [];
  for (let i = 0; i < n; i++) {
    if (kind === 'tray' || kind === 'crate' || kind === 'net') out.push({ x: cx + ((i % 5) - 2) * 0.56, z: cz + (Math.floor(i / 5) - 0.5) * 0.5, s: 0.6, y: kind === 'net' ? 0.05 : 0.1 });
    else if (kind === 'loop') out.push({ x: cx + (i - (n - 1) / 2) * 0.42, z: cz, s: 0.8, y: 0.05 });
    else if (kind === 'canoe') {
      const per = Math.ceil(n / 2);
      out.push({ x: cx + ((i % per) - (per - 1) / 2) * 0.56, z: cz + (i < per ? -0.17 : 0.17), s: 0.5, y: 0.3 });
    } else {
      const a = i * 2.4;
      const r = kind === 'basket' ? 0.17 * Math.sqrt(i + 0.3) * (n > 8 ? 0.9 : 1.2) : 0.19 * Math.sqrt(i + 0.3) * 1.1;
      out.push({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, s: kind === 'basket' ? (n > 8 ? 0.5 : 0.62) : 0.6, y: kind === 'basket' ? 0.28 : 0.02 });
    }
  }
  return out;
}
export const holderFixed = (kind: string, x: number, z: number): Fixed | null => (kind === 'none' || kind === 'pile' ? null : { tok: kind, x, z, s: HOLD_S[kind] ?? 1 });

/** n things in rows of `per` (row-major), left to right, rows towards the camera */
export function rows(n: number, per: number, cx: number, cz: number, sx = SP, sz = SP, y = 0): Slot[] {
  return Array.from({ length: n }, (_, i) => {
    const inRow = Math.min(per, n - Math.floor(i / per) * per);
    return { x: cx + ((i % per) - (inRow - 1) / 2) * sx, z: cz + Math.floor(i / per) * sz, s: 1.3, y };
  });
}
/** rows of ten like a tens frame, centred on (cx, cz) */
export const tens = (n: number, cx: number, cz: number, per = 10) => {
  const r = rows(n, per, cx, cz);
  const nr = Math.ceil(n / per);
  return r.map((s) => ({ ...s, z: s.z - ((nr - 1) * SP) / 2 }));
};

/** trays of ten: tray j sits at its cell; the things fill them in order. Returns holder positions and the slots. */
export function trays(n: number, cx: number, cz: number, kind = 'tray', perRow?: number) {
  const nt = Math.max(1, Math.ceil(n / 10));
  const tpr = perRow ?? (nt <= 3 ? 1 : nt <= 6 ? 2 : 3);
  const nr = Math.ceil(nt / tpr);
  const holders: { x: number; z: number; n: number }[] = [];
  const slots: Slot[] = [];
  for (let j = 0; j < nt; j++) {
    const inRow = Math.min(tpr, nt - Math.floor(j / tpr) * tpr);
    const hx = cx + ((j % tpr) - (inRow - 1) / 2) * 3.4;
    const hz = cz + (Math.floor(j / tpr) - (nr - 1) / 2) * 1.85;
    const cnt = Math.min(10, n - j * 10);
    holders.push({ x: hx, z: hz, n: cnt });
    slots.push(...inHolder(kind, cnt, hx, hz));
  }
  return { holders, slots, w: tpr * 3.4, d: nr * 1.85 };
}
/** wide things (canoes, wraps, sacks) are drawn smaller in a tray so they never touch */
const WIDE: Record<string, number> = { canoe: 0.72, wrap: 0.8, sack: 0.8, balafon: 0.65, kora: 0.75, tagine: 0.7, rack: 0.7, brick: 0.85 };
export const pieceOf = (tok: string, s: Slot, extra: Partial<Piece> = {}): Piece => ({ tok, x: s.x, z: s.z, y: s.y, s: s.s * (s.s < 1 ? (WIDE[tok.split('/')[0]!] ?? 1) : 1), ...extra });
