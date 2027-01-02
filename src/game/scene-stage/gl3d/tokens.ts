// The counted things of the echecs and medecine worlds as low-poly vertex-coloured geometry (chess pieces, clinic animals and supplies), about 0.9 tall on y=0.
import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { at, merge, paint } from './geo';
import { CHESS, chessToken } from './pieces';


/** An adhesive plaster standing up: a skin-coloured strip with a white pad, two round ends and tiny holes. */
function plasterUp(skin = 0xf2b88a, pattern: 'none' | 'dots' | 'stripes' = 'none'): BufferGeometry {
  const parts: BufferGeometry[] = [paint(new BoxGeometry(0.4, 0.9, 0.1), skin, at(0, 0.5, 0, 0, 0, 0.12)), paint(new BoxGeometry(0.4, 0.34, 0.12), 0xfff6ea, at(0, 0.5, 0.01, 0, 0, 0.12)), paint(new CylinderGeometry(0.2, 0.2, 0.1, 10), skin, at(-0.047, 0.95, 0, Math.PI / 2, 0, 0)), paint(new CylinderGeometry(0.2, 0.2, 0.1, 10), skin, at(0.047, 0.05, 0, Math.PI / 2, 0, 0))];
  if (pattern === 'dots') for (const [x, y] of [[-0.1, 0.8], [0.1, 0.72], [-0.1, 0.28], [0.1, 0.2], [0, 0.9], [0, 0.1]] as const) parts.push(paint(new SphereGeometry(0.05, 6, 5), 0x4a3a5a, at(x - 0.02, y, 0.07)));
  else if (pattern === 'stripes') for (const y of [0.78, 0.66, 0.34, 0.22]) parts.push(paint(new BoxGeometry(0.42, 0.06, 0.12), 0x4aa8ff, at(0, y, 0.03, 0, 0, 0.12)));
  else for (const x of [-0.1, 0.1]) parts.push(paint(new SphereGeometry(0.035, 5, 4), 0xd9956b, at(x - 0.02, 0.75, 0.06)));
  return merge(parts);
}
const PLASTER_COLOUR: Record<string, number> = { blue: 0x6ec6ff, green: 0x6bd08a, pink: 0xff9ec4, yellow: 0xffd166, red: 0xe8553d };
/** A kind rubber glove: round palm, cuff, four fingers of different length and a thumb. */
function gloveGeo(): BufferGeometry {
  const c = 0x5fc4ff;
  const parts: BufferGeometry[] = [paint(new SphereGeometry(0.3, 10, 8), c, at(0, 0.46, 0).scale({ x: 1.05, y: 0.95, z: 0.5 } as never)), paint(new CylinderGeometry(0.27, 0.3, 0.26, 12), 0xffffff, at(0, 0.13, 0))];
  [[-0.21, 0.32], [-0.07, 0.4], [0.07, 0.42], [0.21, 0.34]].forEach(([x, l]) => parts.push(paint(new CylinderGeometry(0.06, 0.065, l, 6), c, at(x!, 0.62 + l! / 2, 0)), paint(new SphereGeometry(0.065, 6, 5), c, at(x!, 0.62 + l!, 0))));
  parts.push(paint(new CylinderGeometry(0.07, 0.075, 0.3, 6), c, at(0.34, 0.6, 0, 0, 0, -0.9)), paint(new SphereGeometry(0.075, 6, 5), c, at(0.46, 0.72, 0)));
  return merge(parts);
}

