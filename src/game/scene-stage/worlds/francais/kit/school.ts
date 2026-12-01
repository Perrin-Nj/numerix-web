// The classroom behind the language scenes: a blackboard with a chalk tray, a window, a shelf of books and a rug. Merged into a few meshes; never on the stage's counted objects.
import { BoxGeometry, CylinderGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, type Scene } from 'three';

type Own = <T extends { dispose(): void }>(x: T) => T;

export function schoolProps(scene: Scene, own: Own) {
  const mats = new Map<string, MeshStandardMaterial>();
  const mat = (c: string) => mats.get(c) ?? (mats.set(c, own(new MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true }))), mats.get(c)!);
  const box = (c: string, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new Mesh(own(new BoxGeometry(w, h, d)), mat(c));
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = true;
    scene.add(m);
  };
  // blackboard, high on the back wall so the stage objects stay clear of it
  box('#8a5a2a', 7.2, 3.0, 0.15, -2.6, 5.6, -4.8);
  box('#2f5d4a', 6.8, 2.6, 0.1, -2.6, 5.6, -4.7);
  box('#c98a4b', 6.8, 0.12, 0.3, -2.6, 4.2, -4.6);
  [-4.4, -3.2, -2.0].forEach((x, i) => box(['#fffaf0', '#ffd166', '#ff8fb1'][i]!, 0.35, 0.06, 0.06, x, 4.28, -4.5));
  // window with sky
  box('#8a5a2a', 3.1, 2.8, 0.15, 5.2, 5.6, -4.85);
  box('#bfe6ff', 2.8, 2.5, 0.1, 5.2, 5.6, -4.75);
  box('#8a5a2a', 0.1, 2.5, 0.12, 5.2, 5.6, -4.7);
  box('#8a5a2a', 2.8, 0.1, 0.12, 5.2, 5.6, -4.7);
  // shelf with books
  box('#9b6633', 3.6, 0.12, 0.7, 7.6, 2.8, -4.4);
  ['#e8553d', '#4aa8e8', '#ffd166', '#4fd1c5', '#ff8fb1'].forEach((c, i) => box(c, 0.32, 0.8 + (i % 2) * 0.15, 0.5, 6.4 + i * 0.55, 3.25 + (i % 2) * 0.07, -4.4));
  // a round rug under the stage
  const rug = new Mesh(own(new CylinderGeometry(7.4, 7.4, 0.03, 40)), mat('#f2c9a0'));
  rug.position.set(0, 0.02, 0.8);
  rug.scale.z = 0.62;
  rug.receiveShadow = true;
  scene.add(rug);
  void PlaneGeometry;
}
