// Language kit, part 1: a "pen" that draws low-poly primitives with cached geometry and materials, owned by the scene content (freed with it).
import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, type BufferGeometry } from 'three';
import type { Ctx } from '../../../gl3d/engine';

export type V3 = readonly [number, number, number];
export type Pen = ReturnType<typeof pen>;

export function pen(c: Ctx) {
  const geos = new Map<string, BufferGeometry>();
  const mats = new Map<string, MeshStandardMaterial>();
  const geo = (k: string, f: () => BufferGeometry) => {
    let g = geos.get(k);
    if (!g) geos.set(k, (g = c.own(f())));
    return g;
  };
  const mat = (col: string, o: { opacity?: number; emissive?: string; rough?: number } = {}) => {
    const k = `${col}|${o.opacity ?? 1}|${o.emissive ?? ''}`;
    let m = mats.get(k);
    if (!m) mats.set(k, (m = c.own(new MeshStandardMaterial({ color: col, roughness: o.rough ?? 0.7, flatShading: true, transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, emissive: o.emissive ?? '#000000', emissiveIntensity: o.emissive ? 0.5 : 0 }))));
    return m;
  };
  const put = (parent: Group, g: BufferGeometry, col: string, p: V3, s: V3, r: V3, o?: { opacity?: number; emissive?: string; rough?: number }) => {
    const m = new Mesh(g, mat(col, o));
    m.position.set(...p);
    m.scale.set(...s);
    m.rotation.set(...r);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const Z: V3 = [0, 0, 0];
  const O: V3 = [1, 1, 1];
  return {
    mat,
    group: (parent?: Group) => {
      const g = new Group();
      parent?.add(g);
      return g;
    },
    /** box of size w,h,d centred at p */
    box: (g: Group, col: string, size: V3, p: V3 = Z, r: V3 = Z, o?: { opacity?: number; emissive?: string }) => put(g, geo('b', () => new BoxGeometry(1, 1, 1)), col, p, size, r, o),
    /** ellipsoid with radii rx,ry,rz */
    ball: (g: Group, col: string, rad: V3, p: V3 = Z, r: V3 = Z, o?: { opacity?: number; emissive?: string }) => put(g, geo('s', () => new SphereGeometry(1, 14, 10)), col, p, rad, r, o),
    /** cylinder: top radius, bottom radius, height */
    cyl: (g: Group, col: string, rt: number, rb: number, h: number, p: V3 = Z, r: V3 = Z, o?: { opacity?: number; emissive?: string }) => put(g, geo(`c${rt}|${rb}`, () => new CylinderGeometry(rt, rb, 1, 14)), col, p, [1, h, 1], r, o),
    cone: (g: Group, col: string, rad: number, h: number, p: V3 = Z, r: V3 = Z, seg = 12) => put(g, geo(`k${seg}`, () => new ConeGeometry(1, 1, seg)), col, p, [rad, h, rad], r),
    /** arc of a torus (crescent, smile, banana): radius, tube, angle */
    arc: (g: Group, col: string, R: number, tube: number, ang: number, p: V3 = Z, r: V3 = Z) => put(g, geo(`t${R}|${tube}|${ang}`, () => new TorusGeometry(R, tube, 8, 22, ang)), col, p, O, r),
  };
}

export const rad = (d: number) => (d * Math.PI) / 180;