/** An animal: body, head, and ears of a style. */
function animal(body: number, ear: 'point' | 'tall' | 'floppy' | 'round' | 'none', o: { neck?: number; long?: boolean; tail?: boolean; tailUp?: boolean; whiskers?: boolean; stripes?: number; puff?: boolean } = {}): BufferGeometry {
  const neck = o.neck ?? 0;
  const parts: BufferGeometry[] = [paint(new SphereGeometry(0.34, 10, 8), body, at(0, 0.36, 0).scale({ x: o.long ? 1.5 : 1.1, y: 0.9, z: 0.9 } as never))];
  const hy = 0.62 + neck;
  if (neck) parts.push(paint(new CylinderGeometry(0.1, 0.13, neck, 6), body, at(0.18, 0.6 + neck / 2, 0)));
  for (const [x, z] of [[0.18, 0.16], [0.18, -0.16], [-0.18, 0.16], [-0.18, -0.16]] as const) parts.push(paint(new SphereGeometry(0.1, 6, 4), body, at(x, 0.08, z)));
  parts.push(paint(new SphereGeometry(0.12, 8, 6), 0xfff3e6, at(0.38, hy - 0.06, 0)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.49, hy - 0.02, 0)), paint(new SphereGeometry(0.22, 10, 8), body, at(0.22, hy, 0)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.36, hy + 0.08, 0.1)), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0.36, hy + 0.08, -0.1)), paint(new SphereGeometry(0.1, 6, 4), 0xff9ec4, at(0.3, hy - 0.04, 0.16)), paint(new SphereGeometry(0.1, 6, 4), 0xff9ec4, at(0.3, hy - 0.04, -0.16)));
  const e = (z: number) => {
    if (ear === 'point') return merge([paint(new ConeGeometry(0.1, 0.3, 4), body, at(0.2, hy + 0.3, z * 1.3)), paint(new ConeGeometry(0.05, 0.18, 4), 0xff9ec4, at(0.22, hy + 0.27, z * 1.3))]);
    if (ear === 'tall') return merge([paint(new CylinderGeometry(0.07, 0.08, 0.6, 6), body, at(0.14, hy + 0.5, z * 1.1)), paint(new CylinderGeometry(0.035, 0.045, 0.46, 6), 0xff9ec4, at(0.17, hy + 0.5, z * 1.1))]);
    if (ear === 'floppy') return paint(new BoxGeometry(0.1, 0.22, 0.06), 0x8a5a2b, at(0.2, hy - 0.04, z * 1.5));
    if (ear === 'round') return paint(new SphereGeometry(0.1, 6, 4), 0xffc4cf, at(0.18, hy + 0.2, z));
    return null;
  };
  for (const z of [0.12, -0.12]) {
    const g = e(z);
    if (g) parts.push(g);
  }
  if (o.puff) parts.push(paint(new SphereGeometry(0.14, 8, 6), 0xffffff, at(-0.42, 0.42, 0)));
  else if (o.tailUp) parts.push(paint(new CylinderGeometry(0.045, 0.06, 0.62, 6), body, at(-0.46, 0.7, 0, 0, 0, 0.35)), paint(new SphereGeometry(0.06, 6, 4), 0x2d2140, at(-0.54, 1.02, 0)));
  else if (o.tail !== false) parts.push(paint(new CylinderGeometry(0.03, 0.05, 0.3, 5), body, at(-0.45, 0.5, 0, 0, 0, 0.9)));
  if (o.whiskers) for (const z of [0.2, -0.2]) for (const dy of [0.04, -0.03]) parts.push(paint(new BoxGeometry(0.02, 0.012, 0.22), 0x2d2140, at(0.4, hy - 0.06 + dy, z)));
  for (let k = 0; k < (o.stripes ?? 0); k++) parts.push(paint(new BoxGeometry(0.07, 0.04, 0.5), 0x6b4a2a, at(-0.2 + k * 0.17, 0.64 - Math.abs(k - 1) * 0.04, 0)));
  return merge(parts);
}

