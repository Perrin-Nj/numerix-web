// The shared stage of every histoires scene: counted pieces (one instanced draw call per kind), fixed decor and holders, and number plates.
// A family (scenes.ts) only lays out Pieces, Fixeds and Labels with a question state and a reveal state; the stage animates between them.
import { Group, MathUtils } from 'three';
import type { Ctx } from '../../gl3d/engine';
import { counted, ease, fit, mesh, plate, pop, solid, sparkles } from '../../gl3d/kit';
import { histToken } from './tokens';
import { BufferGeometry, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry } from 'three';
import { merge, paint, at } from '../../gl3d/geo';

export type Piece = {
  tok: string; x: number; z: number; y?: number; s?: number; ry?: number;
  /** reveal state (defaults to the question state) */
  X?: number; Z?: number; Y?: number; S?: number; RY?: number;
  /** 0..1: when its move starts in the reveal; hop: height of its jump */
  at?: number; hop?: number;
  /** goes grey and small at the reveal */ ghost?: boolean;
  /** only exists at the reveal (grows in) / only before it (shrinks out) */ only?: 'q' | 'r';
};
export type Fixed = { tok: string; x: number; y?: number; z: number; s?: number; ry?: number; X?: number; Z?: number; S?: number; only?: 'q' | 'r'; at?: number };
export type Label = { text: string; x: number; y: number; z: number; tone?: 'n' | 'q' | 'win' | 'out'; /** 'q': before the reveal, 'r': after (default 'q' labels fade at the reveal) */ only?: 'q' | 'r' | 'both'; at?: number; s?: number; wrap?: number };
export type Layout = { pieces: Piece[]; fixed: Fixed[]; labels: Label[]; pitch?: number; /** the final plate the answer lands in (sparkles over it) */ win?: { x: number; y: number; z: number } };

const SCALE: Record<string, number> = {};
const geoCache = new Map<string, BufferGeometry>();
/** tray of ten ("ten:kind") and flat of a hundred ("hund:kind"): one counted thing standing for ten or a hundred of a kind */
function packed(name: string): BufferGeometry {
  const [pre, kind] = name.split(':') as [string, string];
  const parts: BufferGeometry[] = [];
  const cols = pre === 'ten' ? 5 : 10;
  const rows = pre === 'ten' ? 2 : 10;
  const sx = pre === 'ten' ? 0.56 : 0.34;
  const sz = pre === 'ten' ? 0.5 : 0.34;
  parts.push(paint(new BoxGeometry(cols * sx + 0.3, 0.1, rows * sz + 0.3), pre === 'ten' ? 0xb8873a : 0x5a3a1f, at(0, 0.05, 0)));
  const g0 = histToken(kind)!;
  if (pre === 'hund') {
    // a flat of a hundred = ten "longs" side by side (each a row of ten), with one real token on it as the label of the kind
    for (let q = 0; q < 10; q++) parts.push(paint(new BoxGeometry(0.24, 0.16, 3.2), q % 2 ? 0xf2c230 : 0x2f9a54, at((q - 4.5) * 0.34, 0.18, 0)));
    parts.push(g0.clone().scale(1.5, 1.5, 1.5).translate(0, 0.26, 0));
    g0.dispose();
    return merge(parts);
  }
  for (let r = 0; r < rows; r++)
    for (let q = 0; q < cols; q++) {
      const g = g0.clone().scale(pre === 'ten' ? 0.6 : 0.36, pre === 'ten' ? 0.6 : 0.36, pre === 'ten' ? 0.6 : 0.36).translate((q - (cols - 1) / 2) * sx, 0.1, (r - (rows - 1) / 2) * sz);
      parts.push(g);
    }
  g0.dispose();
  return merge(parts);
}
/** "plane:W:D:hex" a flat slab, "rail:L:hex" a fence rail, "poly:x,z;x,z;..:hex" a flat polygon on the ground */
function flat(name: string): BufferGeometry {
  const [kind, a, b, c] = name.split(':') as [string, string, string, string | undefined];
  if (kind === 'plane') return paint(new BoxGeometry(Number(a), 0.06, Number(b)), parseInt(c ?? 'c9b27a', 16), at(0, 0.03, 0));
  if (kind === 'rail') return paint(new BoxGeometry(Number(a), 0.09, 0.09), parseInt(b, 16), at(0, 0.5, 0));
  if (kind === 'wedge') {
    // "wedge:N:i:hex": slice i of a disc cut in N equal parts, standing flat, about 2.4 across
    const n = Number(a);
    const i = Number(b);
    const g = new CylinderGeometry(1.25, 1.25, 0.32, 16, 1, false, (i / n) * Math.PI * 2 + 0.03, (1 / n) * Math.PI * 2 - 0.06);
    return paint(g, parseInt(c ?? 'e0a030', 16), at(0, 0.16, 0));
  }
  const pts = a.split(';').map((q) => q.split(',').map(Number) as [number, number]);
  const sh = new Shape();
  pts.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  sh.closePath();
  const g = new ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return paint(g, parseInt(b, 16), at(0, 0, 0));
}
export function geoOf(name: string): BufferGeometry {
  let g = geoCache.get(name);
  if (!g) {
    g = /^(ten|hund):/.test(name) ? packed(name) : /^(plane|rail|poly|wedge):/.test(name) ? flat(name) : (histToken(name) ?? new BoxGeometry(0.6, 0.6, 0.6));
    geoCache.set(name, g);
  }
  return g.clone();
}
void CylinderGeometry; void SphereGeometry; void Group; void SCALE;

