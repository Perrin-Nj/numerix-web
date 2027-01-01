// 3D plans of the echecs and medecine worlds: charts (bars and pictographs) and boards (chess boards, picture grids). Pure, like plan.ts.
import { numbersIn } from '../bind';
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
/** A chess piece token from a visual label: the black pieces ("chess-pawn-b") are the dark colourway. */
const chessTok = (l?: string) => {
  const p = pieceOfLabel(l);
  return p ? (/-b$/.test(l ?? '') ? `${p}-b` : p) : '';
};
/** Moves the seed only tells in words (no arrows in its picture): the path of the reveal, drawn on the board. */
const SQ = (x: number, y: number) => ({ x, y });
const WORD_PATHS: Record<string, { arrows: { from: { x: number; y: number }; to: { x: number; y: number }; via?: { x: number; y: number } }[]; marks?: { x: number; y: number; tone: string }[]; labels?: { x: number; y: number; text: string }[] }> = {
  'echecs.parcours.008': { arrows: [{ from: SQ(1, 1), to: SQ(3, 1) }, { from: SQ(3, 1), to: SQ(5, 1) }, { from: SQ(5, 1), to: SQ(8, 1) }] },
  'echecs.parcours.009': { arrows: [{ from: SQ(2, 2), to: SQ(2, 4) }, { from: SQ(2, 4), to: SQ(2, 5) }, { from: SQ(2, 5), to: SQ(2, 6) }, { from: SQ(2, 6), to: SQ(2, 7) }, { from: SQ(2, 7), to: SQ(2, 8) }] },
  'echecs.cases.016': { arrows: [], marks: [6, 7, 8].map((x) => ({ x, y: 1, tone: 'good' })) },
  'echecs.cases.017': { arrows: [], marks: [1, 3, 4, 6].map((x) => ({ x, y: 1, tone: 'good' })) },
  'echecs.cases.018': { arrows: [], marks: [{ x: 5, y: 1, tone: 'info' }] },
  'echecs.cases.019': { arrows: [], marks: [3, 4, 5].map((x) => ({ x, y: 1, tone: 'good' })) },
  'echecs.parcours.015': { arrows: [{ from: SQ(1, 1), to: SQ(1, 4) }] },
  'echecs.parcours.016': { arrows: [{ from: SQ(7, 1), to: SQ(4, 1) }] },
  'echecs.parcours.017': { arrows: [{ from: SQ(2, 1), to: SQ(7, 1) }] },
  'echecs.parcours.018': { arrows: [{ from: SQ(1, 3), to: SQ(1, 5) }], marks: [{ x: 1, y: 5, tone: 'good' }], labels: [{ x: 1, y: 5, text: '5' }] },
  'echecs.motifs.024': { arrows: [{ from: SQ(3, 1), to: SQ(6, 4) }] },
  'echecs.motifs.023': { arrows: [{ from: SQ(4, 4), to: SQ(5, 5) }] },
};
/** One object per card when every card names a piece or a place to sit ("tour", "2 rangées de 10"); null otherwise. */
const PIECE_RE: [RegExp, string][] = [[/\b(pions?|pawns?)\b/i, 'pawn'], [/\b(tours?|rooks?)\b/i, 'rook'], [/\b(cavaliers?|knights?)\b/i, 'knight'], [/\b(fous?|bishops?)\b/i, 'bishop'], [/\b(dames?|reines?|queens?)\b/i, 'queen'], [/\b(rois?|kings?)\b/i, 'king'], [/rang[ée]es?|\brows?\b|chaises?|chairs?/i, 'chair']];
const cardTokens = (labels: string[]): string[] | undefined => {
  const t = labels.map((l) => PIECE_RE.find(([re]) => re.test(l))?.[1]);
  return t.every(Boolean) ? (t as string[]) : undefined;
};
/** Pictures the seed leaves bare, completed by id (the seed has no pieces or squares for them). */
const BOARD_OVERRIDE: Record<string, { cols: number; rows: number; cells: { x: number; y: number; token: string }[] }> = { 'echecs.parcours.009': { cols: 3, rows: 8, cells: [{ x: 2, y: 2, token: 'pawn' }] } }; // a pawn walks up a file, never along a rank
const ANS_AT: Record<string, { x: number; y: number }> = { 'echecs.motifs.024': { x: 6, y: 4 }, 'echecs.parcours.013': { x: 3, y: 3 } };
const V2_TRAYS = new Set(['partie.001', 'partie.002', 'partie.003', 'partie.004', 'partie.005', 'partie.006', 'partie.009', 'partie.010', 'partie.012', 'partie.015', 'partie.019', 'partie.020', 'partie.021', 'partie.022'].map((x) => 'echecs.' + x));
const HIGH_VIEW = new Set(['echecs.parcours.009', 'echecs.parcours.018']);
const LIVE_IDS = new Set<string>(["echecs.aire.001","echecs.aire.002","echecs.aire.004","echecs.aire.005","echecs.aire.008","echecs.cases.001","echecs.cases.003","echecs.cases.006","echecs.cases.010","echecs.cases.013","echecs.cases.015","echecs.contour.001","echecs.contour.002","echecs.contour.003","echecs.contour.004","echecs.contour.005","echecs.contour.006","echecs.contour.009","echecs.contour.010","echecs.motifs.001","echecs.motifs.009","echecs.parcours.001","echecs.parcours.002","echecs.parcours.005","echecs.parcours.006","echecs.parcours.010","echecs.parcours.015","echecs.partie.007","echecs.partie.011","echecs.partie.018","echecs.partie.023","echecs.partie.025","echecs.tournoi.006","echecs.valeurs.001","echecs.valeurs.002","echecs.valeurs.003","echecs.valeurs.004","echecs.valeurs.005","echecs.valeurs.007","echecs.valeurs.016","echecs.valeurs.017","echecs.valeurs.018","echecs.valeurs.019","echecs.valeurs.020","echecs.tournoi.006"]); // released scenes: their board picture stays exactly as shipped
const BARE_IDS = new Set(['echecs.partie.014']); // equal rows of pawns on a counting grid: no coordinates, no black pawns on a first rank
const EXTRA_REVEAL: Record<string, { x: number; y: number; token: string }[]> = { 'echecs.motifs.016': [3, 6, 9, 12].map((x) => ({ x, y: 1, token: 'pawn' })) };
const EXTRA_ALWAYS: Record<string, { x: number; y: number; token: string }[]> = { 'echecs.combinaisons.007': [{ x: 1, y: 1, token: 'pawn' }] };
const SQUARES_LIT: Record<string, 'dark' | 'all'> = { 'echecs.motifs.013': 'dark', 'echecs.combinaisons.007': 'all' };
/** The echecs people and chairs: a player with hair and a seat in the hall's colours, not the space crew or the clinic bench. */
const clubToken = (w: string) => (w === 'person' ? 'player' : w === 'chair' ? 'seat' : tokenOf(w));
const bs0 = String.fromCharCode(92);
const known = (o: string) => WT.has(o) || ['person', 'star', 'crew'].includes(o);

