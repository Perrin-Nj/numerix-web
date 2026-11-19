// Authored compositions for the medecine world. Every question that routes to a generic archetype (mat-grid, shelf-chart, group-by) gets a
// composition (room, camera, key light, hook) so questions of one quest never share a picture: `compose` spreads them over the 4 cameras and 4 lights
// by the question number (16 distinct pairs per quest), and HAND holds the 34 compositions written by hand for stories that deserve their own corner.
import { CAMERAS } from '../../spec';
import type { SceneSpec } from '../../spec';

type Light = SceneSpec['light']['key'];
export type Composition = { room?: string; camera: (typeof CAMERAS)[number]; light: Light; hook: SceneSpec['hook']['kind'] };
const MED_LIGHTS: Light[] = ['pastel-evening', 'window-morning', 'cool-morning', 'sunrise'];
const HOOKS = ['drop-in', 'pop-in', 'light-sweep'] as const;

const c = (room: string, camera: Composition['camera'], light: Light, hook: Composition['hook']): Composition => ({ room, camera, light, hook });

/** Hand-written: the place and mood of the story (bandage shelf in the supply cupboard at sunrise, the weekly register at the reception desk in cool light, a plush patient in the ward). */
export const HAND: Record<string, Composition> = {
  'medecine.pansements.001': c('cupboard', 'dolly-in', 'window-morning', 'drop-in'),
  'medecine.pansements.003': c('cupboard', 'rise', 'sunrise', 'pop-in'),
  'medecine.pansements.005': c('exam', 'push-side', 'cool-morning', 'light-sweep'),
  'medecine.pansements.007': c('cupboard', 'orbit', 'pastel-evening', 'drop-in'),
  'medecine.pansements.011': c('pets', 'dolly-in', 'sunrise', 'pop-in'),
  'medecine.peluches.001': c('pets', 'rise', 'pastel-evening', 'pop-in'),
  'medecine.peluches.002': c('cupboard', 'push-side', 'window-morning', 'drop-in'),
  'medecine.peluches.004': c('waiting', 'dolly-in', 'sunrise', 'light-sweep'),
  'medecine.peluches.006': c('reception', 'orbit', 'cool-morning', 'pop-in'),
  'medecine.registre.001': c('reception', 'dolly-in', 'window-morning', 'pop-in'),
  'medecine.registre.002': c('reception', 'rise', 'pastel-evening', 'drop-in'),
  'medecine.registre.004': c('waiting', 'push-side', 'sunrise', 'light-sweep'),
  'medecine.registre.005': c('reception', 'orbit', 'cool-morning', 'pop-in'),
  'medecine.dossier.001': c('reception', 'rise', 'sunrise', 'drop-in'),
  'medecine.dossier.005': c('pets', 'dolly-in', 'window-morning', 'light-sweep'),
  'medecine.dossier.008': c('reception', 'push-side', 'pastel-evening', 'pop-in'),
  'medecine.dossier.010': c('waiting', 'orbit', 'cool-morning', 'drop-in'),
  'medecine.trousses.001': c('cupboard', 'dolly-in', 'sunrise', 'pop-in'),
  'medecine.trousses.003': c('exam', 'rise', 'window-morning', 'drop-in'),
  'medecine.trousses.005': c('cupboard', 'orbit', 'cool-morning', 'light-sweep'),
  'medecine.trousses.007': c('waiting', 'push-side', 'pastel-evening', 'pop-in'),
  'medecine.rations.001': c('pets', 'dolly-in', 'window-morning', 'drop-in'),
  'medecine.rations.002': c('pets', 'push-side', 'sunrise', 'pop-in'),
  'medecine.rations.003': c('pets', 'rise', 'pastel-evening', 'light-sweep'),
  'medecine.rations.006': c('cupboard', 'orbit', 'cool-morning', 'drop-in'),
  'medecine.tapis.001': c('waiting', 'rise', 'sunrise', 'pop-in'),
  'medecine.tapis.003': c('pets', 'dolly-in', 'window-morning', 'drop-in'),
  'medecine.tapis.005': c('waiting', 'orbit', 'pastel-evening', 'light-sweep'),
  'medecine.bonds.001': c('pets', 'push-side', 'sunrise', 'pop-in'),
  'medecine.bonds.005': c('exam', 'dolly-in', 'cool-morning', 'drop-in'),
  'medecine.bonds.008': c('cupboard', 'rise', 'window-morning', 'pop-in'),
  'medecine.courbes.004': c('waiting', 'dolly-in', 'pastel-evening', 'light-sweep'),
  'medecine.poids.004': c('exam', 'orbit', 'window-morning', 'pop-in'),
  'medecine.poids.009': c('pets', 'rise', 'sunrise', 'drop-in'),
};

/** The composition of a question: the hand-written one, else the first camera x light pair of its quest that no hand-written or earlier question uses (so 16 questions of a quest never repeat). */
export function compose(id: string): Composition {
  const hand = HAND[id];
  if (hand) return hand;
  const m = /^(.*\.)(\d+)$/.exec(id);
  const quest = m?.[1] ?? '';
  const n = Number(m?.[2] ?? 0);
  const used = new Set(Object.entries(HAND).filter(([k]) => k.startsWith(quest)).map(([, v]) => `${v.camera}|${v.light}`));
  let pair = '';
  let cam = 0;
  let li = 0;
  for (let k = 1; k <= n; k++) {
    if (HAND[`${quest}${String(k).padStart(3, '0')}`]) continue;
    let slot = k % 16;
    for (let t = 0; t < 16; t++, slot = (slot + 1) % 16) {
      cam = slot % 4;
      li = Math.floor(slot / 4);
      pair = `${CAMERAS[cam]}|${MED_LIGHTS[li]}`;
      if (!used.has(pair)) break;
    }
    used.add(pair);
  }
  return { camera: CAMERAS[cam]!, light: MED_LIGHTS[li]!, hook: HOOKS[n % 3]! };
}
