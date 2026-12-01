// What each histoires question draws: the layout family, its objects and the numbers of the text it reads (in reading order, digits only).
// The route binds each number to the question text (nothing is typed by hand) and the plan reads them back as n0, n1...
import type { G, Params } from './plan';

export type Recipe = { nums: number[]; p: Params; /** the sky of the scene: 0 morning, 1 noon, 2 evening */ sky?: 0 | 1 | 2 };
const n = (i: number) => `n${i}`;
const g = (c: number, tok: string, o: Partial<G> = {}): G => ({ c: n(c), tok, ...o });
const join = (nums: number[], gs: G[], o: { lay?: 'side' | 'depth' | 'ring'; dec?: string; count?: boolean } = {}): Recipe => ({ nums, p: { k: 'join', g: gs, ...o } });
const take = (nums: number[], tok: string, gone: 'ghost' | 'fly' | 'flip' | 'to', o: { to?: string; dec?: string; trays?: boolean; word?: boolean } = {}): Recipe => ({ nums, p: { k: 'take', c: n(0), d: n(1), tok, gone, ...o } });
const grid = (nums: number[], r: number, m: number | string, tok: string, lay: 'rows' | 'cols' | 'groups', o: { hold?: string; dec?: string } = {}): Recipe => ({ nums, p: { k: 'grid', r: n(r), m: typeof m === 'number' ? n(m) : m, tok, lay, ...o } });
const share = (nums: number[], t: number, h: number, tok: string, hold: string, dec?: string): Recipe => ({ nums, p: { k: 'share', t: n(t), h: n(h), tok, hold, dec } });
const seq = (nums: number[], tok: string, lay: Extract<Params, { k: 'seq' }>['lay'], o: Partial<Extract<Params, { k: 'seq' }>> = {}): Recipe => ({ nums, p: { k: 'seq', terms: nums.map((_, i) => n(i)), tok, lay, ...o } });
const perim = (nums: number[], shape: Extract<Params, { k: 'perim' }>['shape'], s: number[], dec?: string): Recipe => ({ nums, p: { k: 'perim', shape, s: s.map(n), dec } });
const est = (nums: number[], tok: string, op: 'add' | 'sub', o: { big?: boolean; dec?: string } = {}): Recipe => ({ nums, p: { k: 'est', a: n(0), b: n(1), tok, op, ...o } });

