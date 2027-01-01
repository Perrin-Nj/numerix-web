// The counted things and holders of the histoires (Histoires d'Afrique) world as low-poly vertex-coloured geometry, each about 0.8 tall standing on y=0.
// A token name is "kind" or "kind/colour" ("gourd/red"): the colour repaints the main part so two groups of one object read as two groups.
import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, Matrix4, OctahedronGeometry, Quaternion, Euler, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { merge, paint } from '../../gl3d/geo';

export const COL: Record<string, number> = { red: 0xd9402e, yellow: 0xf2c230, blue: 0x2f6fd0, green: 0x2f9a54, orange: 0xf28a1e, pink: 0xe86a9a, purple: 0x7a4fb5, white: 0xf7f1e3, black: 0x2b2118, brown: 0x8a5a3c, sand: 0xe6c88f, teal: 0x1fa39a };
const SKIN = [0x7a4a2e, 0x5c3420, 0x9a6440, 0x6b3f28];
const INK = 0x2b2118;
const WOOD = 0x9b6633;

/** place geometry g, coloured hex, at (x,y,z), scaled (sx,sy,sz), rotated (rx,ry,rz) */
const T = (g: BufferGeometry, hex: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) =>
  paint(g, hex, new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(sx, sy, sz)));
const ball = (r: number, hex: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => T(new SphereGeometry(r, 10, 8), hex, x, y, z, sx, sy, sz);
const box = (w: number, h: number, d: number, hex: number, x = 0, y = 0, z = 0, ry = 0) => T(new BoxGeometry(w, h, d), hex, x, y, z, 1, 1, 1, 0, ry, 0);
const cyl = (rt: number, rb: number, h: number, hex: number, x = 0, y = 0, z = 0, seg = 10) => T(new CylinderGeometry(rt, rb, h, seg), hex, x, y, z);

const colOf = (c: string | undefined, d: number) => (c ? COL[c] ?? d : d);
const person = (cloth: number, skin: number, small = 1, wrap = 0): BufferGeometry =>
  merge([cyl(0.14 * small, 0.3 * small, 0.6 * small, cloth, 0, 0.3 * small, 0), ball(0.2 * small, skin, 0, 0.78 * small, 0), ...(wrap ? [T(new SphereGeometry(0.21 * small, 8, 5, 0, Math.PI * 2, 0, 1.2), wrap, 0, 0.82 * small, 0)] : []), ball(0.04 * small, INK, 0.07 * small, 0.8 * small, 0.17 * small), ball(0.04 * small, INK, -0.07 * small, 0.8 * small, 0.17 * small)]);
const basketGeo = (w: number, h: number, c: number, c2: number) => merge([cyl(0.5 * w, 0.36 * w, h, c, 0, h / 2, 0, 14), T(new TorusGeometry(0.5 * w, 0.035, 5, 16), c2, 0, h, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.43 * w, 0.03, 5, 16), c2, 0, h * 0.55, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.4 * w, 0.03, 5, 16), c2, 0, h * 0.2, 0, 1, 1, 1, Math.PI / 2)]);
const bananaBit = (x: number, z: number, c: number) => merge([T(new CylinderGeometry(0.07, 0.07, 0.36, 6), c, x - 0.08, 0.3, z, 1, 1, 1, 0, 0, 0.55), T(new CylinderGeometry(0.07, 0.07, 0.36, 6), c, x + 0.08, 0.3, z, 1, 1, 1, 0, 0, -0.55), ball(0.045, 0x5a3b1c, x - 0.19, 0.44, z), ball(0.045, 0x5a3b1c, x + 0.19, 0.44, z)]);
const diamond = (c: number, c2: number) => merge([T(new OctahedronGeometry(0.4, 0), c, 0, 0.4, 0, 1, 1, 0.22, 0, 0, 0), T(new OctahedronGeometry(0.2, 0), c2, 0, 0.4, 0.08, 1, 1, 0.2)]);

