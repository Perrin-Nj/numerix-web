'use client';
/* eslint-disable react-hooks/refs, react-hooks/immutability, react-hooks/use-memo -- react-three-fiber is imperative: refs and objects are mutated every frame */
// The 3D rocket bay. This file and three.js load only when a scene asks for it (dynamic import in Bay3D). Everything is generated in code.
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, InstancedMesh, MathUtils, Object3D, PCFSoftShadowMap, SRGBColorSpace } from 'three';
import type { ResolvedScene } from '../../../spec';
import type { BayPlan } from './plan';
import { crateGeo, gantryGeo, rocketGeo, tankFrameGeo } from './geo';

type Anim = { t: number; enter: number; e: number; px: number; py: number };
type Ref<T> = MutableRefObject<T>;
const ease = (x: number) => 1 - (1 - MathUtils.clamp(x, 0, 1)) ** 3;
const back = (x: number) => {
  const c = MathUtils.clamp(x, 0, 1) - 1;
  return 1 + 2.7 * c ** 3 + 1.7 * c ** 2;
};
const LIGHT: Record<string, { c: string; p: [number, number, number] }> = {
  'warm-left': { c: '#ffd9a0', p: [-7, 9, 5] },
  'cool-top': { c: '#dce9ff', p: [0, 11, 4] },
  'rim-right': { c: '#ffd2b0', p: [7, 8, 3] },
  sunrise: { c: '#ffc78a', p: [-6, 6, 6] },
  'cool-morning': { c: '#e0ecff', p: [-4, 10, 5] },
  'ceiling-lamp': { c: '#fff0cf', p: [0, 11, 3] },
  'window-morning': { c: '#fff1d6', p: [3, 9, 6] },
  'pastel-evening': { c: '#ffd6e5', p: [5, 8, 5] },
};

/** Number plate as a camera-facing sprite; the canvas texture is drawn here and disposed on unmount. */
function Plate({ text, pos, tone = 'n', s = 1 }: { text: string; pos: [number, number, number]; tone?: 'n' | 'q' | 'win'; s?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = tone === 'win' ? '#ffd166' : tone === 'q' ? '#fff3d6' : '#ffffff';
    g.strokeStyle = '#4a3a5a';
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(8, 8, 240, 112, 30);
    g.fill();
    g.stroke();
    g.fillStyle = '#2d2140';
    g.font = 'bold 72px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 128, 68, 220);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [text, tone]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <sprite position={pos} scale={[1.6 * s, 0.8 * s, 1]}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  );
}

function useGeo<T extends BufferGeometry>(f: () => T): T {
  const g = useMemo(f, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => g.dispose(), [g]);
  return g;
}
const Mat = () => <meshStandardMaterial vertexColors flatShading roughness={0.65} />;

function Env({ light }: { light: string }) {
  const gantry = useGeo(gantryGeo);
  const stars = useGeo(() => {
    const a = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) a.set([(((i * 37) % 100) / 100) * 9 - 4.5, (((i * 61) % 100) / 100) * 3.8 + 2.8, -4.85], i * 3);
    return new BufferGeometry().setAttribute('position', new BufferAttribute(a, 3));
  });
  const L = LIGHT[light] ?? LIGHT['cool-top']!;
  return (
    <>
      <color attach="background" args={['#2a2342']} />
      <fog attach="fog" args={['#2a2342', 18, 36]} />
      <hemisphereLight args={['#ffe9c7', '#6b4f7a', 0.9]} />
      <directionalLight position={L.p} color={L.c} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-4} shadow-bias={-0.0006} shadow-radius={4} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 16]} />
        <meshStandardMaterial color="#d9b58a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 4, -5]} receiveShadow>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color="#6a5584" roughness={1} />
      </mesh>
      <mesh position={[0, 4.6, -4.95]}>
        <planeGeometry args={[9.4, 4.4]} />
        <meshBasicMaterial color="#0f1636" />
      </mesh>
      <points geometry={stars}>
        <pointsMaterial color="#fff3c4" size={0.07} sizeAttenuation />
      </points>
      <mesh geometry={gantry} position={[0, 0, -3.6]} castShadow>
        <Mat />
      </mesh>
    </>
  );
}