const THING: Record<string, () => BufferGeometry> = {
  dog: () => animal(0xc98a4b, 'floppy'),
  cat: () => animal(0xf0a05a, 'point', { tailUp: true, whiskers: true, stripes: 3 }),
  rabbit: () => animal(0xf7f3ee, 'tall', { puff: true }),
  mouse: () => merge([animal(0xf6f3f8, 'round', { tail: false }), paint(new CylinderGeometry(0.02, 0.035, 0.7, 5), 0xff9ec4, at(-0.62, 0.3, 0, 0, 0, 1.3)), paint(new SphereGeometry(0.11, 8, 6), 0xffc4cf, at(0.16, 0.88, 0.16)), paint(new SphereGeometry(0.11, 8, 6), 0xffc4cf, at(0.16, 0.88, -0.16)), paint(new SphereGeometry(0.045, 6, 5), 0xff7aa8, at(0.56, 0.6, 0))]),
  hamster: () => animal(0xe8c08a, 'round'),
  guinea: () => animal(0xd9894b, 'none', { tail: false }),
  ferret: () => animal(0x7a5a46, 'round', { long: true }),
  giraffe: () => animal(0xf2c14e, 'point', { neck: 0.5 }),
  plush: () => {
    const b = 0xc98a4b;
    const cream = 0xffe0b8;
    const ink = 0x2d2140;
    const s = (r: number, c: number, x: number, y: number, z: number) => paint(new SphereGeometry(r, 10, 8), c, at(x, y, z));
    return merge([s(0.36, b, 0, 0.4, 0), s(0.22, cream, 0, 0.38, 0.28), s(0.27, b, 0, 0.86, 0), s(0.11, b, -0.22, 1.08, 0), s(0.11, b, 0.22, 1.08, 0), s(0.06, 0xffc4cf, -0.22, 1.08, 0.08), s(0.06, 0xffc4cf, 0.22, 1.08, 0.08), s(0.12, cream, 0, 0.8, 0.22), s(0.05, ink, 0, 0.84, 0.32), s(0.04, ink, -0.1, 0.92, 0.24), s(0.04, ink, 0.1, 0.92, 0.24), s(0.12, b, -0.38, 0.45, 0.08), s(0.12, b, 0.38, 0.45, 0.08), s(0.13, b, -0.2, 0.1, 0.12), s(0.13, b, 0.2, 0.1, 0.12), paint(new BoxGeometry(0.34, 0.07, 0.05), 0xe8553d, at(0, 0.64, 0.25)), paint(new BoxGeometry(0.14, 0.14, 0.04), 0xffffff, at(0.14, 0.34, 0.45)), paint(new BoxGeometry(0.05, 0.1, 0.045), 0xe8553d, at(0.14, 0.34, 0.46))]);
  },
  bird: () => merge([paint(new SphereGeometry(0.32, 10, 8), 0xffd166, at(0, 0.38, 0)), paint(new SphereGeometry(0.2, 10, 8), 0xffd166, at(0.22, 0.68, 0)), paint(new ConeGeometry(0.07, 0.2, 5), 0xff8a3d, at(0.45, 0.66, 0, 0, 0, -Math.PI / 2)), paint(new SphereGeometry(0.04, 6, 4), 0x2d2140, at(0.34, 0.74, 0.1)), paint(new SphereGeometry(0.04, 6, 4), 0x2d2140, at(0.34, 0.74, -0.1)), paint(new BoxGeometry(0.34, 0.06, 0.18), 0xffb347, at(-0.05, 0.42, 0.3)), paint(new BoxGeometry(0.34, 0.06, 0.18), 0xffb347, at(-0.05, 0.42, -0.3)), paint(new ConeGeometry(0.1, 0.3, 4), 0xffb347, at(-0.42, 0.4, 0, 0, 0, Math.PI / 2))]),
  carrot: () => merge([paint(new ConeGeometry(0.2, 0.8, 8), 0xff8a3d, at(0, 0.4, 0, Math.PI, 0, 0)), paint(new ConeGeometry(0.08, 0.3, 5), 0x6bbf4a, at(-0.04, 0.92, 0)), paint(new ConeGeometry(0.08, 0.3, 5), 0x8fd35a, at(0.05, 0.9, 0.03))]),
  bandage: () => plasterUp(),
  plaster: () => plasterUp(),
  bowl: () => merge([paint(new CylinderGeometry(0.46, 0.3, 0.3, 14), 0x6ec6ff, at(0, 0.15, 0)), paint(new CylinderGeometry(0.4, 0.4, 0.04, 14), 0xf3d9a8, at(0, 0.3, 0)), paint(new TorusGeometry(0.44, 0.04, 6, 14), 0xffffff, at(0, 0.3, 0, Math.PI / 2, 0, 0))]),
  weight: () => merge([paint(new BoxGeometry(0.9, 0.16, 0.7), 0x9be0d6, at(0, 0.08, 0)), paint(new CylinderGeometry(0.1, 0.12, 0.5, 8), 0xffffff, at(0, 0.4, -0.2)), paint(new CylinderGeometry(0.32, 0.32, 0.1, 18), 0xffffff, at(0, 0.8, -0.2, Math.PI / 2, 0, 0)), paint(new BoxGeometry(0.05, 0.26, 0.05), 0xe8553d, at(0.06, 0.82, -0.12, 0, 0, -0.7))]),
  plant: () => {
    const g = 0x6bbf4a;
    const leaf = (a: number, y: number, tilt: number) => paint(new SphereGeometry(0.2, 8, 6), a % 2 ? g : 0x8fd35a, at(Math.cos(a) * 0.22, y, Math.sin(a) * 0.22, 0, -a, tilt).scale({ x: 1.9, y: 0.35, z: 1 } as never));
    return merge([paint(new CylinderGeometry(0.34, 0.26, 0.4, 12), 0xe8956b, at(0, 0.2, 0)), paint(new TorusGeometry(0.32, 0.05, 6, 12), 0xd97b52, at(0, 0.4, 0, Math.PI / 2, 0, 0)), paint(new CylinderGeometry(0.04, 0.05, 0.5, 6), g, at(0, 0.62, 0)), ...[0, 1, 2, 3, 4].map((k) => leaf(k * 1.256, 0.72 + (k % 2) * 0.12, 0.5)), paint(new SphereGeometry(0.12, 8, 6), 0xff8fb1, at(0, 1.0, 0))]);
  },
  cactus: () => {
    const g = 0x4fae5b;
    return merge([paint(new CylinderGeometry(0.34, 0.26, 0.4, 12), 0xe8956b, at(0, 0.2, 0)), paint(new CylinderGeometry(0.2, 0.22, 0.8, 10), g, at(0, 0.8, 0)), paint(new SphereGeometry(0.2, 10, 8), g, at(0, 1.2, 0)), paint(new CylinderGeometry(0.08, 0.08, 0.3, 8), g, at(0.3, 0.8, 0, 0, 0, Math.PI / 2)), paint(new CylinderGeometry(0.08, 0.08, 0.34, 8), g, at(0.44, 0.95, 0)), paint(new SphereGeometry(0.08, 6, 5), g, at(0.44, 1.12, 0)), paint(new CylinderGeometry(0.08, 0.08, 0.26, 8), g, at(-0.3, 0.7, 0, 0, 0, Math.PI / 2)), paint(new CylinderGeometry(0.08, 0.08, 0.3, 8), g, at(-0.42, 0.82, 0)), paint(new SphereGeometry(0.08, 6, 5), g, at(-0.42, 0.97, 0)), paint(new SphereGeometry(0.09, 6, 5), 0xff8fb1, at(0, 1.4, 0)), ...[[-0.1, 0.9], [0.1, 0.7], [0, 1.1]].map(([x, y]) => paint(new SphereGeometry(0.025, 4, 3), 0xfff3d6, at(x!, y!, 0.21)))]);
  },
  robot: () => {
    const b = 0x8aa9c9;
    return merge([paint(new BoxGeometry(0.62, 0.55, 0.45), b, at(0, 0.5, 0)), paint(new BoxGeometry(0.46, 0.38, 0.4), 0xc9d8e8, at(0, 1.0, 0)), paint(new SphereGeometry(0.07, 6, 5), 0xffd166, at(-0.1, 1.04, 0.2)), paint(new SphereGeometry(0.07, 6, 5), 0xffd166, at(0.1, 1.04, 0.2)), paint(new BoxGeometry(0.2, 0.05, 0.04), 0xe8553d, at(0, 0.92, 0.21)), paint(new CylinderGeometry(0.025, 0.025, 0.3, 5), 0x4a3a5a, at(0, 1.35, 0)), paint(new SphereGeometry(0.07, 6, 5), 0xe8553d, at(0, 1.52, 0)), paint(new BoxGeometry(0.14, 0.4, 0.14), b, at(-0.4, 0.5, 0)), paint(new BoxGeometry(0.14, 0.4, 0.14), b, at(0.4, 0.5, 0)), paint(new CylinderGeometry(0.17, 0.17, 0.12, 12), 0x2d2140, at(-0.22, 0.17, 0.0, 0, 0, Math.PI / 2).multiply(at(0, 0, 0, 0, 0, 0))), paint(new CylinderGeometry(0.17, 0.17, 0.12, 12), 0x2d2140, at(0.22, 0.17, 0, 0, 0, Math.PI / 2)), paint(new CylinderGeometry(0.2, 0.2, 0.1, 10), 0xffd166, at(0, 0.55, 0.24, Math.PI / 2, 0, 0))]);
  },
  drop: () => merge([paint(new SphereGeometry(0.3, 10, 8), 0x4aa8ff, at(0, 0.3, 0)), paint(new ConeGeometry(0.22, 0.4, 10), 0x4aa8ff, at(0, 0.68, 0))]),
  box: () => merge([paint(new BoxGeometry(0.7, 0.6, 0.7), 0xc98a4b, at(0, 0.3, 0)), paint(new BoxGeometry(0.72, 0.1, 0.2), 0xe8b04a, at(0, 0.5, 0))]),
  glove: () => gloveGeo(),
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
  set: () => merge([paint(new BoxGeometry(0.9, 0.12, 0.9), 0x9b6633, at(0, 0.06, 0)), paint(new BoxGeometry(0.8, 0.06, 0.8), 0xfff1d6, at(0, 0.14, 0)), paint(new BoxGeometry(0.4, 0.07, 0.4), 0x8a5a2b, at(-0.2, 0.17, -0.2)), paint(new BoxGeometry(0.4, 0.07, 0.4), 0x8a5a2b, at(0.2, 0.17, 0.2)), paint(new CylinderGeometry(0.12, 0.16, 0.5, 8), 0xffd166, at(0, 0.45, 0))]),
  board: () => merge([paint(new BoxGeometry(0.95, 0.12, 0.95), 0x9b6633, at(0, 0.06, 0)), ...[[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].map(([x, z], i) => paint(new BoxGeometry(0.46, 0.04, 0.46), i === 0 || i === 3 ? 0x8a5a2b : 0xfff1d6, at(x, 0.14, z)))]),
  ribbon: () => paint(new BoxGeometry(0.8, 0.08, 0.3), 0xe8553d, at(0, 0.04, 0)),
};
export const WORLD_TOKENS = new Set([...CHESS, ...CHESS.map((p) => `${p}-b`), ...Object.keys(THING)]);
/** A wall clock facing the camera showing h:m (token "clock:H:M"): the card of a time IS the time. */
function clockFace(h: number, m: number): BufferGeometry {
  const a = (turn: number) => -turn * Math.PI * 2;
  const hand = (len: number, w: number, turn: number, c: number) => paint(new BoxGeometry(w, len, 0.06), c, at(-(len / 2) * Math.sin(a(turn)), 0.5 + (len / 2) * Math.cos(a(turn)), 0.12, 0, 0, a(turn)));
  return merge([paint(new CylinderGeometry(0.5, 0.5, 0.14, 24), 0xffffff, at(0, 0.5, 0, Math.PI / 2, 0, 0)), paint(new TorusGeometry(0.5, 0.05, 6, 24), 0xe8553d, at(0, 0.5, 0.05)), hand(0.3, 0.12, ((h % 12) + m / 60) / 12, 0x2d2140), hand(0.44, 0.085, m / 60, 0x4aa8ff), ...[0, 1, 2, 3].map((k) => paint(new BoxGeometry(k % 2 ? 0.1 : 0.06, k % 2 ? 0.06 : 0.1, 0.05), 0x2d2140, at(k === 0 ? 0 : k === 2 ? 0 : (k === 1 ? 0.4 : -0.4), k === 0 ? 0.88 : k === 2 ? 0.12 : 0.5, 0.1))), paint(new SphereGeometry(0.05, 6, 4), 0x2d2140, at(0, 0.5, 0.14))]);
}
/** A rug of cols x rows square tiles, flat on the floor, tiles in two soft colours: a rug drawn by its true size (token "mat:C:R"). */
function matGeo(cols: number, rows: number): BufferGeometry {
  const t = 0.12;
  const parts: BufferGeometry[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) parts.push(paint(new BoxGeometry(t * 0.94, 0.05, t * 0.94), (r + c) % 2 ? 0x8fd9d0 : 0xffe08a, at((c - (cols - 1) / 2) * t, 0.025, (r - (rows - 1) / 2) * t)));
  return merge(parts);
}
export function worldToken(name: string): BufferGeometry | null {
  const pc = /^plaster:([a-z]+)$/.exec(name);
  if (pc) return pc[1] === 'dots' ? plasterUp(0xf2b88a, 'dots') : pc[1] === 'stripes' ? plasterUp(0xfff0e0, 'stripes') : plasterUp(PLASTER_COLOUR[pc[1]!] ?? 0xf2b88a);
  const mt = /^mat:(\d+):(\d+)$/.exec(name);
  if (mt) return matGeo(Number(mt[1]), Number(mt[2]));
  const ck = /^clock:(\d+):(\d+)$/.exec(name);
  if (ck) return clockFace(Number(ck[1]), Number(ck[2]));
  const ch = chessToken(name);
  if (ch) return ch;
  return THING[name]?.() ?? null;
}
