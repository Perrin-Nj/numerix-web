// The francais plan: the scene id rides in the spec's setting ("francais:<id>"), the picture of that question is in data.ts.
import type { ResolvedScene } from '../../spec';
import { SCENES } from './data';
import type { LangPlan } from './scenes/common';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function francaisPlan(scene: ResolvedScene, locale: 'fr' | 'en'): LangPlan | null {
  const id = scene.spec.setting.split(':')[1] ?? '';
  const s = SCENES[id];
  if (!s) return null;
  return { kind: 'lang', s, id, R: scene.revealed, fr: locale === 'fr', v: hash(id) % 3 };
}