const PIPS: number[][][] = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
const die = (n: number, c?: string) => merge([box(0.66, 0.66, 0.66, colOf(c, 0xd9402e), 0, 0.33), ...PIPS[n]!.map(([x, z]) => ball(0.07, 0xffffff, x! * 0.18, 0.67, z! * 0.18, 1, 0.5, 1))]);
/** tokens by kind: (colour) => geometry */
const KIND: Record<string, (c?: string) => BufferGeometry> = {
  drum: (c) => merge([cyl(0.3, 0.2, 0.7, colOf(c, 0x8a4b2a), 0, 0.42, 0), T(new CylinderGeometry(0.31, 0.31, 0.05, 14), 0xf1e0c0, 0, 0.78, 0), T(new TorusGeometry(0.31, 0.03, 5, 14), 0xe8b04a, 0, 0.76, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.25, 0.03, 5, 14), 0xe8b04a, 0, 0.3, 0, 1, 1, 1, Math.PI / 2), cyl(0.2, 0.17, 0.12, 0x5a3b1c, 0, 0.06, 0)]),
  'drum-big': (c) => merge([cyl(0.5, 0.34, 1.1, colOf(c, 0x8a4b2a), 0, 0.65, 0, 16), T(new CylinderGeometry(0.52, 0.52, 0.07, 16), 0xf1e0c0, 0, 1.22, 0), T(new TorusGeometry(0.52, 0.045, 5, 16), 0xe8b04a, 0, 1.2, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.42, 0.04, 5, 16), 0xe8b04a, 0, 0.5, 0, 1, 1, 1, Math.PI / 2), cyl(0.34, 0.3, 0.1, 0x5a3b1c, 0, 0.05, 0)]),
  'drum-small': (c) => merge([cyl(0.3, 0.22, 0.55, colOf(c, 0xc97a2e), 0, 0.32, 0, 14), T(new CylinderGeometry(0.31, 0.31, 0.05, 14), 0xf1e0c0, 0, 0.6, 0), T(new TorusGeometry(0.31, 0.03, 5, 14), 0xe8b04a, 0, 0.58, 0, 1, 1, 1, Math.PI / 2), cyl(0.22, 0.2, 0.08, 0x5a3b1c, 0, 0.04, 0)]),
  talk: (c) => merge([T(new CylinderGeometry(0.52, 0.2, 0.55, 14), colOf(c, 0xa5602e), 0, 0.28, 0), T(new CylinderGeometry(0.2, 0.52, 0.55, 14), colOf(c, 0xa5602e), 0, 0.82, 0), T(new CylinderGeometry(0.54, 0.54, 0.05, 14), 0xf1e0c0, 0, 1.12, 0), T(new CylinderGeometry(0.54, 0.54, 0.05, 14), 0xf1e0c0, 0, 0.03, 0), T(new TorusGeometry(0.22, 0.04, 5, 12), 0xe8b04a, 0, 0.55, 0, 1, 1, 1, Math.PI / 2)]),
  beat: (c) => merge([cyl(0.26, 0.26, 0.08, colOf(c, 0xffd166), 0, 0.06, 0, 14), cyl(0.14, 0.14, 0.1, 0xb8461f, 0, 0.1, 0, 10)]),
  gourd: (c) => merge([ball(0.32, colOf(c, 0xe0a030), 0, 0.32, 0, 1, 0.95, 1), cyl(0.09, 0.15, 0.3, colOf(c, 0xe0a030), 0, 0.72, 0, 8), ball(0.08, 0x5a3b1c, 0, 0.9, 0), T(new TorusGeometry(0.31, 0.03, 5, 14), 0xfff3d6, 0, 0.3, 0, 1, 1, 1, Math.PI / 2)]),
  dancer: (c) => person(colOf(c, 0xe8553d), SKIN[0]!, 1, 0xf2c230),
  child: (c) => person(colOf(c, 0x2f6fd0), SKIN[1]!, 0.85, colOf(c, 0x2f6fd0) === 0x2f6fd0 ? 0xffd166 : 0),
  elder: (c) => person(colOf(c, 0x2f9a54), SKIN[2]!, 1, 0xf7f1e3),
  chair: (c) => merge([box(0.62, 0.1, 0.6, colOf(c, 0x2f6fd0), 0, 0.42), box(0.62, 0.5, 0.08, colOf(c, 0x2f6fd0), 0, 0.72, -0.26), ...[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map(([x, z]) => box(0.07, 0.4, 0.07, 0x5a3b1c, x, 0.2, z))]),
  kora: () => merge([T(new SphereGeometry(0.4, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xb8732e, 0, 0.1, 0, 1, 1.1, 1, Math.PI), cyl(0.04, 0.04, 1.0, 0x8a5a2b, 0, 0.55, 0), ...[-0.1, 0, 0.1].map((x) => box(0.012, 0.9, 0.012, 0xfff3d6, x, 0.55, 0.12)), T(new CylinderGeometry(0.36, 0.36, 0.04, 12), 0xf1e0c0, 0, 0.12, 0)]),
  balafon: () => merge([box(0.95, 0.07, 0.4, 0x8a5a2b, 0, 0.3), box(0.07, 0.3, 0.4, 0x5a3b1c, -0.42, 0.15), box(0.07, 0.3, 0.4, 0x5a3b1c, 0.42, 0.15), ...[0, 1, 2, 3, 4].map((k) => box(0.14, 0.05, 0.36 - k * 0.03, k % 2 ? 0xe8b04a : 0xc9843a, -0.36 + k * 0.18, 0.37)), ...[0, 1, 2, 3, 4].map((k) => cyl(0.06, 0.06, 0.2 - k * 0.02, 0xb8461f, -0.36 + k * 0.18, 0.14, 0.04, 6))]),
  card: () => merge([box(0.62, 0.05, 0.86, 0xfff3d6, 0, 0.03), T(new SphereGeometry(0.16, 6, 5), 0xe8553d, 0, 0.07, 0, 1, 0.2, 1), T(new ConeGeometry(0.1, 0.2, 4), 0x2f9a54, 0, 0.07, 0.2, 1, 0.3, 1)]),
  cardb: () => merge([box(0.62, 0.05, 0.86, 0x2f6fd0, 0, 0.03), box(0.5, 0.02, 0.74, 0xf2c230, 0, 0.055), T(new OctahedronGeometry(0.17, 0), 0x2f6fd0, 0, 0.07, 0, 1, 0.25, 1)]),
  parrot: () => merge([ball(0.25, 0x9aa3ad, 0, 0.4, 0, 1, 1.15, 0.9), ball(0.16, 0xb4bcc4, 0.1, 0.72, 0), T(new ConeGeometry(0.06, 0.14, 5), 0x2b2118, 0.26, 0.7, 0, 1, 1, 1, 0, 0, -1.57), ball(0.035, INK, 0.2, 0.76, 0.1), T(new ConeGeometry(0.1, 0.4, 5), 0xd9402e, -0.25, 0.22, 0, 1, 1, 1, 0, 0, 1.2), box(0.05, 0.3, 0.5, 0x8a939c, -0.02, 0.45, 0)]),
  bowl: () => merge([T(new SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xffffff, 0, 0.5, 0, 1, 1, 1), T(new TorusGeometry(0.4, 0.035, 5, 16), 0x2f6fd0, 0, 0.5, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.3, 0.03, 5, 16), 0x2f6fd0, 0, 0.3, 0, 1, 1, 1, Math.PI / 2), cyl(0.14, 0.17, 0.1, 0x2f6fd0, 0, 0.05, 0)]),
  flower: () => merge([cyl(0.025, 0.025, 0.5, 0x2f9a54, 0, 0.25, 0, 5), ...[0, 1, 2, 3, 4].map((k) => ball(0.17, 0xd9302e, Math.cos((k * 2 * Math.PI) / 5) * 0.16, 0.55, Math.sin((k * 2 * Math.PI) / 5) * 0.16, 1, 0.35, 1)), ball(0.07, 0xf2c230, 0, 0.6, 0), T(new CylinderGeometry(0.015, 0.015, 0.2, 4), 0xf2c230, 0, 0.7, 0)]),
  fish: () => merge([ball(0.32, 0x8fb4d0, 0, 0.3, 0, 1.4, 0.8, 0.5), T(new ConeGeometry(0.2, 0.34, 4), 0x5f8fb0, -0.46, 0.3, 0, 1, 1, 0.3, 0, 0, 1.57), ball(0.05, INK, 0.28, 0.36, 0.14), ball(0.2, 0xe6f1f8, 0.05, 0.22, 0, 1.3, 0.5, 0.5)]),
  canoe: (c) => merge([T(new SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), colOf(c, 0xd9402e), 0, 0.42, 0, 1.15, 0.8, 0.5, Math.PI), box(1.1, 0.04, 0.28, 0x8a5a2b, 0, 0.26), box(0.9, 0.04, 0.05, 0xf2c230, 0, 0.42, 0.24), box(0.9, 0.04, 0.05, 0xf2c230, 0, 0.42, -0.24)]),
  bead: (c) => merge([ball(0.22, colOf(c, 0xe86a9a), 0, 0.22, 0), T(new TorusGeometry(0.22, 0.02, 4, 10), 0xfff3d6, 0, 0.22, 0)]),
  mango: () => merge([ball(0.28, 0xf28a1e, 0, 0.3, 0, 1.1, 1, 0.9), ball(0.2, 0xd9402e, 0.06, 0.34, 0.1, 1, 1, 0.5), T(new ConeGeometry(0.08, 0.2, 4), 0x2f9a54, 0.05, 0.62, 0, 1, 1, 0.4, 0, 0, -0.6)]),
  orange: () => merge([ball(0.3, 0xf59a1e, 0, 0.3, 0), ball(0.06, 0x2f9a54, 0, 0.6, 0)]),
  pine: () => merge([ball(0.3, 0xe0a82e, 0, 0.36, 0, 0.9, 1.25, 0.9), ...[0, 1, 2, 3, 4].map((k) => T(new ConeGeometry(0.07, 0.4, 4), 0x2f9a54, Math.cos(k * 1.26) * 0.08, 0.86, Math.sin(k * 1.26) * 0.08, 1, 1, 1, Math.sin(k * 1.26) * 0.5, 0, -Math.cos(k * 1.26) * 0.5))]),
  banana: () => bananaBit(0, 0, 0xf2c230),
  bananas: () => merge([bananaBit(-0.18, 0, 0xf2c230), bananaBit(0.18, 0.04, 0xf5d142), T(new TorusGeometry(0.34, 0.025, 4, 12, Math.PI), 0x8a5a2b, 0, 0.62, 0)]),
  plantain: () => merge([T(new CylinderGeometry(0.1, 0.09, 0.62, 7), 0x8bbf3a, -0.08, 0.34, 0, 1, 1, 1, 0, 0, 0.25), T(new CylinderGeometry(0.1, 0.09, 0.4, 7), 0xb4cf3e, 0.12, 0.46, 0, 1, 1, 1, 0, 0, -0.35), ball(0.05, 0x5a3b1c, -0.18, 0.66, 0)]),
  date: (c) => merge([ball(0.17, colOf(c, 0x6b3a1f), 0, 0.17, 0, 0.8, 1.2, 0.8), ball(0.05, 0xc98a4b, 0.04, 0.3, 0.06)]),
  seed: (c) => merge([ball(0.17, colOf(c, 0xb08a4a), 0, 0.1, 0, 1.2, 0.6, 0.8), ball(0.05, 0xffffff, -0.02, 0.17, 0.05)]),
  sack: (c) => merge([ball(0.38, colOf(c, 0xd2b27a), 0, 0.34, 0, 1, 0.95, 0.9), cyl(0.12, 0.2, 0.2, colOf(c, 0xd2b27a), 0, 0.72, 0, 8), T(new TorusGeometry(0.13, 0.03, 5, 10), 0x8a5a2b, 0, 0.64, 0, 1, 1, 1, Math.PI / 2), box(0.3, 0.14, 0.04, 0xfff3d6, 0, 0.36, 0.34)]),
  wrap: (c) => merge([box(0.8, 0.14, 0.58, colOf(c, 0xd9402e), 0, 0.07), box(0.82, 0.04, 0.12, 0xf2c230, 0, 0.16, 0.12), box(0.82, 0.04, 0.12, 0x2b2118, 0, 0.16, -0.12), box(0.64, 0.12, 0.44, colOf(c, 0xd9402e) ^ 0x202020, 0, 0.2)]),
  tagine: () => merge([cyl(0.5, 0.5, 0.1, 0xc9602e, 0, 0.05, 0, 14), T(new ConeGeometry(0.4, 0.62, 14), 0xd9703a, 0, 0.42, 0), ball(0.07, 0x2f6fd0, 0, 0.76, 0), T(new TorusGeometry(0.28, 0.025, 4, 14), 0x2f6fd0, 0, 0.2, 0, 1, 1, 1, Math.PI / 2)]),
  rack: () => merge([box(0.9, 0.06, 0.6, 0x9b6633, 0, 0.3), ...[[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].map(([x, z]) => box(0.06, 0.3, 0.06, 0x5a3b1c, x, 0.15, z)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ball(0.07, 0x4a2a14, -0.32 + (k % 4) * 0.21, 0.37, k < 4 ? -0.13 : 0.13, 1, 0.7, 1))]),
  brick: () => merge([box(0.9, 0.34, 0.48, 0xb8723a, 0, 0.17), box(0.9, 0.04, 0.48, 0xd49058, 0, 0.35)]),
  diamond: (c) => diamond(colOf(c, 0xd9402e), 0xf7f1e3),
  tile: (c) => merge([box(0.8, 0.1, 0.8, 0xf7f1e3, 0, 0.05), box(0.66, 0.04, 0.66, colOf(c, 0x2f6fd0), 0, 0.11), T(new OctahedronGeometry(0.22, 0), 0xf2c230, 0, 0.14, 0, 1, 0.15, 1)]),
  kente: (c) => merge([box(0.86, 0.1, 0.86, colOf(c, 0xf2c230), 0, 0.05), box(0.86, 0.12, 0.14, 0x2b2118, 0, 0.06, 0.3), box(0.14, 0.12, 0.86, 0x2f9a54, 0.3, 0.06, 0, 0)]),
  foot: () => merge([ball(0.2, 0x7a5a38, 0, 0.04, -0.1, 0.9, 0.22, 1.5), ...[-0.15, -0.05, 0.05, 0.15].map((x, i) => ball(0.055, 0x7a5a38, x, 0.05, 0.3 - Math.abs(i - 1.5) * 0.05, 1, 0.3, 1))]),
  post: () => merge([cyl(0.05, 0.05, 1.2, 0x8a5a2b, 0, 0.6, 0, 6), box(0.7, 0.34, 0.06, 0xf7f1e3, 0, 1.05, 0.04), box(0.7, 0.05, 0.07, 0xd9402e, 0, 0.9, 0.04), box(0.7, 0.05, 0.07, 0xd9402e, 0, 1.2, 0.04)]),
  zellige: (c) => merge([box(0.8, 0.1, 0.8, colOf(c, 0x2f6fd0), 0, 0.05), T(new OctahedronGeometry(0.34, 0), 0xf7f1e3, 0, 0.12, 0, 1, 0.12, 1), T(new OctahedronGeometry(0.16, 0), 0xf2c230, 0, 0.15, 0, 1, 0.12, 1)]),
  box: () => merge([box(0.7, 0.55, 0.6, 0xc9a25e, 0, 0.28), box(0.18, 0.56, 0.62, 0xe8dcc0, 0, 0.28), box(0.4, 0.04, 0.62, 0x8a5a2b, 0.2, 0.56)]),
  corn: () => merge([T(new CylinderGeometry(0.1, 0.13, 0.62, 8), 0xf2c230, 0, 0.36, 0, 1, 1, 1, 0, 0, 0.3), T(new ConeGeometry(0.14, 0.4, 6), 0x5aa03a, -0.02, 0.3, 0.05, 1, 1, 1, 0, 0, 0.3)]),
  coin: (c) => merge([cyl(0.3, 0.3, 0.07, colOf(c, 0xf2b705), 0, 0.05, 0, 16), cyl(0.2, 0.2, 0.09, (colOf(c, 0xf2b705) & 0xfefefe) >> 1, 0, 0.06, 0, 12)]),
  cup: (c) => merge([cyl(0.22, 0.16, 0.36, colOf(c, 0x2f9a54), 0, 0.2, 0, 10), cyl(0.2, 0.2, 0.04, 0xfff3d6, 0, 0.39, 0, 10)]),
  clothS: (c) => merge([box(0.8, 0.08, 0.8, colOf(c, 0xd9402e), 0, 0.04), ...[-0.24, 0, 0.24].map((x) => box(0.1, 0.09, 0.8, 0xfff3d6, x, 0.045))]),
  clothD: (c) => merge([box(0.8, 0.08, 0.8, colOf(c, 0xd9402e), 0, 0.04), ...[[-0.2, -0.2], [0.2, -0.2], [0, 0], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => T(new SphereGeometry(0.09, 6, 4), 0xfff3d6, x!, 0.09, z!, 1, 0.4, 1))]),
  die1: (c) => die(1, c), die2: (c) => die(2, c), die3: (c) => die(3, c), die4: (c) => die(4, c), die5: (c) => die(5, c), die6: (c) => die(6, c),
  stand: (c) => merge([box(0.9, 0.08, 0.55, 0xb8873a, 0, 0.42), ...[[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]].map(([x, z]) => cyl(0.03, 0.03, 0.8, 0x6b4423, x!, 0.4, z!, 5)), box(0.98, 0.05, 0.7, colOf(c, 0xd9402e), 0, 0.82), box(0.3, 0.05, 0.7, 0xf7f1e3, 0.2, 0.83)]),
  // holders and decor
  basket: (c) => basketGeo(1.5, 0.5, colOf(c, 0xc9843a), 0x8a5a2b),
  tray: () => merge([box(2.9, 0.08, 1.3, 0xb8873a, 0, 0.04), box(2.9, 0.16, 0.06, 0x8a5a2b, 0, 0.1, 0.65), box(2.9, 0.16, 0.06, 0x8a5a2b, 0, 0.1, -0.65), box(0.06, 0.16, 1.3, 0x8a5a2b, 1.45, 0.1), box(0.06, 0.16, 1.3, 0x8a5a2b, -1.45, 0.1)]),
  crate: () => merge([box(2.9, 0.1, 1.3, 0xc9843a, 0, 0.05), box(2.9, 0.34, 0.07, 0xb8732e, 0, 0.2, 0.65), box(2.9, 0.34, 0.07, 0xb8732e, 0, 0.2, -0.65), box(0.07, 0.34, 1.3, 0xb8732e, 1.45, 0.2), box(0.07, 0.34, 1.3, 0xb8732e, -1.45, 0.2)]),
  net: () => merge([T(new TorusGeometry(1.45, 0.04, 5, 24), 0x2f9a54, 0, 0.05, 0, 1, 0.45, 1, Math.PI / 2), T(new TorusGeometry(0.9, 0.025, 4, 18), 0xfff3d6, 0, 0.03, 0, 1, 0.45, 1, Math.PI / 2)]),
  mat: (c) => merge([box(3, 0.05, 2, colOf(c, 0xd9402e), 0, 0.025), box(3, 0.06, 0.18, 0xf2c230, 0, 0.03, 0.7), box(3, 0.06, 0.18, 0xf2c230, 0, 0.03, -0.7), box(2.4, 0.06, 0.1, 0x2b2118, 0, 0.035, 0)]),
  shelf: (c) => merge([box(9, 0.14, 1.1, colOf(c, 0x9b6633), 0, 0.07), box(0.18, 0.7, 1.1, 0x5a3b1c, -4.4, 0.35), box(0.18, 0.7, 1.1, 0x5a3b1c, 4.4, 0.35)]),
  fire: () => merge([...[0, 1, 2, 3, 4, 5].map((k) => T(new CylinderGeometry(0.07, 0.07, 0.9, 6), 0x5a3b1c, Math.cos(k * 1.05) * 0.3, 0.1, Math.sin(k * 1.05) * 0.3, 1, 1, 1, Math.sin(k * 1.05) * 1.2, 0, Math.cos(k * 1.05) * 1.2)), T(new ConeGeometry(0.4, 1.1, 7), 0xf28a1e, 0, 0.6, 0), T(new ConeGeometry(0.24, 0.8, 7), 0xffd23a, 0, 0.5, 0), T(new ConeGeometry(0.1, 0.5, 6), 0xfff3b0, 0, 0.42, 0)]),
  jar: () => merge([ball(0.5, 0xc9602e, 0, 0.5, 0, 1, 1.05, 1), cyl(0.22, 0.3, 0.3, 0xc9602e, 0, 1.12, 0), T(new TorusGeometry(0.24, 0.04, 5, 12), 0xb8461f, 0, 1.27, 0, 1, 1, 1, Math.PI / 2), T(new TorusGeometry(0.49, 0.03, 4, 14), 0xf2c230, 0, 0.6, 0, 1, 1, 1, Math.PI / 2)]),
  stall: (c) => merge([...[[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].map(([x, z]) => cyl(0.05, 0.05, 1.7, 0x6b4423, x, 0.85, z, 6)), box(2.8, 0.1, 1.4, 0xb8873a, 0, 0.7), ...[0, 1, 2, 3, 4, 5].map((k) => box(0.47, 0.06, 1.8, k % 2 ? 0xf7f1e3 : colOf(c, 0xd9402e), -1.17 + k * 0.47, 1.78 - 0.0, 0))]),
  tree: () => merge([T(new CylinderGeometry(0.35, 0.55, 2.2, 8), 0x7a5a3a, 0, 1.1, 0), ...[0, 1, 2, 3, 4, 5].map((k) => ball(0.85, 0x4f8a3a, Math.cos(k * 1.05) * 1.1, 2.9 + (k % 2) * 0.25, Math.sin(k * 1.05) * 1.1, 1, 0.8, 1)), ball(1.1, 0x5f9a44, 0, 3.2, 0, 1, 0.8, 1)]),
  baobab: () => merge([T(new CylinderGeometry(0.75, 1.05, 2.8, 10), 0x8a6a4a, 0, 1.4, 0), ...[0, 1, 2, 3, 4].map((k) => T(new CylinderGeometry(0.1, 0.18, 1.2, 5), 0x8a6a4a, Math.cos(k * 1.26) * 0.55, 3.2, Math.sin(k * 1.26) * 0.55, 1, 1, 1, Math.sin(k * 1.26) * 0.7, 0, -Math.cos(k * 1.26) * 0.7)), ...[0, 1, 2, 3, 4].map((k) => ball(0.75, 0x5f9a44, Math.cos(k * 1.26) * 1.05, 4.0, Math.sin(k * 1.26) * 1.05, 1, 0.7, 1)), ball(0.9, 0x6aa84a, 0, 4.2, 0, 1, 0.7, 1)]),
  river: () => box(14, 0.03, 4.5, 0x4aa3d8, 0, 0.015),
  dock: () => merge([box(5.5, 0.14, 1.6, 0x9b6633, 0, 0.07), ...[0, 1, 2, 3, 4, 5, 6].map((k) => box(0.05, 0.16, 1.6, 0x5a3b1c, -2.5 + k * 0.83, 0.08))]),
  bus: () => merge([box(2.6, 0.9, 1.1, 0xf2c230, 0, 0.7), box(2.6, 0.3, 1.1, 0xd9402e, 0, 0.3), ...[0, 1, 2, 3].map((k) => box(0.4, 0.34, 1.14, 0xcfe8ff, -0.95 + k * 0.62, 0.9)), cyl(0.25, 0.25, 1.2, 0x2b2118, -0.8, 0.22, 0, 10), cyl(0.25, 0.25, 1.2, 0x2b2118, 0.8, 0.22, 0, 10)]),
  goat: () => merge([ball(0.3, 0xe8dcc6, 0, 0.45, 0, 1.4, 0.85, 0.8), ball(0.17, 0xe8dcc6, 0.4, 0.7, 0), T(new ConeGeometry(0.04, 0.18, 4), 0x5a3b1c, 0.38, 0.9, 0.08), T(new ConeGeometry(0.04, 0.18, 4), 0x5a3b1c, 0.38, 0.9, -0.08), ...[[-0.25, -0.12], [-0.25, 0.12], [0.25, -0.12], [0.25, 0.12]].map(([x, z]) => cyl(0.04, 0.04, 0.36, 0x5a3b1c, x, 0.18, z, 5)), ball(0.03, INK, 0.54, 0.74, 0.1)]),
  veg: () => merge([ball(0.28, 0x4f9a3a, 0, 0.28, 0, 1, 0.8, 1), ball(0.2, 0x6bbf4a, 0.12, 0.36, 0.06), ball(0.16, 0xd9402e, -0.15, 0.12, 0.2)]),
  yam: () => merge([ball(0.3, 0x8a6a4a, 0, 0.22, 0, 1.2, 0.75, 0.9), T(new ConeGeometry(0.05, 0.3, 4), 0x2f9a54, 0.1, 0.5, 0)]),
  fountain: () => merge([cyl(1.0, 1.0, 0.3, 0x2f6fd0, 0, 0.15, 0, 16), cyl(0.92, 0.92, 0.32, 0x7ecbf0, 0, 0.17, 0, 16), cyl(0.12, 0.2, 0.9, 0xf7f1e3, 0, 0.7, 0), T(new CylinderGeometry(0.4, 0.2, 0.12, 12), 0xf7f1e3, 0, 1.2, 0), T(new ConeGeometry(0.1, 0.4, 6), 0x7ecbf0, 0, 1.45, 0)]),
  peg: () => merge([cyl(0.07, 0.07, 0.26, 0xf2c230, 0, 0.13, 0, 6), ball(0.09, 0xd9402e, 0, 0.3, 0)]),
  fpost: () => merge([cyl(0.08, 0.1, 0.9, 0x6b4423, 0, 0.45, 0, 6), ball(0.1, 0xb8873a, 0, 0.92, 0)]),
  star: () => merge([T(new OctahedronGeometry(0.36, 0), 0xffd166, 0, 0.5, 0, 1, 1, 0.5), ball(0.1, 0xfff3d6, 0, 0.5, 0.1)]),
};

const cache = new Map<string, BufferGeometry>();
/** A fresh clone of the geometry of token "kind" or "kind/colour"; null when the kind is unknown. */
export function histToken(name: string): BufferGeometry | null {
  const [kind, c] = name.split('/') as [string, string | undefined];
  const f = KIND[kind];
  if (!f) return null;
  let g = cache.get(name);
  if (!g) cache.set(name, (g = f(c)));
  return g.clone();
}
export const HIST_KINDS = Object.keys(KIND);
