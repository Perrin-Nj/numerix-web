// The lazy chunk: three.js, the engine and the scene builders. Host.tsx imports this only when a 3D scene is actually drawn.
import type { ResolvedScene } from '../spec';
import { mountEngine, type Ctx, type Opts } from './engine';
import type { BayPlan } from './plan';
import { share, tags, tanks } from './scenes/bay';
import { gauge } from './scenes/gauge';
import { wing } from './scenes/wing';
import { chain, cols } from './scenes/chain';
import { route, span } from './scenes/route';
import { clock } from './scenes/clock';
import { grid } from './scenes/grid';
import { pile } from './scenes/pile';
import { track } from './scenes/track';

function build(c: Ctx, p: BayPlan) {
  switch (p.kind) {
    case 'tanks': return tanks(c, p);
    case 'tags': return tags(c, p);
    case 'share': return share(c, p);
    case 'pile': return pile(c, p);
    case 'track': return track(c, p);
    case 'clock': return clock(c, p);
    case 'grid': return grid(c, p);
    case 'gauge': return gauge(c, p);
    case 'wing': return wing(c, p);
    case 'chain': return chain(c, p);
    case 'cols': return cols(c, p);
    case 'route': return route(c, p);
    case 'span': return span(c, p);
  }
}

export type Handle = { show(scene: ResolvedScene, plan: BayPlan, phase: 'question' | 'ok' | 'ko'): void; setVisible(v: boolean): void; dispose(): void };
export function mountScene(canvas: HTMLCanvasElement, o: Opts): Handle {
  const e = mountEngine(canvas, o);
  return {
    show: (scene, plan, phase) => e.setContent((c) => build(c, plan), scene.revealed, phase === 'ok'),
    setVisible: (v) => e.setVisible(v),
    dispose: () => e.dispose(),
  };
}