function Rocket({ x, a, i, lit, rank }: { x: number; a: Ref<Anim>; i: number; lit: boolean; rank: { from: number; to: number } | null }) {
  const geo = useGeo(rocketGeo);
  const g = useRef<Object3D>(null);
  const fl = useRef<Object3D>(null);
  useFrame(() => {
    const A = a.current;
    const p = back((A.enter * 2 - 0.3 - i * 0.25) / 0.8);
    const up = lit ? ease(A.e * 2) : 0;
    g.current!.position.set(rank ? MathUtils.lerp(rank.from, rank.to, ease(A.e * 1.6)) : x, up * 0.9 + Math.sin(A.t * 1.3 + i) * 0.03, 0);
    g.current!.scale.setScalar(Math.max(p, 0.001));
    g.current!.rotation.y = Math.sin(A.t * 0.4 + i) * 0.1;
    fl.current!.visible = lit && up > 0.05;
    fl.current!.scale.set(1, Math.max(up * (0.85 + 0.15 * Math.sin(A.t * 30)), 0.001), 1);
  });
  return (
    <group ref={g}>
      <mesh geometry={geo} castShadow>
        <Mat />
      </mesh>
      <mesh ref={fl} position={[0, -0.5, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.3, 1.2, 8]} />
        <meshBasicMaterial color="#ffb347" blending={AdditiveBlending} transparent />
      </mesh>
    </group>
  );
}

function Tanks({ plan, a }: { plan: Extract<BayPlan, { kind: 'tanks' }>; a: Ref<Anim> }) {
  const frame = useGeo(tankFrameGeo);
  const glass = useGeo(() => new CylinderGeometry(0.88, 0.88, 3, 16, 1, true).translate(0, 1.7, 0));
  const liq = useGeo(() => new CylinderGeometry(0.8, 0.8, 3, 16).translate(0, 1.7, 0));
  const COL = ['#ffb347', '#4fd1c5', '#ff8fb1', '#b6e35a'];
  const n = plan.vals.length;
  const smalls = useRef<Object3D[]>([]);
  const liqs = useRef<Object3D[]>([]);
  const big = useRef<Object3D>(null);
  const bigLiq = useRef<Object3D>(null);
  useFrame(() => {
    const A = a.current;
    plan.vals.forEach((v, i) => {
      const s = smalls.current[i];
      if (!s) return;
      s.position.set((i - (n - 1) / 2) * 2.3 - 2.0 * ease(A.e * 2.5), 0, 0);
      s.scale.setScalar(Math.max(back((A.enter * 2 - 0.2 - i * 0.2) / 0.7), 0.001));
      liqs.current[i]!.scale.y = Math.max(0.02, (v / plan.capSmall) * ease(A.enter * 2 - 0.5) * 0.92);
    });
    if (big.current && bigLiq.current) {
      big.current.visible = plan.total !== null;
      big.current.scale.setScalar(Math.max(back(A.e * 2.2 - 0.3), 0.001) * 1.3);
      bigLiq.current.scale.y = plan.total && plan.capBig ? Math.max(0.02, (plan.total / plan.capBig) * ease(A.e * 1.4 - 0.45) * 0.92) : 0.02;
    }
  });
  const tank = (set: (o: Object3D | null) => void, color: string) => (
    <>
      <mesh geometry={frame} castShadow>
        <Mat />
      </mesh>
      <mesh geometry={liq} ref={set}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.3} />
      </mesh>
      <mesh geometry={glass}>
        <meshStandardMaterial color="#d9f3ff" transparent opacity={0.28} roughness={0.05} metalness={0.1} depthWrite={false} side={DoubleSide} />
      </mesh>
    </>
  );
  return (
    <group position={[0, 0, 0.8]}>
      {plan.vals.map((v, i) => (
        <group key={i} ref={(g) => void (g && (smalls.current[i] = g))}>
          {tank((m) => void (m && (liqs.current[i] = m)), COL[i % 4]!)}
          <Plate text={`${v} L`} pos={[0, 4.1, 0]} tone="q" />
        </group>
      ))}
      <group ref={big} position={[4.3, 0, -0.4]} visible={false}>
        {tank((m) => void (bigLiq.current = m), '#ffd166')}
        {plan.total !== null && <Plate text={`${plan.total} L`} pos={[0, 4.6, 0]} tone="win" s={1.2} />}
      </group>
    </group>
  );
}

