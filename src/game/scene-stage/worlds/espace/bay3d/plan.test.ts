import { describe, expect, it } from 'vitest';
import type { ResolvedScene } from '../../../spec';
import { bayPlan, fallbackOf } from './plan';

const mk = (setting: string, values: Record<string, number>, revealed: boolean, visual?: ResolvedScene['visual']) => ({ spec: { setting }, values, props: {}, revealed, visual }) as unknown as ResolvedScene;
const bars = { kind: 'bars', data: { bars: [{ value: 25 }, { value: 40 }, { value: 35 }] } };
const plates = { kind: 'plates', data: { t: ['7', '13', '9'], rank: [0, 2, 1], win: 1 } };

describe('bay3d plan', () => {
  it('tanks: total and big capacity only at the reveal', () => {
    const q = bayPlan(mk('es:gauge:tank:surface:bars', {}, false, bars));
    const r = bayPlan(mk('es:gauge:tank:surface:bars', {}, true, bars));
    expect(q).toMatchObject({ kind: 'tanks', vals: [25, 40, 35], capSmall: 40, total: null, capBig: null });
    expect(r).toMatchObject({ total: 100, capBig: 100 });
  });
  it('tags: winner hidden in the question, shown at the reveal', () => {
    expect(bayPlan(mk('es:tags:rocket:surface:num', { n: 3 }, false, plates))).toMatchObject({ labels: ['7', '13', '9'], win: null });
    expect(bayPlan(mk('es:tags:rocket:surface:num', { n: 3 }, true, plates))).toMatchObject({ win: 1 });
  });
  it('share: 23 into 5 gives 4 crates and 3 left, only at the reveal', () => {
    expect(bayPlan(mk('es:share:mini:cargo:crate', { n0: 23, n1: 5 }, false))).toEqual({ kind: 'share', a: 23, b: 5, holders: null, left: null });
    expect(bayPlan(mk('es:share:mini:cargo:crate', { n0: 23, n1: 5 }, true))).toMatchObject({ holders: 4, left: 3 });
  });
  it('unsupported shapes return null and fall back to the matching 2.5D archetype', () => {
    expect(bayPlan(mk('es:add:canister:surface', { n0: 45, n1: 20 }, false))).toBeNull();
    expect(bayPlan(mk('es:share:mini:cargo:crate', { n0: 500, n1: 5 }, false))).toBeNull();
    expect(bayPlan(mk('es:tags:rocket:surface:num', { n: 3 }, false))).toBeNull();
    expect(fallbackOf(mk('es:tags:x:y', {}, false))).toBe('espace.tag-row');
    expect(fallbackOf(mk('es:gauge:tank:y', {}, false))).toBe('espace.gauge');
    expect(fallbackOf(mk('es:share:x:y', {}, false))).toBe('espace.room-count');
  });
});
