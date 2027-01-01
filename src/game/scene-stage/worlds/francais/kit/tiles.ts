// Language kit, part 3: lettered blocks, word tiles, syllable stones and slot rails. A tile stands on y = 0 with its origin at the bottom centre.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, type Texture } from 'three';
import type { Ctx } from '../../../gl3d/engine';
import { pen, type Pen } from './parts';
import { faceTexture } from './text';

export const TILE_COLS = ['#ffd166', '#8fd3f4', '#ff9fb8', '#b6e35a', '#ffb347', '#c3a6ff'] as const;
export type Tile = { g: Group; w: number; /** 0..1 gold glow (the reveal lights the right tile) */ glow(k: number): void };

export function tiles(c: Ctx, p: Pen = pen(c)) {
  const texs = new Map<string, Texture>();
  const geos = new Map<string, BoxGeometry | CylinderGeometry>();
  const tex = (text: string, bg: string, w: number) => {
    const k = `${text}|${bg}|${w}`;
    let t = texs.get(k);
    if (!t) texs.set(k, (t = faceTexture(c, text, { w: Math.round(128 * w), h: 128, bg, size: 92 })));
    return t;
  };
  const geo = (w: number, h: number, stone: boolean) => {
    const k = `${w}|${h}|${stone}`;
    let g = geos.get(k);
    if (!g) geos.set(k, (g = c.own(stone ? new CylinderGeometry(w / 2, w / 2, h, 24) : new BoxGeometry(w, h, h))));
    return g;
  };
  /**
   * A block with `text` on its front and top. w is its width (1 for a letter, more for a word); stone makes a flat round-edged syllable stone.
   * The letter keeps the child's own case and accents.
   */
  function tile(text: string, o: { w?: number; col?: string; h?: number; stone?: boolean } = {}): Tile {
    const w = o.w ?? 1;
    const h = o.h ?? (o.stone ? 0.5 : 0.9);
    const col = o.col ?? '#ffd166';
    const g = new Group();
    const sideM = c.own(new MeshStandardMaterial({ color: col, roughness: 0.6, flatShading: true }));
    const faceM = c.own(new MeshStandardMaterial({ map: tex(text, '#fffaf0', w), roughness: 0.55, color: '#ffffff', emissive: '#ffd166', emissiveIntensity: 0 }));
    let m: Mesh;
    if (o.stone) {
      // a squashed cylinder: sides, top, bottom; the word sits on the top cap
      m = new Mesh(geo(w, h, true), [sideM, faceM, sideM]);
      m.scale.set(0.8, 1, 1);
      m.rotation.y = Math.PI / 2;
      m.position.y = h / 2;
    } else {
      m = new Mesh(geo(w, h, false), [sideM, sideM, faceM, sideM, faceM, sideM]);
      m.position.y = h / 2;
    }
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return {
      g,
      w,
      glow(k) {
        faceM.emissiveIntensity = 0.6 * k;
        sideM.emissive.set('#ffd166');
        sideM.emissiveIntensity = 0.5 * k;
      },
    };
  }
  /** An empty slot on a rail: a lighter inset the tile lands on. */
  function slot(parent: Group, w: number, x: number, z = 0) {
    p.box(parent, '#e9dcc0', [w + 0.14, 0.06, 1.0], [x, 0.03, z]);
    p.box(parent, '#b89a6a', [w + 0.22, 0.04, 1.08], [x, 0.01, z]);
  }
  return { tile, slot, pen: p };
}
export type TileKit = ReturnType<typeof tiles>;
