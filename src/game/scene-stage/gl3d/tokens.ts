// The counted things of the echecs and medecine worlds as low-poly vertex-coloured geometry (chess pieces, clinic animals and supplies), about 0.9 tall on y=0.
import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { at, merge, paint } from './geo';
import { CHESS, chessPiece, chessToken } from './pieces';

/** An animal: body, head, and ears of a style. */
function animal(body: number, ear: 'point' | 'tall' | 'floppy' | 'round' | 'none', o: { neck?: number; long?: boolean; tail?: boolean } = {}): BufferGeometry {
  const neck = o.neck ?? 0;
  const parts: BufferGeometry[] = [paint(new SphereGeometry(0.34, 10, 8), body, at(0, 0.36, 0).scale({ x: o.long ? 1.5 : 1.1, y: 0.9, z: 0.9 } as never))];
  const hy = 0.62 + neck;
  if (neck) parts.push(paint(new CylinderGeometry(0.1, 0.13, neck, 6), body, at(0.18, 0.6 + neck / 2, 0)));
  for (const [x, z] of [[0.18, 0.16], [0.18, -0.16], [-0.18, 0.16], [-0.18, -0.16]] as const) parts.push(paint(new SphereGeometry(0.1, 6, 4), body, at(x, 0.08, z)));
  parts.push(paint(new SphereGeometry(0.12, 8, 6), 0xfff3e6, at(0.38, hy - 0.06, 0)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.49, hy - 0.02, 0)), paint(new SphereGeometry(0.22, 10, 8), body, at(0.22, hy, 0)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.36, hy + 0.08, 0.1)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.36, hy + 0.08, -0.1)), paint(new SphereGeometry(0.1, 6, 4), 0xff9ec4, at(0.3, hy - 0.04, 0.16)), paint(new SphereGeometry(0.1, 6, 4), 0xff9ec4, at(0.3, hy - 0.04, -0.16)));
  const e = (z: number) => {
    if (ear === 'point') return paint(new ConeGeometry(0.07, 0.2, 4), body, at(0.2, hy + 0.26, z));
    if (ear === 'tall') return paint(new CylinderGeometry(0.05, 0.06, 0.42, 5), body, at(0.18, hy + 0.36, z));
    if (ear === 'floppy') return paint(new BoxGeometry(0.1, 0.22, 0.06), 0x8a5a2b, at(0.2, hy - 0.04, z * 1.5));
    if (ear === 'round') return paint(new SphereGeometry(0.1, 6, 4), 0xffc4cf, at(0.18, hy + 0.2, z));
    return null;
  };
  for (const z of [0.12, -0.12]) {
    const g = e(z);
    if (g) parts.push(g);
  }
  if (o.tail !== false) parts.push(paint(new CylinderGeometry(0.03, 0.05, 0.3, 5), body, at(-0.45, 0.5, 0, 0, 0, 0.9)));
  return merge(parts);
}

