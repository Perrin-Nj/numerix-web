// 3D plans of the echecs and medecine worlds: charts (bars and pictographs) and boards (chess boards, picture grids). Pure, like plan.ts.
import { glyphName } from '../kit/glyphs';
import type { ResolvedScene } from '../spec';
import { pieceOfLabel, type BoardData } from '../worlds/echecs/legal';
import { tokenOf } from './geo';
import { WORLD_TOKENS as WT } from './tokens';
import { matchCols, type BayPlan } from './plan';

type L = { fr?: string; en?: string };
/** The species or thing a label or icon names (fr or en), else null: every bar draws what its own label says. */
const SPECIES: [RegExp, string][] = [[/oiseau|perroquet|canari|bird|parrot/i, 'bird'], [/lapin|rabbit|bunny/i, 'rabbit'], [/chat|cat|kitten/i, 'cat'], [/chien|chiot|dog|puppy/i, 'dog'], [/hamster/i, 'hamster'], [/cochon d.inde|guinea/i, 'guinea'], [/furet|ferret/i, 'ferret'], [/souris|mouse/i, 'mouse'], [/girafe|giraffe/i, 'giraffe'], [/peluche|plush|teddy/i, 'plush'], [/carotte|carrot/i, 'carrot'], [/pansement|bandage/i, 'bandage']];
export const speciesOf = (...names: (string | undefined)[]): string | null => {
  for (const n of names) for (const [re, g] of SPECIES) if (n && re.test(n)) return g;
  return null;
};
const known = (o: string) => WT.has(o) || ['person', 'star', 'crew'].includes(o);

