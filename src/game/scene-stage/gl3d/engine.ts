// Imperative three.js engine for the 3D scenes: no react-three-fiber, named imports only (small lazy chunk).
// One engine per canvas: renderer (dpr capped at 2, soft shadows), camera rigs, one rAF loop that sleeps when off screen, pointer parallax,
// an fps guard and context-loss hook, and disposal of every geometry, material and texture a scene made.
import { Group, MathUtils, type Sprite, PCFSoftShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { buildEnv, separatePlates, type EnvTheme } from './kit';

export type Anim = { t: number; dt: number; /** 0..1 entrance */ enter: number; /** 0..1 reveal */ e: number; ok: boolean; reduced: boolean };
type Disposable = { dispose(): void };
export type Ctx = {
  root: Group;
  /** The plates of this content (collected by kit.plate, laid out by kit.separatePlates after the build). */
  plates?: Sprite[];
  anim: Anim;
  /** Register anything with dispose() (geometry, material, texture): it is freed when the content is replaced or the engine ends. */
  own<T extends Disposable>(x: T): T;
  /** Per-frame callback of this content. */
  tick(fn: (a: Anim) => void): void;
};
export type Opts = { reduced: boolean; variant?: number; theme: EnvTheme; light: string; camera: { preset: string; drift: string }; onWeak: () => void };
export type Engine = {
  /** Replace the drawn content (question to reveal swaps it; the entrance is not replayed). */
  setContent(build: (c: Ctx) => void, revealed: boolean, ok: boolean): void;
  setVisible(v: boolean): void;
  dispose(): void;
};

const ease = (x: number) => 1 - (1 - MathUtils.clamp(x, 0, 1)) ** 3;

export function mountEngine(canvas: HTMLCanvasElement, o: Opts): Engine {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1.7, 0.5, 70);
  const envOwned: Disposable[] = [];
  buildEnv(scene, o.theme, o.light, (x) => (envOwned.push(x), x), o.variant ?? 0);
  const root = new Group();
  scene.add(root);
  let owned: Disposable[] = [];
  let ticks: ((a: Anim) => void)[] = [];
  const A: Anim = { t: 0, dt: 0, enter: o.reduced ? 1 : 0, e: 0, ok: true, reduced: o.reduced };
  let revealed = false;
  let revealAt = -1;
  let raf = 0;
  let last = 0;
  let visible = true;
  let dead = false;
  let px = 0;
  let py = 0;
  const cam = { x: 0, y: 0 };
  const guard = { n: 0, sum: 0 };
  let meter = 0;

  const size = () => {
    const w = canvas.clientWidth || 390;
    const h = canvas.clientHeight || 230;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (o.reduced) render();
  };

  function rig() {
    const k = o.reduced ? 1 : ease(A.t / 3);
    const sw = o.reduced || o.camera.drift === 'none' ? 0 : Math.sin(A.t * 0.25);
    let x = 0;
    let y = 3.1;
    let z = 14.5 * Math.max(1, 1.75 / camera.aspect); // a taller stage backs the camera off so the bay still fits the width
    if (o.camera.preset === 'dolly-in') z += 3.5 * (1 - k);
    else if (o.camera.preset === 'rise') y = 1.2 + 1.9 * k;
    else if (o.camera.preset === 'orbit') x = o.reduced ? 0 : Math.sin(A.t * 0.2) * 2.2;
    else x = -3.5 * (1 - k);
    cam.x += (px * 0.8 - cam.x) * Math.min(1, A.dt * 4);
    cam.y += (py * 0.4 - cam.y) * Math.min(1, A.dt * 4);
    camera.position.set(x + sw * 0.9 + cam.x, y - cam.y, z);
    camera.lookAt(0, 2.5, 0);
  }

  function render() {
    A.dt = 0;
    rig();
    ticks.forEach((f) => f(A));
    renderer.render(scene, camera);
  }

  function frame(now: number) {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    const rawDt = last ? (now - last) / 1000 : 0.016;
    last = now;
    A.dt = Math.min(rawDt, 0.1);
    A.t += A.dt;
    A.enter = Math.min(1, A.enter + A.dt / 2.2);
    A.e = revealed && revealAt >= 0 ? MathUtils.clamp((A.t - revealAt) / 3.2, 0, 1) : 0;
    guard.n++;
    if (guard.n > 20 && guard.n <= 100) guard.sum += rawDt;
    if (guard.n === 100 && guard.sum / 80 > 0.05) o.onWeak(); // under 20 fps once warm: the caller draws the 2.5D scene instead
    rig();
    ticks.forEach((f) => f(A));
    renderer.render(scene, camera);
    if (meter++ % 30 === 1) {
      canvas.dataset.calls = String(renderer.info.render.calls); // read by the visual check
      canvas.dataset.tris = String(renderer.info.render.triangles);
    }
  }

  const onMove = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    px = ((ev.clientX - r.left) / r.width - 0.5) * 2;
    py = ((ev.clientY - r.top) / r.height - 0.5) * 2;
    if (o.reduced) render();
  };
  const onLost = (ev: Event) => {
    ev.preventDefault();
    o.onWeak();
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('webglcontextlost', onLost);
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();
  if (!o.reduced) raf = requestAnimationFrame(frame);

  const clear = () => {
    owned.forEach((d) => d.dispose());
    owned = [];
    ticks = [];
    root.clear();
  };

  return {
    setContent(build, rv, ok) {
      clear();
      revealed = rv;
      A.ok = ok;
      if (o.reduced) {
        A.enter = 1;
        A.e = rv ? 1 : 0;
      } else if (rv) revealAt = A.t + (A.enter < 1 ? (1 - A.enter) * 2.2 : 0.15); // a reveal born on a fresh mount waits for the entrance
      else revealAt = -1;
      const plates: Sprite[] = [];
      build({ root, plates, anim: A, own: (x) => (owned.push(x), x), tick: (f) => void ticks.push(f) });
      separatePlates(plates);
      if (o.reduced) render();
    },
    setVisible(v) {
      if (o.reduced || v === visible) return;
      visible = v;
      cancelAnimationFrame(raf);
      last = 0;
      if (v) raf = requestAnimationFrame(frame);
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onLost);
      clear();
      envOwned.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
