'use client';
// espace.bay3d: the real WebGL rocket bay. Plugs into the archetype contract (scene, phase, locale). Draws the 2.5D archetype of the same setting when
// WebGL is missing, the device is weak, the shape has no 3D picture, or anything throws. three.js is a lazy chunk: nothing loads unless this scene mounts.
import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { useReducedMotion } from '@/platform/motion';
import { detectTier } from '../../../clock';
import { loadArchetype, type ArchetypeProps } from '../../../registry';
import { SceneErrorBoundary } from '../../../SceneErrorBoundary';
import { bayPlan, fallbackOf } from './plan';

const Canvas3D = lazy(() => import('./BayCanvas'));
const fallbacks = new Map<string, ComponentType<ArchetypeProps>>();
const fallbackFor = (id: string) => {
  let c = fallbacks.get(id);
  if (!c) fallbacks.set(id, (c = lazy(() => loadArchetype(id))));
  return c;
};

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Bay3D(props: ArchetypeProps) {
  const { scene } = props;
  const reduced = useReducedMotion();
  const [ok, setOk] = useState<boolean | null>(null); // null on the server and at first paint: nothing drawn, no flash of the wrong picture
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const plan = bayPlan(scene);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(plan !== null && detectTier() === 'full' && hasWebGL());
  }, [plan === null]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [ok]);
  const Fallback = fallbackFor(fallbackOf(scene));
  // eslint-disable-next-line react-hooks/static-components
  const flat = <Fallback {...props} />;
  if (ok === null) return null;
  if (!ok || !plan) return <Suspense fallback={null}>{flat}</Suspense>;
  return (
    <div ref={root} className="nx-bay3d-root" data-gl3d="on" style={{ position: 'absolute', inset: 0 }}>
      <SceneErrorBoundary fallback={<Suspense fallback={null}>{flat}</Suspense>}>
        <Suspense fallback={null}>
          <Canvas3D scene={scene} plan={plan} visible={visible} reduced={reduced} onWeak={() => setOk(false)} />
        </Suspense>
      </SceneErrorBoundary>
    </div>
  );
}
