// Chess pieces as recognisable low-poly models seen from the side: pawn (round head and collar), rook (crenellated tower), knight (horse head with mane and snout),
// bishop (mitre with a slit), queen (crown of points), king (cross). Two colourways: light (cream) and dark (plum). About 1 to 1.5 units tall, standing on y = 0.
import { BoxGeometry, type BufferGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { at, merge, paint } from './geo';

export const CHESS = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'] as const;
const COLOURS = { light: { body: 0xfff1d6, base: 0xc9a56b, ink: 0x8a5a2b }, dark: { body: 0x5b4a78, base: 0x2d2140, ink: 0x1d1530 } };
const GOLD = 0xffd166;

const lathe = (pts: [number, number][], hex: number) => paint(new LatheGeometry(pts.map(([r, h]) => new Vector2(r, h)), 12), hex, at());
const ball = (r: number, hex: number, x: number, y: number, z = 0, sy = 1) => {
  const g = new SphereGeometry(r, 10, 8);
  g.scale(1, sy, 1);
  return paint(g, hex, at(x, y, z));
};
const box = (w: number, h: number, d: number, hex: number, x: number, y: number, z: number, rz = 0) => paint(new BoxGeometry(w, h, d), hex, at(x, y, z, 0, 0, rz));

function knightHead(hex: number, ink: number): BufferGeometry[] {
  const pts: [number, number][] = [[-0.22, 0.34], [-0.3, 0.62], [-0.22, 0.95], [-0.08, 1.12], [0.0, 1.0], [0.06, 1.14], [0.14, 1.0], [0.4, 0.78], [0.47, 0.64], [0.38, 0.55], [0.2, 0.6], [0.14, 0.5], [0.26, 0.34]];
  const sh = new Shape();
  pts.forEach(([x, y], k) => (k ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  sh.closePath();
  const head = paint(new ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15), hex, at());
  const mane = [0, 1, 2, 3].map((k) => box(0.1, 0.2, 0.34, ink, -0.27 + k * 0.045, 0.66 + k * 0.1, 0, 0.35));
  return [head, ...mane, ball(0.04, 0x1d1530, 0.24, 0.82, 0.15), ball(0.04, 0x1d1530, 0.24, 0.82, -0.15), ball(0.035, ink, 0.45, 0.62, 0.1), ball(0.035, ink, 0.45, 0.62, -0.1)];
}

export function chessPiece(name: string, dark = false): BufferGeometry {
  const { body, base, ink } = dark ? COLOURS.dark : COLOURS.light;
  const foot: [number, number][] = [[0, 0], [0.4, 0], [0.4, 0.1], [0.3, 0.18]];
  const plinth = lathe([...foot, [0.3, 0.2], [0, 0.2]], base);
  switch (name) {
    case 'pawn':
      return merge([plinth, lathe([[0, 0.2], [0.26, 0.2], [0.14, 0.42], [0.2, 0.48], [0.2, 0.52], [0.1, 0.56], [0, 0.56]], body), ball(0.21, body, 0, 0.74), paint(new TorusGeometry(0.17, 0.035, 6, 12), GOLD, at(0, 0.5, 0, Math.PI / 2, 0, 0))]);
    case 'rook':
      return merge([
        plinth,
        lathe([[0, 0.2], [0.3, 0.2], [0.24, 0.62], [0.34, 0.7], [0.34, 0.95], [0, 0.95]], body),
        ...[[0.24, 0], [-0.24, 0], [0, 0.24], [0, -0.24]].map(([x, z]) => box(0.15, 0.2, 0.15, body, x!, 1.05, z!)),
        paint(new TorusGeometry(0.3, 0.035, 6, 12), GOLD, at(0, 0.66, 0, Math.PI / 2, 0, 0)),
      ]);
    case 'knight':
      return merge([plinth, lathe([[0, 0.2], [0.3, 0.2], [0.26, 0.38], [0, 0.38]], body), ...knightHead(body, ink)]);
    case 'bishop':
      return merge([plinth, lathe([[0, 0.2], [0.3, 0.2], [0.14, 0.6], [0.24, 0.66], [0.2, 0.72], [0, 0.72]], body), ball(0.22, body, 0, 0.96, 0, 1.45), ball(0.07, GOLD, 0, 1.3), box(0.26, 0.05, 0.06, ink, 0, 0.98, 0.2, 0.7), paint(new TorusGeometry(0.2, 0.035, 6, 12), GOLD, at(0, 0.64, 0, Math.PI / 2, 0, 0))]);
    case 'queen':
      return merge([
        plinth,
        lathe([[0, 0.2], [0.3, 0.2], [0.16, 0.75], [0.34, 1.0], [0.3, 1.05], [0, 1.05]], body),
        ...Array.from({ length: 6 }, (_, k) => ball(0.07, GOLD, Math.cos((k / 6) * Math.PI * 2) * 0.27, 1.12, Math.sin((k / 6) * Math.PI * 2) * 0.27)),
        ball(0.12, GOLD, 0, 1.22),
        paint(new TorusGeometry(0.2, 0.035, 6, 12), GOLD, at(0, 0.78, 0, Math.PI / 2, 0, 0)),
      ]);
    default: // king
      return merge([
        plinth,
        lathe([[0, 0.2], [0.3, 0.2], [0.16, 0.8], [0.32, 1.0], [0.26, 1.1], [0, 1.1]], body),
        paint(new TorusGeometry(0.2, 0.035, 6, 12), GOLD, at(0, 0.82, 0, Math.PI / 2, 0, 0)),
        box(0.1, 0.36, 0.1, GOLD, 0, 1.36, 0),
        box(0.28, 0.1, 0.1, GOLD, 0, 1.38, 0),
      ]);
  }
}
/** Token names: 'pawn' is light, 'pawn-b' is the dark one. */
export const chessToken = (t: string): BufferGeometry | null => {
  const dark = t.endsWith('-b');
  const base = dark ? t.slice(0, -2) : t;
  return (CHESS as readonly string[]).includes(base) ? chessPiece(base, dark) : null;
};