function Tags({ plan, a }: { plan: Extract<BayPlan, { kind: 'tags' }>; a: Ref<Anim> }) {
  const n = plan.labels.length;
  const gap = Math.min(3.4, 9 / n);
  const x = (i: number) => (i - (n - 1) / 2) * gap;
  return (
    <group position={[0, 0, 0.6]}>
      {plan.labels.map((t, i) => {
        const px = plan.rank ? x(plan.rank[i]!) : x(i);
        return (
          <group key={i}>
            <Rocket x={x(i)} a={a} i={i} lit={plan.win === i} rank={plan.rank ? { from: x(i), to: px } : null} />
            <Plate text={t} pos={[px, plan.win === i ? 5.2 : 4.5, 0]} tone={plan.win === i ? 'win' : 'q'} />
          </group>
        );
      })}
      {plan.win !== null && <pointLight position={[x(plan.win), 5, 3]} color="#ffe29a" intensity={30} distance={9} />}
    </group>
  );
}

function Share({ plan, a }: { plan: Extract<BayPlan, { kind: 'share' }>; a: Ref<Anim> }) {
  const rock = useGeo(rocketGeo);
  const crate = useGeo(() => crateGeo(2));
  const inst = useRef<InstancedMesh>(null);
  const crates = useRef<Object3D[]>([]);
  const { a: total, b: per, holders, left } = plan;
  const H = Math.max(holders ?? 0, 1);
  const cx = (h: number) => 2.2 + (h % 4) * 2.5 + (h >= 4 ? 0.6 : 0);
  const cz = (h: number) => (h >= 4 ? -1.8 : 0.2);
  const o = useMemo(() => new Object3D(), []);
  useFrame(() => {
    const A = a.current;
    const m = inst.current!;
    for (let k = 0; k < total; k++) {
      const hx = -6.2 + (k % 6) * 0.95 + (Math.floor(k / 6) % 2) * 0.3;
      const hz = 1.6 - Math.floor(k / 6) * 0.8;
      let px = hx;
      let py = 0;
      let pz = hz;
      if (holders !== null && k < holders * per) {
        const h = Math.floor(k / per);
        const s = k % per;
        const f = ease((A.e * 3 - 0.9 - k * 0.05) / 0.8);
        px = MathUtils.lerp(hx, cx(h) + ((s % 3) - 1) * 0.5, f);
        pz = MathUtils.lerp(hz, cz(h) + (Math.floor(s / 3) - 0.5) * 0.6, f);
        py = Math.sin(f * Math.PI) * 2.5 + f * 0.25;
      }
      o.position.set(px, py, pz);
      o.scale.setScalar(0.28 * Math.max(ease((A.enter * 2 - 0.2 - k * 0.04) / 0.5), 0.001));
      o.updateMatrix();
      m.setMatrixAt(k, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    crates.current.forEach((c, h) => {
      const shown = h === 0 ? ease(A.enter * 2 - 0.4) : holders !== null ? ease(A.e * 3 - 0.2 - h * 0.12) : 0;
      c.visible = shown > 0.01;
      c.scale.setScalar(Math.max(shown, 0.001));
    });
  });
  return (
    <group>
      <instancedMesh ref={inst} args={[rock, undefined, total]} castShadow frustumCulled={false}>
        <Mat />
      </instancedMesh>
      {Array.from({ length: H }, (_, h) => (
        <group key={h} position={[cx(h), 0, cz(h)]} ref={(g) => void (g && (crates.current[h] = g))}>
          <mesh geometry={crate} castShadow receiveShadow>
            <Mat />
          </mesh>
        </group>
      ))}
      <Plate text={`${total}`} pos={[-3.6, 3.2, 0.8]} tone="q" />
      <Plate text={`${per}`} pos={[cx(0), 1.9, cz(0)]} tone="q" s={0.8} />
      {left !== null && holders !== null && <Plate text={`+${left}`} pos={[-3.6, 1.7, 1.6 - Math.ceil((holders * per) / 6) * 0.8 + 0.4]} tone="n" s={0.8} />}
      {holders !== null && <Plate text={`${holders}`} pos={[cx(0) + 1.2, 3.4, 0]} tone="win" s={1.1} />}
    </group>
  );
}

function Rig({ scene, plan, reduced, onWeak }: { scene: ResolvedScene; plan: BayPlan; reduced: boolean; onWeak: () => void }) {
  const a = useRef<Anim>({ t: 0, enter: reduced ? 1 : 0, e: 0, px: 0, py: 0 });
  const startRv = useRef(-1);
  const frames = useRef({ n: 0, sum: 0 });
  const cam = useRef({ x: 0, y: 0 });
  const { camera, gl, invalidate } = useThree();
  const preset = scene.spec.camera.preset;
  const R = scene.revealed;
  useEffect(() => {
    const el = gl.domElement;
    const mv = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      a.current.px = ((ev.clientX - r.left) / r.width - 0.5) * 2;
      a.current.py = ((ev.clientY - r.top) / r.height - 0.5) * 2;
      if (reduced) invalidate();
    };
    const lost = (ev: Event) => {
      ev.preventDefault();
      onWeak();
    };
    el.addEventListener('pointermove', mv);
    el.addEventListener('webglcontextlost', lost);
    return () => {
      el.removeEventListener('pointermove', mv);
      el.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, reduced, invalidate, onWeak]);
  useEffect(() => {
    if (reduced) invalidate();
  }, [reduced, R, invalidate]);
  useFrame((st, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const A = a.current;
    A.t = st.clock.elapsedTime;
    if (reduced) {
      A.enter = 1;
      A.e = R ? 1 : 0;
    } else {
      A.enter = Math.min(1, A.enter + dt / 2.2);
      if (R && startRv.current < 0) startRv.current = A.t;
      if (!R) startRv.current = -1;
      A.e = R ? MathUtils.clamp((A.t - startRv.current) / 3.2, 0, 1) : 0;
      const f = frames.current;
      f.n++;
      if (f.n > 20 && f.n <= 100) f.sum += dtRaw;
      if (f.n === 100 && f.sum / 80 > 0.05) onWeak(); // under 20 fps once warm: draw the 2.5D scene instead
    }
    // camera: slow dolly / rise / orbit / push-side, plus pointer parallax; reduced motion keeps the still framing
    const k = reduced ? 1 : ease(A.t / 3);
    const sw = reduced || scene.spec.camera.drift === 'none' ? 0 : Math.sin(A.t * 0.25);
    let x = 0;
    let y = 2.7;
    let z = 10.5;
    if (preset === 'dolly-in') z = 13.5 - 3 * k;
    else if (preset === 'rise') y = 1.0 + 1.7 * k;
    else if (preset === 'orbit') x = reduced ? 0 : Math.sin(A.t * 0.2) * 2.2;
    else x = -3.5 * (1 - k);
    cam.current.x += (A.px * 0.8 - cam.current.x) * Math.min(1, dt * 4);
    cam.current.y += (A.py * 0.4 - cam.current.y) * Math.min(1, dt * 4);
    camera.position.set(x + sw * 0.9 + cam.current.x, y - cam.current.y, z);
    camera.lookAt(0, 1.9, 0);
  }, -1);
  const { gl: g2 } = useThree();
  const n = useRef(0);
  useFrame(() => {
    if (n.current++ % 30 === 0) {
      g2.domElement.dataset.calls = String(g2.info.render.calls); // budget read by the visual check
      g2.domElement.dataset.tris = String(g2.info.render.triangles);
    }
  });
  return (
    <>
      <Env light={scene.spec.light.key} />
      {plan.kind === 'tanks' && <Tanks plan={plan} a={a} />}
      {plan.kind === 'tags' && <Tags plan={plan} a={a} />}
      {plan.kind === 'share' && <Share plan={plan} a={a} />}
    </>
  );
}

export default function BayCanvas({ scene, plan, visible, reduced, onWeak }: { scene: ResolvedScene; plan: BayPlan; visible: boolean; reduced: boolean; onWeak: () => void }) {
  return (
    <Canvas
      className="nx-bay3d"
      style={{ position: 'absolute', inset: 0 }}
      frameloop={reduced ? 'demand' : visible ? 'always' : 'never'}
      dpr={[1, 2]}
      shadows={{ type: PCFSoftShadowMap }}
      camera={{ fov: 38, near: 0.5, far: 60, position: [0, 2.7, 12] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      onCreated={({ gl }) => {
        gl.domElement.setAttribute('aria-hidden', 'true');
        gl.domElement.dataset.bay = plan.kind;
      }}
    >
      <Rig scene={scene} plan={plan} reduced={reduced} onWeak={onWeak} />
    </Canvas>
  );
}