const THING: Record<string, () => BufferGeometry> = {
  dog: () => animal(0xc98a4b, 'floppy'),
  cat: () => animal(0x9aa0aa, 'point'),
  rabbit: () => animal(0xf3efe9, 'tall'),
  mouse: () => animal(0xc9c9d4, 'round', { tail: true }),
  hamster: () => animal(0xe8c08a, 'round'),
  guinea: () => animal(0xd9894b, 'none', { tail: false }),
  ferret: () => animal(0x7a5a46, 'round', { long: true }),
  giraffe: () => animal(0xf2c14e, 'point', { neck: 0.5 }),
  plush: () => merge([animal(0xd9a066, 'round', { tail: false }), paint(new SphereGeometry(0.12, 8, 6), 0xffe0b8, at(0.05, 0.36, 0.3)), paint(new BoxGeometry(0.1, 0.08, 0.3), 0xe8553d, at(0.2, 0.66, 0)), paint(new SphereGeometry(0.06, 6, 4), 0xe8553d, at(0.2, 0.66, 0.15)), paint(new SphereGeometry(0.06, 6, 4), 0xe8553d, at(0.2, 0.66, -0.15))]),
  bird: () => merge([paint(new SphereGeometry(0.32, 10, 8), 0xffd166, at(0, 0.38, 0)), paint(new SphereGeometry(0.2, 10, 8), 0xffd166, at(0.22, 0.68, 0)), paint(new ConeGeometry(0.07, 0.2, 5), 0xff8a3d, at(0.45, 0.66, 0, 0, 0, -Math.PI / 2)), paint(new SphereGeometry(0.04, 6, 4), 0x2d2140, at(0.34, 0.74, 0.1)), paint(new SphereGeometry(0.04, 6, 4), 0x2d2140, at(0.34, 0.74, -0.1)), paint(new BoxGeometry(0.34, 0.06, 0.18), 0xffb347, at(-0.05, 0.42, 0.3)), paint(new BoxGeometry(0.34, 0.06, 0.18), 0xffb347, at(-0.05, 0.42, -0.3)), paint(new ConeGeometry(0.1, 0.3, 4), 0xffb347, at(-0.42, 0.4, 0, 0, 0, Math.PI / 2))]),
  carrot: () => merge([paint(new ConeGeometry(0.2, 0.8, 8), 0xff8a3d, at(0, 0.4, 0, Math.PI, 0, 0)), paint(new ConeGeometry(0.08, 0.3, 5), 0x6bbf4a, at(-0.04, 0.92, 0)), paint(new ConeGeometry(0.08, 0.3, 5), 0x8fd35a, at(0.05, 0.9, 0.03))]),
  bandage: () => merge([paint(new CylinderGeometry(0.3, 0.3, 0.5, 12), 0xffffff, at(0, 0.3, 0)), paint(new CylinderGeometry(0.31, 0.31, 0.12, 12), 0xe8553d, at(0, 0.3, 0)), paint(new TorusGeometry(0.1, 0.03, 4, 8), 0xe8553d, at(0, 0.56, 0, Math.PI / 2, 0, 0))]),
  drop: () => merge([paint(new SphereGeometry(0.3, 10, 8), 0x4aa8ff, at(0, 0.3, 0)), paint(new ConeGeometry(0.22, 0.4, 10), 0x4aa8ff, at(0, 0.68, 0))]),
  box: () => merge([paint(new BoxGeometry(0.7, 0.6, 0.7), 0xc98a4b, at(0, 0.3, 0)), paint(new BoxGeometry(0.72, 0.1, 0.2), 0xe8b04a, at(0, 0.5, 0))]),
  glove: () => merge([paint(new BoxGeometry(0.46, 0.5, 0.14), 0x6ec6ff, at(0, 0.3, 0)), ...[-0.15, -0.05, 0.05, 0.15].map((x) => paint(new BoxGeometry(0.09, 0.3, 0.12), 0x6ec6ff, at(x, 0.67, 0))), paint(new BoxGeometry(0.2, 0.1, 0.12), 0x9ad8ff, at(0, 0.02, 0))]),
  treat: () => merge([paint(new CylinderGeometry(0.1, 0.1, 0.6, 6), 0xf3d9a8, at(0, 0.4, 0, 0, 0, Math.PI / 2)), ...[[-0.3, 0.52], [-0.3, 0.28], [0.3, 0.52], [0.3, 0.28]].map(([x, y]) => paint(new SphereGeometry(0.12, 6, 4), 0xf3d9a8, at(x, y, 0)))]),
  kibble: () => paint(new SphereGeometry(0.28, 8, 6), 0x9b6633, at(0, 0.28, 0)),
  bag: () => merge([paint(new CylinderGeometry(0.34, 0.4, 0.62, 12), 0xc9a06a, at(0, 0.34, 0)), paint(new ConeGeometry(0.34, 0.3, 12), 0xc9a06a, at(0, 0.78, 0)), paint(new CylinderGeometry(0.1, 0.1, 0.06, 8), 0x8a5a2b, at(0, 0.9, 0)), paint(new CylinderGeometry(0.14, 0.14, 0.04, 10), 0xff8fb1, at(0, 0.38, 0.4, Math.PI / 2, 0, 0)), paint(new SphereGeometry(0.05, 6, 4), 0xff8fb1, at(-0.09, 0.45, 0.43)), paint(new SphereGeometry(0.05, 6, 4), 0xff8fb1, at(0.09, 0.45, 0.43))]),
  mat: () => paint(new BoxGeometry(0.9, 0.08, 0.9), 0x8fd9d0, at(0, 0.04, 0)),
  cell: () => paint(new BoxGeometry(0.7, 0.5, 0.7), 0x9be0b0, at(0, 0.25, 0)),
  chair: () => merge([paint(new BoxGeometry(0.6, 0.1, 0.6), 0xc98a4b, at(0, 0.4, 0)), paint(new BoxGeometry(0.6, 0.55, 0.1), 0xc98a4b, at(0, 0.7, -0.25)), ...[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map(([x, z]) => paint(new BoxGeometry(0.08, 0.36, 0.08), 0x9b6633, at(x, 0.18, z)))]),
  trophy: () => merge([paint(new CylinderGeometry(0.4, 0.15, 0.5, 10), 0xffd166, at(0, 0.7, 0)), paint(new CylinderGeometry(0.08, 0.08, 0.3, 6), 0xffd166, at(0, 0.3, 0)), paint(new BoxGeometry(0.5, 0.12, 0.5), 0x9b6633, at(0, 0.06, 0))]),
  token: () => merge([paint(new CylinderGeometry(0.34, 0.34, 0.12, 14), 0xffd166, at(0, 0.1, 0)), paint(new CylinderGeometry(0.22, 0.22, 0.14, 14), 0xffb347, at(0, 0.1, 0))]),
  badge: () => merge([paint(new CylinderGeometry(0.34, 0.34, 0.1, 6), 0xe8553d, at(0, 0.3, 0, Math.PI / 2, 0, 0)), paint(new CylinderGeometry(0.16, 0.16, 0.12, 6), 0xfff3d6, at(0, 0.3, 0, Math.PI / 2, 0, 0))]),
  die: () => merge([paint(new BoxGeometry(0.6, 0.6, 0.6), 0xffffff, at(0, 0.3, 0)), paint(new SphereGeometry(0.06, 4, 3), 0x2d2140, at(0, 0.62, 0)), paint(new SphereGeometry(0.06, 4, 3), 0x2d2140, at(0.31, 0.3, 0)), paint(new SphereGeometry(0.06, 4, 3), 0x2d2140, at(0, 0.3, 0.31))]),
  set: () => merge([paint(new BoxGeometry(0.95, 0.14, 0.95), 0x9b6633, at(0, 0.07, 0)), ...[[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].map(([x, z], i) => paint(new BoxGeometry(0.46, 0.04, 0.46), i === 0 || i === 3 ? 0x8a5a2b : 0xfff1d6, at(x, 0.16, z))), (() => { const g = chessPiece('pawn'); g.scale(0.5, 0.5, 0.5); g.translate(0, 0.18, 0); return g; })()]),
  board: () => merge([paint(new BoxGeometry(0.95, 0.12, 0.95), 0x9b6633, at(0, 0.06, 0)), ...[[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].map(([x, z], i) => paint(new BoxGeometry(0.46, 0.04, 0.46), i === 0 || i === 3 ? 0x8a5a2b : 0xfff1d6, at(x, 0.14, z)))]),
  player: () => merge([paint(new CylinderGeometry(0.2, 0.3, 0.55, 8), 0xf4f4f4, at(0, 0.3, 0)), paint(new SphereGeometry(0.21, 10, 8), 0xf2c9a0, at(0, 0.78, 0)), paint(new SphereGeometry(0.22, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), 0x4a3426, at(0, 0.82, -0.02)), paint(new CylinderGeometry(0.07, 0.07, 0.4, 5), 0xf4f4f4, at(0.32, 0.42, 0, 0, 0, 0.35)), paint(new CylinderGeometry(0.07, 0.07, 0.4, 5), 0xf4f4f4, at(-0.32, 0.42, 0, 0, 0, -0.35)), paint(new SphereGeometry(0.03, 4, 3), 0x2d2140, at(0.08, 0.8, 0.19)), paint(new SphereGeometry(0.03, 4, 3), 0x2d2140, at(-0.08, 0.8, 0.19))]),
  seat: () => merge([paint(new BoxGeometry(0.62, 0.1, 0.6), 0xf0f0f0, at(0, 0.42, 0)), paint(new BoxGeometry(0.62, 0.6, 0.1), 0xf0f0f0, at(0, 0.75, -0.26)), ...[[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]].map(([x, z]) => paint(new CylinderGeometry(0.04, 0.04, 0.4, 5), 0x6b4a2b, at(x, 0.2, z)))]),
  disc: () => paint(new CylinderGeometry(0.42, 0.42, 0.1, 18), 0xffffff, at(0, 0.05, 0)),
  ribbon: () => paint(new BoxGeometry(0.8, 0.08, 0.3), 0xe8553d, at(0, 0.04, 0)),
};
export const WORLD_TOKENS = new Set([...CHESS, ...CHESS.map((p) => `${p}-b`), ...Object.keys(THING)]);
export function worldToken(name: string): BufferGeometry | null {
  const ch = chessToken(name);
  if (ch) return ch;
  return THING[name]?.() ?? null;
}
