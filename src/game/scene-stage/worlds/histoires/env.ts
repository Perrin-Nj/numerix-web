// The savanna backdrop of the histoires world: a pale sky wall, a sun, soft hills and acacia and baobab silhouettes far behind the scene.
import { CircleGeometry, ConeGeometry, CylinderGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Scene, SphereGeometry } from 'three';

type Own = <T extends { dispose(): void }>(x: T) => T;
export function savannaProps(scene: Scene, own: Own, variant: number) {
  const sun = new Mesh(own(new CircleGeometry(1.5, 24)), own(new MeshBasicMaterial({ color: ['#fff0a8', '#fffbe0', '#ffb347'][variant % 3] })));
  sun.position.set([-7, 5, 8][variant % 3]!, [5.5, 8, 3.2][variant % 3]!, -4.9);
  scene.add(sun);
  const hill = (x: number, w: number, h: number, c: string) => {
    const m = new Mesh(own(new SphereGeometry(1, 16, 10)), own(new MeshStandardMaterial({ color: c, roughness: 1 })));
    m.scale.set(w, h, 1.4);
    m.position.set(x, 0, -4.2);
    scene.add(m);
  };
  hill(-9, 7, 2.2, '#c9b46a');
  hill(2, 9, 1.6, '#b8c47a');
  hill(11, 6, 2.6, '#d1b070');
  const tree = (x: number, s: number, c: string) => {
    const trunk = new Mesh(own(new CylinderGeometry(0.08 * s, 0.12 * s, 1.8 * s, 6)), own(new MeshStandardMaterial({ color: '#5a3b1c' })));
    trunk.position.set(x, 0.9 * s, -4.4);
    const top = new Mesh(own(new SphereGeometry(1, 12, 6)), own(new MeshStandardMaterial({ color: c, roughness: 1 })));
    top.scale.set(1.5 * s, 0.32 * s, 0.9 * s);
    top.position.set(x, 1.95 * s, -4.4);
    scene.add(trunk, top);
  };
  tree(-4.5, 1.1, '#6b8a3a');
  tree(6.2, 0.9, '#7a9a44');
  tree(-12, 1.0, '#6b8a3a');
  const bao = new Mesh(own(new CylinderGeometry(0.5, 0.75, 2.4, 8)), own(new MeshStandardMaterial({ color: '#7a5a3a' })));
  bao.position.set(9.5, 1.2, -4.5);
  const crown = new Mesh(own(new ConeGeometry(1.6, 1.2, 7)), own(new MeshStandardMaterial({ color: '#5d8a3a', roughness: 1 })));
  crown.position.set(9.5, 2.9, -4.5);
  scene.add(bao, crown);
}