export function stage(c: Ctx, L: Layout, R: boolean) {
  c.focus = true;
  c.pitch = 1.8; // seen steeply from above: flat things (cards, drums) and rows read larger on a phone
  const sol = solid(c, 0.7);
  // counted pieces: one instanced mesh per token kind
  const kinds = [...new Set(L.pieces.map((p) => p.tok))];
  const sets = kinds.map((k) => {
    const items = L.pieces.filter((p) => p.tok === k);
    return { items, im: counted(c, geoOf(k), sol, items.length) };
  });
  c.expect = L.pieces.filter((p) => (R ? p.only !== 'q' : p.only !== 'r')).length;
  // fixed decor and holders
  const fixed = L.fixed.map((f) => {
    const m = mesh(c, geoOf(f.tok), sol);
    m.rotation.y = f.ry ?? 0;
    return { f, m };
  });
  const labels = L.labels.map((l) => ({ l, sp: plate(c, l.text, l.tone ?? 'n', l.x, l.y, l.z, l.s ?? 1.25, l.wrap ?? 9) }));
  const sp = sparkles(c);
  let fired = false;
  const base = (i: number, n: number) => (n > 1 ? i / (n - 1) : 0);
  c.tick((a) => {
    const rv = a.e;
    for (const { items, im } of sets) {
      items.forEach((p, i) => {
        const born = pop((a.enter * 2 - 0.15 - base(i, items.length) * 0.7) / 0.45);
        const m = ease((rv - 0.04 - (p.at ?? 0) * 0.5) / 0.42);
        const x = MathUtils.lerp(p.x, p.X ?? p.x, m);
        const z = MathUtils.lerp(p.z, p.Z ?? p.z, m);
        const y = MathUtils.lerp(p.y ?? 0, p.Y ?? p.y ?? 0, m) + Math.sin(Math.PI * m) * (p.hop ?? 0.35);
        let s = MathUtils.lerp(p.s ?? 1, p.S ?? p.s ?? 1, m);
        if (p.only === 'r') s = (p.S ?? p.s ?? 1) * m;
        if (p.only === 'q') s = (p.s ?? 1) * (1 - m);
        const g = p.ghost ? 1 - 0.45 * m : 1;
        im.set(i, x, y, z, Math.max(born, 0.001) * s * (p.ghost ? 1 - 0.3 * m : 1), MathUtils.lerp(p.ry ?? 0, p.RY ?? p.ry ?? 0, m));
        if (p.ghost) im.tint(i, g, g, g);
      });
      im.commit();
    }
    fixed.forEach(({ f, m }) => {
      const k = ease((rv - 0.05 - (f.at ?? 0) * 0.5) / 0.4);
      const s = f.only === 'r' ? (f.S ?? f.s ?? 1) * k : f.only === 'q' ? (f.s ?? 1) * (1 - k) : MathUtils.lerp(f.s ?? 1, f.S ?? f.s ?? 1, k);
      m.position.set(MathUtils.lerp(f.x, f.X ?? f.x, k), f.y ?? 0, MathUtils.lerp(f.z, f.Z ?? f.z, k));
      const fs = s * pop((a.enter * 2 - 0.05) / 0.5);
      m.visible = fs > 0.02; // a hidden fixture must not stretch the camera fit
      m.scale.setScalar(Math.max(fs, 0.001));
    });
    labels.forEach(({ l, sp: s }) => {
      const only = l.only ?? 'q';
      const k = only === 'r' ? ease((rv * 2 - 0.9 - (l.at ?? 0) * 0.5) / 0.35) : only === 'q' ? ease(a.enter * 2 - 0.3) * (1 - ease(rv * 3.5)) : ease(a.enter * 2 - 0.3);
      s.visible = k > 0.02; // a hidden plate must not pull the camera fit aside
      fit(s, k);
    });
    if (!fired && a.ok && rv > 0.8 && L.win) {
      fired = true;
      sp.go(L.win.x, L.win.y, L.win.z);
    }
  });
}