export function worldPlan(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  const world = scene.spec.archetype.split('.')[0]!;
  const orig = scene.spec.fb ?? scene.spec.archetype; // the 2.5D archetype this scene replaces (the router records it as `fb` once it draws in 3D)
  const R = scene.revealed;
  const setting = scene.spec.setting;
  const pl = (scene.visual?.data as { plates?: { t?: string[]; rank?: number[]; pair?: string[]; right?: string[] } } | undefined)?.plates;
  if (pl?.t && pl.t.length >= 2 && pl.t.length <= 6 && pl.t.every((x) => x)) {
    const noun = (scene.spec.requires ?? []).find((r) => known(r) && !['clock', 'scale'].includes(r));
    const hasPair = pl.pair?.some((x) => x) ?? false;
    return { kind: 'tags', token: noun && !['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'].includes(noun) ? tokenOf(noun) : 'card', labels: pl.t, win: null, rank: R && pl.rank?.length === pl.t.length ? pl.rank : null, pair: R && hasPair && pl.pair?.length === pl.t.length ? pl.pair : null, ...matchCols(pl, R), ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  if (orig === 'medecine.card-row') {
    const cells = ((scene.visual?.data ?? {}) as { cells?: { label?: L }[] }).cells ?? [];
    const labels = cells.map((c) => c.label?.[locale] ?? '');
    if (!labels.length || labels.length > 6 || labels.some((t) => !t)) return null;
    const kind = setting.split('-').pop();
    const txt = R ? scene.answerText : undefined;
    const rank = kind === 'order' && txt ? txt.split(',').map((x) => Number(x) - 1) : null;
    const pair = kind === 'match' && txt ? txt.split('|') : null;
    const noun = (scene.spec.requires ?? []).find((r) => known(r) || ['dog', 'cat', 'rabbit'].includes(r));
    return { kind: 'tags', token: noun ? tokenOf(noun) : 'card', labels, win: null, rank: rank && rank.length === labels.length && rank.every((x) => Number.isFinite(x)) ? rank : null, pair: pair && pair.length === labels.length ? pair : null, ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  if (orig === 'echecs.compare-take' && scene.visual?.kind !== 'pictograph') {
    const mode = setting.split('.')[0];
    const v = scene.values;
    const pieces = scene.spec.props.filter((p) => p.count === 1).map((p, k) => ({ token: tokenOf(p.id.replace(/-\d+$/, '')), coins: v[`p${k}`] ?? Number.NaN }));
    if (mode === 'take') {
      const { t, x } = v;
      if (!t || !x || x >= t || t > 16) return null;
      return { kind: 'values', mode, pieces: pieces.slice(0, 1).map((p) => ({ token: p.token, coins: t })), x, ans: R ? t - x : null };
    }
    if ((mode !== 'sum' && mode !== 'more') || !pieces.length || pieces.length !== scene.spec.props.length || pieces.length > 5 || pieces.some((p) => !(p.coins >= 1 && p.coins <= 12) || !known(p.token))) return null;
    const vals = pieces.map((p) => p.coins);
    return { kind: 'values', mode, pieces, x: 0, ans: R ? (mode === 'sum' ? vals.reduce((a, b) => a + b, 0) : vals.length === 2 ? Math.abs(vals[0]! - vals[1]!) : Math.max(...vals)) : null };
  }
  if (orig === 'echecs.perimeter-grid') {
    const [m0 = '', obj = '', unit = ''] = setting.split('.');
    const v = scene.values;
    const w = v.w;
    if (!w || v.w2 !== undefined) return null;
    const mode = m0 === 'area' ? 'area' : m0 === 'perim' ? 'perim' : m0 === 'frame' ? 'frame' : null;
    if (!mode) return null;
    const h = mode === 'frame' ? w : (v.h ?? w);
    const cols = Math.min(w, 12);
    const rows = Math.min(h, 10);
    const total = mode === 'area' ? w * h : mode === 'perim' ? 2 * (w + h) * (v.k !== undefined ? v.k : 1) : w * w - (w - 2) * (w - 2);
    void obj;
    return { kind: 'rect', mode, w, h, unit: unit === 'u' ? '' : unit, cols: mode === 'frame' ? Math.min(w, 10) : cols, rows: mode === 'frame' ? Math.min(w, 10) : rows, total: R ? total : null, k: v.k, claim: v.claim };
  }
  if (orig === 'medecine.group-by' || orig === 'medecine.group-tens') {
    const { n, m } = scene.values;
    const glyph = scene.spec.props[1]?.id.replace(/-\d+$/, '') ?? '';
    if (!n || !m || n > 24 || m > 120 || !known(glyph)) return null;
    return { kind: 'array', token: tokenOf(glyph), holder: setting.split('-').pop() ?? 'box', n, m, total: R ? n * m : null, big: m > 24 || n * m > 240 };
  }
  if (orig === 'medecine.tile-floor') {
    const { cols, rows } = scene.values;
    const cells = ((scene.visual?.data ?? {}) as { cells?: unknown[] }).cells ?? [];
    if (!cols || !rows || cols > 12 || rows > 10 || !cells.length) return null;
    const shape = (cells as { x: number; y: number }[]).map((q) => ({ x: q.x, y: q.y }));
    // an L-shaped or holed floor draws only its own tiles; the total is the released answer, never n x m
    const total = R ? (scene.values.ans ?? (shape.length === cols * rows ? cols * rows : null)) : null;
    if (R && total === null) return null;
    return { kind: 'rect', mode: 'area', w: cols, h: rows, unit: '', cols, rows, total, shape: shape.length === cols * rows ? undefined : shape };
  }
  if (orig === 'medecine.ruler') {
    const d = scene.visual?.data as { min?: number; max?: number; step?: number; labels?: number[]; pins?: { value: number; label?: L }[] } | undefined;
    if (d?.min === undefined || d.max === undefined || d.max <= d.min) return null;
    const steps = d.step ? Math.round((d.max - d.min) / d.step) : 10;
    if (steps < 1 || steps > 40) return null;
    return { kind: 'track', lo: d.min, hi: d.max, steps, labels: (d.labels ?? [d.min, d.max]).slice(0, 12), at: d.min, mark: null, gap: null, ans: R && scene.values.ans !== undefined ? scene.values.ans : null, token: 'dog', pins: (d.pins ?? []).slice(0, 4).map((q) => ({ v: q.value, label: q.label?.[locale] ?? '' })) };
  }
  if (orig === 'medecine.dose-vial') {
    const { total, given, left } = scene.values;
    if (!total || !given || given >= total || total > 120) return null;
    if (setting.endsWith('treat-box')) return { kind: 'pile', mode: 'gap', token: 'treat', a: total, b: given, c: 0, packed: false, total: R ? total : null };
    const pet = speciesOf(...(scene.spec.requires ?? []), scene.spec.brief?.id);
    return { kind: 'vial', total, given, left: R ? (left ?? total - given) : null, pet: pet ? tokenOf(pet) : undefined };
  }
  if (orig === 'medecine.waiting-room') {
    const { hour, minute = 0 } = scene.values;
    const m = /queue-(\d+)-(\d+)-([a-z.]+)/.exec(setting);
    if (hour === undefined || !m) return null;
    const pets = m[3]!.split('.').filter((x) => known(x)).slice(0, 6).map((x) => tokenOf(x));
    return { kind: 'clock', hour, minute, rockets: 1, view: 'clinic', pets: pets.length ? pets : ['dog'] };
  }
  if (orig === 'echecs.combo' && setting.startsWith('grid.')) {
    const { a, b } = scene.values;
    if (!a || !b || a > 12 || b > 12 || a * b > 90) return null;
    return { kind: 'array', token: 'badge', holder: 'row', n: a, m: b, total: R ? a * b : null };
  }
  const stairs0 = orig === 'echecs.stairs';
  const fallback = stairs0 ? glyphName(setting.split('.')[1], 'pawn') : glyphName(setting.split('-').pop(), world === 'echecs' ? 'pawn' : 'cell');
  const stairs = orig === 'echecs.stairs' && (scene.visual?.kind === 'bars' || scene.visual?.kind === 'pictograph');
  if (orig === 'echecs.hall-groups') {
    const [hm = '', obj = '', holder = ''] = setting.split('.');
    const v = scene.values;
    if (!known(obj)) return null;
    if (hm === 'array') {
      const { n, m } = v;
      const empty = v.empty ?? 0;
      if (!n || !m || n > 24 || m > 24 || n * m > 240 || ['res', 'x', 'tok'].some((k) => v[k] !== undefined) || empty < 0 || empty >= n * m) return null;
      return { kind: 'array', token: tokenOf(obj), holder, n, m, total: R ? n * m - empty : null, empty };
    }
    if (hm === 'divide' || hm === 'share') {
      const deal = hm === 'share';
      const a = v.total;
      const b = deal ? v.n : v.g;
      if (!a || !b || a > 70) return null;
      const holders = deal ? b : Math.floor(a / b);
      const per = deal ? Math.floor(a / b) : b;
      if (holders < 1 || holders > 8 || per < 1) return null;
      return { kind: 'share', token: tokenOf(obj), deal, holder: holder || 'box', a, b, holders: R ? holders : null, left: R ? a - holders * per : null };
    }
    return null;
  }
  if (stairs || (orig === 'echecs.compare-take' && scene.visual?.kind === 'pictograph') || (/-chart-|thermometers|-scales/.test(setting) && (scene.visual?.kind === 'bars' || scene.visual?.kind === 'pictograph'))) {
    const vis = scene.visual;
    if (!vis) return null;
    const d = vis.data as { bars?: { label?: L; value: number; icon?: string }[]; rows?: { label?: L; count: number; icon?: string }[]; max?: number };
    const pict = vis.kind === 'pictograph';
    const items = pict ? (d.rows ?? []).map((r) => ({ label: r.label?.[locale] ?? '', v: r.count, icon: r.icon, fr: r.label?.fr })) : (d.bars ?? []).map((b) => ({ label: b.label?.[locale] ?? '', v: b.value, icon: b.icon, fr: b.label?.fr }));
    const style = stairs ? 'stairs' : /thermometers/.test(setting) ? 'thermo' : /-scales/.test(setting) ? 'scale' : 'stack';
    const counted = style === 'stack' || style === 'stairs'; // stacks draw one object per unit; a scale or a thermometer reads any size
    if (!items.length || items.length > (pict ? 6 : 8) || items.some((i) => !Number.isFinite(i.v) || i.v < 0 || (counted && i.v > 120))) return null;
    const story = (scene.spec.requires ?? []).find((r) => speciesOf(r)) ?? '';
    const tokOf = (i: { icon?: string; fr?: string; label: string }) => tokenOf(speciesOf(i.icon, i.fr, i.label) ?? (glyphName(i.icon, speciesOf(story) ?? fallback)));
    const ansBar = stairs && R ? (scene.values.ans ?? null) : null;
    return { kind: 'bars', style, token: tokOf(items[0]!), pict, ghost: stairs, items: items.map((i) => ({ label: i.label, v: i.v, token: tokOf(i) })), max: Math.max(d.max ?? 0, ...items.map((i) => i.v), 1), ans: R && scene.values.ans !== undefined ? scene.values.ans : null, next: ansBar };
  }
  const chess = orig.endsWith('chess-board');
  const isGrid = /-grid-/.test(setting) && scene.visual?.kind === 'grid';
  if ((chess && setting.startsWith('board.')) || isGrid) {
    const d = scene.visual?.data as (BoardData & { cells?: { x: number; y: number; label?: L }[] }) | undefined;
    if (scene.visual?.kind !== 'grid' || !d) return null;
    const cols = scene.values.cols ?? d.cols;
    const rows = scene.values.rows ?? d.rows;
    if (!cols || !rows || cols > 12 || rows > 12 || cols * rows > 100) return null;
    const cells = (d.cells ?? []).slice(0, 60).map((c) => ({ x: c.x, y: c.y, token: chess ? (pieceOfLabel(c.label?.fr) ?? '') : tokenOf(glyphName(c.label?.[locale === 'fr' ? 'fr' : 'en'] ?? c.label?.fr, fallback)) })).filter((c) => c.token);
    if (cells.some((c) => c.x < 1 || c.y < 1 || c.x > cols || c.y > rows)) return null;
    const after = R ? d.after : undefined;
    return {
      kind: 'board', world, cols, rows, yUp: chess, checker: chess ? 'chess' : 'mat', dark: chess && setting.split('.')[1] === 'dark', cells,
      arrows: after?.arrows?.map((a) => ({ from: a.from, to: a.to, via: a.via })) ?? null,
      marks: after?.marks?.map((m) => ({ x: m.x, y: m.y, good: m.tone === 'good' })) ?? null,
      ans: R && scene.values.ans !== undefined ? scene.values.ans : null,
    };
  }
  return null;
}