export function worldPlan(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  if (scene.spec.brief?.id === 'echecs.cases.011') {
    // four pieces on row 4: they stand on a real board; the reveal writes 1 to 4 on them from the left
    const bd = scene.visual?.data as { cols?: number; rows?: number; cells?: { x: number; y: number; label?: { fr?: string } }[] } | undefined;
    const cs = (bd?.cells ?? []).map((c) => ({ x: c.x, y: c.y, token: chessTok(c.label?.fr) })).filter((c) => c.token);
    if (!bd?.cols || !bd.rows || !cs.length) return null;
    const order = [...cs].sort((a, b) => a.x - b.x);
    return { kind: 'board', world: 'echecs', cols: bd.cols, rows: bd.rows, yUp: true, checker: 'chess', dark: false, cells: cs, arrows: null, marks: null, ans: null, labels: scene.revealed ? order.map((c, k) => ({ x: c.x, y: c.y, text: String(k + 1) })) : undefined };
  }
  const world = scene.spec.archetype.split('.')[0]!;
  const orig = scene.spec.fb ?? scene.spec.archetype; // the 2.5D archetype this scene replaces (the router records it as `fb` once it draws in 3D)
  const R = scene.revealed;
  const setting = scene.spec.setting;
  const pl = (scene.visual?.data as { plates?: { t?: string[]; rank?: number[]; pair?: string[]; right?: string[] } } | undefined)?.plates;
  if (pl?.t && pl.t.length >= 2 && pl.t.length <= 6 && pl.t.every((x) => x)) {
    const noun = (scene.spec.requires ?? []).find((r) => known(r) && !['clock', 'scale'].includes(r));
    const hasPair = pl.pair?.some((x) => x) ?? false;
    const generic = world === 'echecs' ? (pl.t.every((t) => /^[a-h][1-8]$/.test(t.trim())) ? 'pawn' : 'board') : 'card'; // cards of the club are squares of a board, not pink blobs
    return { kind: 'tags', compact: (pl.right || /partie\.01[23]$/.test(scene.spec.brief?.id ?? '')) && !LIVE_IDS.has(scene.spec.brief?.id ?? '') ? true : undefined, token: noun ? (['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'].includes(noun) ? noun : tokenOf(noun)) : generic, tokens: cardTokens(pl.t) ?? (noun && ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'].includes(noun) && !hasPair && !pl.right ? pl.t.map(() => noun) : undefined), plain: world === 'echecs', labels: pl.t, win: null, rank: R && pl.rank?.length === pl.t.length ? pl.rank : null, pair: R && hasPair && pl.pair?.length === pl.t.length ? pl.pair : null, ...matchCols(pl, R), ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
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
    if (v.len && !v.w) {
      // a roll of ribbon and the boards it could edge: the answer (a board) is drawn at the reveal from its own text
      const nums = numbersIn(scene.shown ?? '');
      const sq = /carr|square/i.test(scene.shown ?? '');
      const w0 = nums[0];
      const h0 = sq ? nums[0] : nums[1];
      const ok = R && w0 && h0 && w0 <= 10 && h0 <= 8;
      return v.len <= 36 ? { kind: 'ribbon', len: v.len, board: ok ? { w: w0!, h: h0! } : null } : null;
    }
    const w = v.w;
    if (!w) return null;
    if (m0 === 'area2' || m0 === 'perim2') {
      const per = m0 === 'perim2';
      const h = v.h ?? w;
      const w2 = v.w2 ?? 0;
      const h2 = v.h2 ?? w2;
      if (!w2 || w > 12 || h > 10 || w2 > 12 || h2 > 10) return null;
      const tot = (a: number, b: number) => (per ? 2 * (a + b) : a * b);
      return { kind: 'rect', mode: per ? 'perim' : 'area', w, h, unit: unit === 'u' ? '' : unit, cols: w, rows: h, total: R ? tot(w, h) : null, second: { w: w2, h: h2, total: R ? tot(w2, h2) : null } };
    }
    if (v.w2 !== undefined) return null;
    const mode = m0 === 'area' ? 'area' : m0 === 'perim' ? 'perim' : m0 === 'frame' ? 'frame' : null;
    if (!mode) return null;
    const h = mode === 'frame' ? w : (v.h ?? w);
    const cols = Math.min(w, 12);
    const rows = Math.min(h, 10);
    const total = mode === 'area' ? w * h : mode === 'perim' ? 2 * (w + h) * (v.k !== undefined ? v.k : 1) - (v.door ?? 0) : w * w - (w - 2) * (w - 2);
    void obj;
    return { kind: 'rect', mode, w, h, unit: unit === 'u' ? '' : unit, cols: mode === 'frame' ? Math.min(w, 10) : cols, rows: mode === 'frame' ? Math.min(w, 10) : rows, total: R ? total : null, k: v.k, claim: v.claim, door: v.door };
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
  if (orig === 'echecs.combo' && setting.startsWith('die')) return { kind: 'dice', faces: R && scene.values.faces !== undefined ? scene.values.faces : null };
  if (orig === 'echecs.combo' && setting.startsWith('pairs')) {
    const n = scene.values.n;
    if (!n || n < 3 || n > 8) return null;
    const times = setting.includes('x2') ? 2 : 1;
    return { kind: 'pairs', n, times, total: R ? ((n * (n - 1)) / 2) * times : null };
  }
  if (orig === 'echecs.combo' && setting.startsWith('three')) {
    const { a, b, c } = scene.values;
    if (!a || !b || !c || a > 6 || b > 6 || c > 6) return null;
    return { kind: 'mult', factors: [{ token: 'board', n: a }, { token: 'set', n: b }, { token: 'trophy', n: c }], total: R ? a * b * c : null };
  }
  if (orig === 'echecs.combo' && setting.startsWith('grid.')) {
    const { a, b } = scene.values;
    if (!a || !b || a > 12 || b > 12 || a * b > 90) return null;
    if (a <= 6 && b <= 6) {
      const stickers = scene.spec.brief?.id === 'echecs.combinaisons.003'; // colours of ribbon x stickers (pawn, knight, rook): badges; boards x piece sets otherwise
      return { kind: 'combos', a, b, tokA: stickers ? 'disc' : 'board', tokB: stickers ? ['pawn', 'knight', 'rook', 'bishop', 'queen', 'king'].slice(0, b) : ['set'], rowTints: stickers, total: R ? a * b : null };
    }
    return { kind: 'array', token: 'badge', holder: 'row', n: a, m: b, total: R ? a * b : null };
  }
  if (orig === 'echecs.stairs' && setting.startsWith('hops')) {
    const { step, max } = scene.values;
    if (!step || !max || step < 2 || max / step > 12) return null;
    const ans = R && scene.shown && /^\d+$/.test(scene.shown) ? Number(scene.shown) : null;
    const upTo = ans !== null && ans % step === 0 ? ans - step : 2 * step;
    return { kind: 'chain', token: 'pawn', vals: Array.from({ length: upTo / step + 1 }, (_, i) => i * step), next: ans !== null && ans % step === 0 ? ans : null, rule: false, step: null };
  }
  const stairs0 = orig === 'echecs.stairs';
  const fallback = stairs0 ? (WT.has(setting.split('.')[1] ?? '') ? setting.split('.')[1]! : glyphName(setting.split('.')[1], 'pawn')) : glyphName(setting.split('-').pop(), world === 'echecs' ? 'pawn' : 'cell');
  const stairs = orig === 'echecs.stairs' && (scene.visual?.kind === 'bars' || scene.visual?.kind === 'pictograph');
  if (orig === 'echecs.hall-groups') {
    const [hm = '', obj = '', holder = ''] = setting.split('.');
    const v = scene.values;
    const what = obj === 'pieces' ? 'pawn' : obj;
    if (!known(what)) return null;
    if (hm === 'array') {
      const { n, m } = v;
      const empty = v.empty ?? 0;
      const reserved = v.res ?? 0;
      const extra = v.x ?? 0;
      const mult = v.tok ?? 1;
      if (!n || !m || n > 24 || m > 24 || n * m > 240 || empty < 0 || empty >= n * m || reserved >= n || mult > 4) return null;
      const total = R ? (n - reserved) * m * mult - empty + extra : null;
      return { kind: 'array', legacy: LIVE_IDS.has(scene.spec.brief?.id ?? '') || undefined, est: R && scene.shown?.startsWith('≈') ? scene.shown : undefined, token: LIVE_IDS.has(scene.spec.brief?.id ?? '') ? tokenOf(what) : clubToken(what), v2: V2_TRAYS.has(scene.spec.brief?.id ?? '') || undefined, holder, n, m, total, empty, reserved: reserved || undefined, mult: mult > 1 ? mult : undefined, extra: extra || undefined, halves: scene.spec.brief?.id === 'echecs.partie.017' || undefined, note: reserved ? (locale === 'fr' ? 'réservé' : 'kept') : undefined };
    }
    if (hm === 'divide' || hm === 'share') {
      const deal = hm === 'share';
      const a = v.total;
      const b = deal ? v.n : v.g;
      if (!a || !b || a > 100) return null;
      const holders = deal ? b : Math.floor(a / b);
      const per = deal ? Math.floor(a / b) : b;
      if (holders < 1 || holders > 13 || per < 1) return null;
      const left = a - holders * per;
      const shown = R && scene.shown && /^\d+$/.test(scene.shown) ? Number(scene.shown) : null;
      return { kind: 'share', token: clubToken(what), club: scene.spec.brief?.id !== 'echecs.tournoi.006', askLeft: shown !== null && shown === left, deal, holder: holder || 'box', a, b, holders: R ? holders : null, left: R ? left : null, asked: shown !== null && shown !== left ? shown : null };
    }
    return null;
  }
  if (scene.spec.brief?.id === 'echecs.combinaisons.002') {
    // white or black, and the openings: two kings in turn and three pawns; the product is the answer
    const openings = (scene.visual?.data as { bars?: { value: number }[] } | undefined)?.bars?.[0]?.value;
    return openings && openings <= 6 ? { kind: 'mult', factors: [{ token: 'king', n: 2, tokens: ['king', 'king-b'] }, { token: 'pawn', n: openings }], total: R ? 2 * openings : null } : null;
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
    const asksTotal = stairs && scene.spec.brief?.id === 'echecs.motifs.012'; // how many pawns in all: the steps are given, the total is asked
    const ansBar = stairs && R && !asksTotal ? (scene.values.ans ?? null) : null;
    const ptsOf = (l: string) => { const m = new RegExp(bs0 + '(' + bs0 + 's*(' + bs0 + 'd+)' + bs0 + 's*(?:points?|pts)' + bs0 + 'b', 'i').exec(l); return m ? Number(m[1]) : undefined; };
    const nameOnly = (l: string) => PIECE_RE.some(([re]) => re.test(l.replace(new RegExp(bs0 + '(.*' + bs0 + ')'), '')));
    const shownAns = R && scene.shown ? (/^\d+$/.test(scene.shown) ? Number(scene.shown) : /^≈ ?\d+$/.test(scene.shown) ? Number(scene.shown.replace(/[^0-9]/g, '')) : null) : null;
    const estText = R && scene.shown?.startsWith('≈') ? scene.shown : undefined;
    return { kind: 'bars', style, split: scene.spec.brief?.id === 'echecs.partie.017' || undefined, token: tokOf(items[0]!), pict, ghost: stairs && !asksTotal, total: asksTotal || undefined, est: estText, items: items.map((i) => ({ label: !stairs && nameOnly(i.label) && ptsOf(i.label) === undefined ? '' : ptsOf(i.label) !== undefined ? `${ptsOf(i.label)} pt` : i.label, pts: stairs ? undefined : ptsOf(i.label), v: i.v, token: tokOf(i) })), max: Math.max(d.max ?? 0, ...items.map((i) => i.v), 1), ans: R ? (scene.values.ans ?? shownAns) : null, next: ansBar ?? (stairs && !asksTotal && !LIVE_IDS.has(scene.spec.brief?.id ?? '') ? shownAns : null) };
  }
  if (orig === 'echecs.chess-board' && setting.startsWith('corner')) {
    const { cols, rows, k } = scene.values;
    if (!cols || !rows || !k || k >= cols || k >= rows || cols > 12 || rows > 10) return null;
    return { kind: 'rect', mode: 'area', w: cols, h: rows, unit: '', cols, rows, total: R ? cols * rows - k * k : null, cut: { w: k, h: k } };
  }
  if (orig === 'echecs.chess-board' && setting.startsWith('pattern')) {
    const d = scene.visual?.data as { cells?: { x: number; y: number; label?: L }[] } | undefined;
    const base = (d?.cells ?? []).slice().sort((a, b) => a.x - b.x).map((c) => chessTok(c.label?.fr)).filter((t) => !!t);
    const len = scene.values.len;
    if (!base.length || !len || len > 20) return null;
    let per = base.length;
    for (let p = 1; p < base.length; p++) if (base.every((t, i) => t === base[i % p])) { per = p; break; }
    const toks = Array.from({ length: len }, (_, i) => base[i % per]!);
    const ans = R && scene.values.ans !== undefined ? scene.values.ans : null;
    const asked = ans === null ? null : [...new Set(toks)].find((t) => toks.filter((x) => x === t).length === ans) ?? null;
    const cols = Math.min(len, 10);
    return {
      kind: 'board', world, cols, rows: Math.ceil(len / 10), yUp: false, checker: 'chess', dark: false, bare: true,
      cells: toks.map((t, i) => ({ x: (i % 10) + 1, y: Math.floor(i / 10) + 1, token: t })), arrows: null,
      marks: asked ? toks.flatMap((t, i) => (t === asked ? [{ x: (i % 10) + 1, y: Math.floor(i / 10) + 1, good: true }] : [])) : null, ans,
    };
  }
  const chess = orig.endsWith('chess-board');
  const isGrid = /-grid-/.test(setting) && scene.visual?.kind === 'grid';
  if ((chess && setting.startsWith('board.')) || isGrid) {
    const d = scene.visual?.data as (BoardData & { cells?: { x: number; y: number; label?: L }[] }) | undefined;
    if (scene.visual?.kind !== 'grid' || !d) return null;
    const cols = scene.values.cols ?? d.cols;
    const rows = scene.values.rows ?? d.rows;
    if (!cols || !rows || cols > 12 || rows > 12 || cols * rows > 100) return null;
    const cells = (d.cells ?? []).slice(0, 60).map((c) => ({ x: c.x, y: c.y, token: chess ? chessTok(c.label?.fr) : tokenOf(glyphName(c.label?.[locale === 'fr' ? 'fr' : 'en'] ?? c.label?.fr, fallback)) })).filter((c) => c.token);
    if (cells.some((c) => c.x < 1 || c.y < 1 || c.x > cols || c.y > rows)) return null;
    const word = R && !d.after?.arrows?.length ? WORD_PATHS[scene.spec.brief?.id ?? ''] : undefined;
    const after = R ? (word ? { arrows: word.arrows, marks: word.marks } : d.after) : undefined;
    const shownN = R && scene.shown && /^\d+$/.test(scene.shown) ? Number(scene.shown) : null;
    const labels = chess ? (d.cells ?? []).flatMap((c) => { const t = c.label?.[locale]; return t && /^\d+$/.test(t) ? [{ x: c.x, y: c.y, text: t }] : []; }) : [];
    const id = scene.spec.brief?.id ?? '';
    const ov = BOARD_OVERRIDE[id];
    const bare = BARE_IDS.has(id);
    const estB = R && !LIVE_IDS.has(id) && scene.shown?.startsWith('≈') ? scene.shown : undefined; // released scenes keep what they show
    const everySquare = (keep: (x: number, y: number) => boolean) => Array.from({ length: cols * rows }, (_, i) => ({ x: (i % cols) + 1, y: Math.floor(i / cols) + 1 })).filter((q) => keep(q.x, q.y)).map((q) => ({ ...q, good: true }));
    const wholeBoard = R && SQUARES_LIT[id] ? everySquare((x, y) => (SQUARES_LIT[id] === 'dark' ? (x + y) % 2 === 0 : true)) : null;
    return {
      kind: 'board', world, labels: [...labels, ...(word?.labels ?? [])].length ? [...labels, ...(word?.labels ?? [])] : undefined, bare: bare || undefined, ansAt: ANS_AT[id], high: HIGH_VIEW.has(id) || undefined, legacy: LIVE_IDS.has(id) || undefined, cols: ov?.cols ?? cols, rows: ov?.rows ?? rows, yUp: chess, checker: chess ? 'chess' : 'mat', dark: chess && setting.split('.')[1] === 'dark',
      cells: [...(ov ? ov.cells : cells.map((c) => (bare ? { ...c, token: c.token.replace(/-b$/, '') } : c))), ...(EXTRA_ALWAYS[id] ?? []), ...(R ? (EXTRA_REVEAL[id] ?? []) : [])],
      arrows: after?.arrows?.map((a) => ({ from: a.from, to: a.to, via: a.via })) ?? null,
      marks: wholeBoard ?? after?.marks?.map((m) => ({ x: m.x, y: m.y, good: m.tone === 'good' })) ?? null,
      ans: R ? (scene.values.ans ?? shownN ?? (estB ? Number(estB.replace(/[^0-9]/g, '')) : null)) : null,
      est: estB,
    };
  }
  return null;
}