export const RECIPES: Record<string, Recipe> = {
  'histoires.tambours.001': join([6, 5], [g(0, 'beat/yellow', { hold: 'drum-big' }), g(1, 'beat/orange', { hold: 'drum-small' })]),
  'histoires.tambours.002': join([9, 8], [g(0, 'dancer/red'), g(1, 'dancer/blue')], { lay: 'depth', dec: 'fire' }),
  'histoires.marche.001': grid([4, 8], 0, 1, 'mango', 'rows', { dec: 'baobab' }),
  'histoires.tambours.003': join([3, 4], [g(0, 'gourd/red'), g(1, 'gourd/yellow')], { dec: 'mat' }),
  'histoires.tambours.004': join([9, 7], [g(0, 'kora', { tint: 'blue' }), g(1, 'balafon', { tint: 'orange' })], { lay: 'depth', dec: 'shelf' }),
  'histoires.tambours.005': join([6, 7, 5], [g(0, 'drum/red'), g(1, 'drum/orange'), g(2, 'drum/teal')], { lay: 'depth' }),
  'histoires.tambours.006': join([12, 5], [g(0, 'chair/blue'), g(1, 'chair/yellow')], { lay: 'ring' }),
  'histoires.tambours.007': join([13, 7], [g(0, 'beat/yellow', { loose: true }), g(1, 'beat/orange', { loose: true })], { dec: 'talk' }),
  'histoires.conteur.001': take([5, 2], 'card', 'flip', { dec: 'mat' }),
  'histoires.conteur.002': take([14, 6], 'child/blue', 'to', { to: 'jar', dec: 'tree' }),
  'histoires.conteur.003': take([16, 9], 'parrot', 'fly', { dec: 'baobab' }),
  'histoires.conteur.004': take([15, 5], 'bowl', 'to', { to: 'stall', word: true }),
  'histoires.conteur.005': join([24, 13], [g(0, 'flower', { tr: true }), g(1, 'flower', { tr: true })]),
  'histoires.conteur.006': take([42, 17], 'fish', 'to', { to: 'stall', trays: true }),
  'histoires.conteur.007': join([38, 27], [g(0, 'canoe/orange', { tr: true }), g(1, 'canoe/blue', { tr: true })]),
  'histoires.rythmes.001': { nums: [], p: { k: 'seq', terms: [], tok: 'drum-big', lay: 'pat', pat: ['drum-big', 'drum-small'] } },
  'histoires.rythmes.002': seq([2, 4, 6, 8], 'bead/pink', 'cols', { hold: 'tray' }),
  'histoires.rythmes.003': seq([4, 8, 12, 16], 'gourd/yellow', 'cols'),
  'histoires.rythmes.004': seq([1, 2, 3, 4], 'kente', 'tri'),
  'histoires.rythmes.005': seq([5, 10, 20, 25], 'mango', 'cols', { hold: 'tray', hidden: 2 }),
  'histoires.rythmes.006': seq([30, 27, 24, 21], 'mango', 'cols', { unit: 'ten' }),
  'histoires.rythmes.007': seq([4, 7, 10, 13], 'foot', 'cols'),
  'histoires.rythmes.008': seq([3, 5, 7], 'brick', 'rows', { ask: 6 }),
  'histoires.rythmes.009': seq([6, 11, 16], 'diamond/red', 'cols', { ask: 5 }),
  'histoires.rythmes.010': seq([3, 6, 12, 24], 'beat/yellow', 'cols', { unit: 'ten' }),
  'histoires.rythmes.011': seq([50, 43, 36, 29], 'post', 'signs'),
  'histoires.rythmes.012': seq([4, 9, 16], 'zellige', 'sq', { ask: 5 }),
  'histoires.perles.001': join([1, 10, 4], [g(0, 'bead/pink', { u: n(1), unit: 'tray' }), g(2, 'bead/blue')]),
  'histoires.perles.002': join([2, 10, 3], [g(0, 'mango', { u: n(1), unit: 'crate' }), g(2, 'mango')]),
  'histoires.perles.003': grid([6], 0, '#2', 'bananas', 'groups', { hold: 'pile' }),
  'histoires.perles.004': grid([5, 6], 1, 0, 'seed', 'groups', { hold: 'pile', dec: 'mat' }),
  'histoires.perles.005': join([4, 10, 6], [g(0, 'orange', { u: n(1), unit: 'net' }), g(2, 'orange')]),
  'histoires.perles.006': join([5, 10, 7], [g(0, 'mango', { u: n(1), unit: 'basket' }), g(2, 'mango')]),
  'histoires.perles.007': join([3, 10, 4, 5], [g(0, 'date', { u: n(1), unit: 'pile' }), g(2, 'date/orange', { u: n(3), unit: 'pile' })]),
  'histoires.perles.008': join([8, 10, 2, 5, 3], [g(0, 'sack', { u: n(1), agg: true }), g(2, 'sack', { u: n(3), agg: true, tint: 'orange' }), g(4, 'seed')]),
  'histoires.marche.002': grid([3, 5], 0, 1, 'orange', 'groups', { hold: 'basket', dec: 'stall' }),
  'histoires.marche.003': grid([6, 5], 0, 1, 'pine', 'rows', { dec: 'tree' }),
  'histoires.marche.004': grid([5, 8], 0, 1, 'plantain', 'groups', { hold: 'basket', dec: 'baobab' }),
  'histoires.marche.005': grid([9, 7], 0, 1, 'kente', 'cols'),
  'histoires.pirogues.001': share([12, 3], 0, 1, 'child/orange', 'canoe', 'river'),
  'histoires.pirogues.002': share([20, 4], 0, 1, 'fish', 'basket'),
  'histoires.pirogues.003': share([7, 56], 1, 0, 'sack', 'canoe', 'river'),
  'histoires.cloture.001': perim([5], 'sq', [0], 'veg'),
  'histoires.cloture.002': perim([8, 3], 'rect', [0, 1], 'stall'),
  'histoires.cloture.003': perim([9, 5], 'rect', [0, 1], 'goat'),
  'histoires.cloture.004': perim([12, 9, 8], 'tri', [0, 1, 2], 'yam'),
  'histoires.cloture.005': perim([9], 'sq', [0]),
  'histoires.cloture.006': perim([12, 8], 'rect', [0, 1], 'fountain'),
  'histoires.cloture.007': perim([10, 7, 4, 3], 'ell', [0, 1, 2, 3]),
  'histoires.cloture.008': perim([36, 11], 'unk', [1, 1, 0]),
  'histoires.distances.001': est([52, 19], 'wrap/red', 'add'),
  'histoires.distances.002': est([48, 31], 'sack', 'add'),
  'histoires.distances.003': est([198, 304], 'child', 'add', { big: true, dec: 'bus' }),
  'histoires.distances.004': est([68, 23], 'rack', 'add'),
  'histoires.distances.005': est([82, 39], 'tagine', 'sub'),
  'histoires.distances.006': est([703, 298], 'brick', 'sub', { big: true }),
};
