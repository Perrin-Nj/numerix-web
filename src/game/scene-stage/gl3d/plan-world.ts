// 3D plans of the echecs world: charts (bars and pictographs) and boards (chess boards, picture grids). Pure, like plan.ts.
import { numbersIn } from '../bind';
import { glyphName } from '../kit/glyphs';
import type { ResolvedScene } from '../spec';
import { pieceOfLabel, type BoardData } from '../worlds/echecs/legal';
import { tokenOf } from './geo';
import { WORLD_TOKENS as WT } from './tokens';
import { matchCols, type BayPlan } from './plan';

type L = { fr?: string; en?: string };
/** The species or thing a label or icon names (fr or en), else null: every bar draws what its own label says. */
const SPECIES: [RegExp, string][] = [[/oiseau|perroquet|canari|bird|parrot/i, 'bird'], [/lapin|rabbit|bunny/i, 'rabbit'], [/\bchats?\b|chatons?|\bcats?\b|kittens?/i, 'cat'], [/chien|chiot|dog|puppy/i, 'dog'], [/hamster/i, 'hamster'], [/cochon d.inde|guinea/i, 'guinea'], [/furet|ferret/i, 'ferret'], [/souris|mouse/i, 'mouse'], [/girafe|giraffe/i, 'giraffe'], [/peluche|plush|teddy/i, 'plush'], [/carotte|carrot/i, 'carrot'], [/pansement|bandage/i, 'bandage']];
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
const WORD_PATHS: Record<string, { arrows: { from: { x: number; y: number }; to: { x: number; y: number }; via?: { x: number; y: number } }[]; marks?: { x: number; y: number; tone: string }[] }> = {
  'echecs.parcours.008': { arrows: [{ from: SQ(1, 1), to: SQ(3, 1) }, { from: SQ(3, 1), to: SQ(5, 1) }, { from: SQ(5, 1), to: SQ(8, 1) }] },
  'echecs.parcours.009': { arrows: [{ from: SQ(1, 1), to: SQ(3, 1) }, { from: SQ(3, 1), to: SQ(4, 1) }, { from: SQ(4, 1), to: SQ(5, 1) }, { from: SQ(5, 1), to: SQ(6, 1) }, { from: SQ(6, 1), to: SQ(7, 1) }] },
  'echecs.parcours.015': { arrows: [{ from: SQ(1, 1), to: SQ(1, 4) }] },
  'echecs.parcours.016': { arrows: [{ from: SQ(7, 1), to: SQ(4, 1) }] },
  'echecs.parcours.017': { arrows: [{ from: SQ(2, 1), to: SQ(7, 1) }] },
  'echecs.parcours.018': { arrows: [{ from: SQ(1, 3), to: SQ(1, 5) }] },
  'echecs.motifs.024': { arrows: [{ from: SQ(3, 1), to: SQ(6, 4) }] },
  'echecs.motifs.023': { arrows: [{ from: SQ(4, 4), to: SQ(5, 5) }] },
};
/** One object per card when every card names a piece or a place to sit ("tour", "2 rangées de 10"); null otherwise. */
const PIECE_RE: [RegExp, string][] = [[/\b(pions?|pawns?)\b/i, 'pawn'], [/\b(tours?|rooks?)\b/i, 'rook'], [/\b(cavaliers?|knights?)\b/i, 'knight'], [/\b(fous?|bishops?)\b/i, 'bishop'], [/\b(dames?|reines?|queens?)\b/i, 'queen'], [/\b(rois?|kings?)\b/i, 'king'], [/rang[ée]es?|\brows?\b|chaises?|chairs?/i, 'chair']];
const cardTokens = (labels: string[]): string[] | undefined => {
  const t = labels.map((l) => PIECE_RE.find(([re]) => re.test(l))?.[1]);
  return t.every(Boolean) ? (t as string[]) : undefined;
};
/** What each card of a sort or match shows when its text is a time, a mass or drops: a clock at that time, a platform scale, a drop (the card is the thing, not a generic animal). */
export function iconsOf(labels: string[], text = ''): string[] | null {
  const tm = labels.map((l) => /^\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?\s*$/i.exec(l));
  if (tm.every(Boolean)) return tm.map((m) => `clock:${m![1]}:${m![2] ?? 0}`);
  if (labels.every((l) => /^\s*\d+([.,]\d+)?\s*(kg|g)\b(\s*\d+\s*g)?\s*$/i.test(l))) return labels.map(() => 'weight');
  if (labels.every((l) => /\b(gouttes?|drops?)\b/i.test(l))) return labels.map(() => (/plant/i.test(text) ? 'plant' : /robot/i.test(text) ? 'robot' : 'drop'));
  const mt = labels.map((l) => /(\d+) (?:sur|by) (\d+)\s*$/i.exec(l));
  if (mt.every(Boolean)) return mt.map((m) => `mat:${m![1]}:${m![2]}`);
  const noun = labels.map((l) => (/bo[iî]te|\bbox\b/i.test(l) ? 'box' : /\bbols?\b|bowl|gamelle/i.test(l) ? 'bowl' : /\bsacs?\b|\bbags?\b/i.test(l) ? 'bag' : null));
  if (noun.every(Boolean)) return noun as string[];
  return null;
}
/** The objects each sorted card stands for: a day of the register is a row of its visits (pictograph rows or bar values read by label). */
function countsOf(scene: ResolvedScene, labels: string[], locale: 'fr' | 'en'): { counts: number[]; ctoken: string } | null {
  const d = scene.visual?.data as { rows?: { label?: L; count: number; icon?: string }[]; bars?: { label?: L; value: number; icon?: string }[] } | undefined;
  const src = [...(Array.isArray(d?.rows) ? d!.rows! : []).map((r) => ({ l: r.label?.[locale] ?? '', n: r.count, icon: r.icon })), ...(Array.isArray(d?.bars) ? d!.bars! : []).map((b) => ({ l: b.label?.[locale] ?? '', n: b.value, icon: b.icon }))];
  const counts = labels.map((t) => src.find((x) => x.l && t.toLowerCase().startsWith(x.l.toLowerCase()))?.n);
  if (!counts.length || counts.some((n) => !(typeof n === 'number' && n >= 1 && n <= 15))) return null;
  return { counts: counts as number[], ctoken: tokenOf(speciesOf(src[0]?.icon, src[0]?.l) ?? 'cell') };
}
const THINGS: [RegExp, string][] = [[/pansement|bandage/i, 'bandage'], [/autocollant|sticker/i, 'star'], [/croquette|kibble/i, 'kibble'], [/biscuit|friandise|treat/i, 'treat'], [/gant|glove/i, 'glove'], [/carotte|carrot/i, 'carrot'], [/goutte|drop/i, 'drop']];
/** "A box holds 10 stickers, Lea has 3 boxes" or "each cat gets 8 biscuits, 5 cats": n holders (boxes, bags, pets) each with m things, drawn as that, from the story text. null when the text is not that shape or the total would not be n x m. */
function groupsOf(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  const t = scene.text ?? '';
  const v = scene.visual;
  if (scene.spec.archetype.split('.')[0] !== 'medecine' || !t || /environ|about|approx|\d+ (?:jours?|days?|semaines?|weeks?|mois|months?)|en (?:une |un )?(?:semaine|mois|week|month)/i.test(t)) return null;
  // "23 pansements dans des trousses de 5": full holders and a part-filled last one (empty places shown dark); "4 boîtes de 12, 10 utilisés": the used ones leave at the reveal
  const rem = /(\d+)\s+([A-Za-zÀ-ÿ-]+)[^.?]*?(?:dans des|dans|in)\s+(?:des\s+)?([A-Za-zÀ-ÿ-]+)\s+de\s+(\d+)/i.exec(t);
  const grp = /groupes? de (\d+) ([A-Za-zÀ-ÿ-]+)/i.exec(t);
  let T = 0;
  let mm = 0;
  let thingW = '';
  if (rem) {
    T = Number(rem[1]);
    thingW = rem[2]!;
    mm = Number(rem[4]);
  } else if (grp) {
    mm = Number(grp[1]);
    thingW = grp[2]!;
    T = [...t.matchAll(new RegExp(`(\\d+) ${grp[2]}`, 'gi'))].map((x) => Number(x[1])).find((x) => x !== mm) ?? 0;
  }
  if (!T && v?.kind === 'grid') {
    const dg = v.data as { cols?: number; rows?: number; cells?: { label?: L }[] } | undefined;
    const cl2 = dg?.cells ?? [];
    const gl = (cl2[0]?.label?.fr ?? '').replace(/^img:/, '');
    if (dg?.cols && dg.rows && cl2.length > 0 && cl2.length < dg.cols * dg.rows && cl2.every((q) => /^img:/.test(q.label?.fr ?? '')) && THINGS.some(([re]) => re.test(gl))) {
      T = cl2.length;
      mm = dg.cols;
      thingW = gl;
    }
  }
  const shownText = scene.revealed ? (scene.shown && !scene.shown.startsWith('@') ? scene.shown : ansOf(scene) !== null ? String(ansOf(scene)) : null) : null;
  if (T > 0 && mm >= 2 && mm <= 12 && v?.kind === 'grid') {
    const thing = THINGS.find(([re]) => re.test(thingW))?.[1];
    const nn = Math.ceil(T / mm);
    if (thing && nn >= 2 && nn <= 9) return { kind: 'array', token: thing, holder: 'tray', n: nn, m: mm, total: scene.revealed ? T : null, empty: nn * mm - T, say: shownText, look: (nn * 7 + mm) % 3 };
  }
  if (v?.kind === 'pictograph') {
    const rows2 = (v.data as { rows?: { label?: L; count: number; icon?: string }[] } | undefined)?.rows ?? [];
    const bx = rows2.length === 2 ? /(?:bo[iî]tes?|boxes|trousses?) de (\d+)/i.exec(rows2[0]!.label?.[locale] ?? '') : null;
    if (bx && /utilis|used|donn|given/i.test(rows2[1]!.label?.[locale] ?? '') && rows2[0]!.count >= 2 && rows2[0]!.count <= 9 && Number(bx[1]) <= 24) {
      return { kind: 'array', token: 'bandage', holder: 'tray', n: rows2[0]!.count, m: Number(bx[1]), total: scene.revealed ? rows2[0]!.count * Number(bx[1]) : null, used: rows2[1]!.count, say: shownText };
    }
  }
  let n = 0;
  let holderWord = '';
  if (v?.kind === 'pictograph') {
    const rows = ((v.data as { rows?: { label?: L; count: number; icon?: string }[] } | undefined)?.rows ?? []);
    if (rows.length !== 1) return null;
    n = rows[0]!.count;
    holderWord = `${rows[0]!.label?.[locale] ?? ''} ${rows[0]!.icon ?? ''}`;
  } else if (v?.kind === 'grid') {
    const d = v.data as { cols?: number; rows?: number; cells?: { label?: L }[] } | undefined;
    if (!d?.rows || !d.cols || (d.cells ?? []).length !== d.rows * d.cols) return null;
    n = d.rows;
    holderWord = t;
  } else return null;
  const m1 = /(?:contient|contiennent|chaque|chacun|chacune|each|holds?|per)[^.?]*?(\d+)[ ]+([A-Za-zÀ-ÿ-]+)/i.exec(t) ?? /(\d+)[ ]+([A-Za-zÀ-ÿ-]+)[ ]+(?:par|dans chaque|in each|each)/i.exec(t);
  if (!m1) return null;
  const m = Number(m1[1]);
  const thing = THINGS.find(([re]) => re.test(m1[2]!))?.[1];
  if (!thing || !(n >= 2 && n <= 9) || !(m >= 2 && m <= 24) || scene.revealed && scene.values.ans !== undefined && scene.values.ans !== n * m) return null;
  const pet = speciesOf(holderWord);
  const box = /bo[iî]tes?|boxes|box/i.test(holderWord) ? 'tray' : /sacs?|bags?/i.test(holderWord) ? 'bag' : /bols?|bowls?/i.test(holderWord) ? 'bowl' : /sachets?|trousses?|paquets?|packs?/i.test(holderWord) ? 'tray' : null;
  if (!pet && !box) return null;
  return { kind: 'array', token: thing, holder: pet ? `pet:${pet}` : box!, n, m, total: scene.revealed ? n * m : null, look: (n * 7 + m) % 3 };
}
/** The answer as a number once released: the bound answer, else the number the badge shows (a chart sum is not always bound). */
const ansOf = (scene: ResolvedScene): number | null => (!scene.revealed ? null : scene.values.ans !== undefined ? scene.values.ans : scene.shown && /^[0-9]+$/.test(scene.shown) ? Number(scene.shown) : null);
/** Flask cards ("Après 12 gouttes" of a flask of 30): what is left in each, shown at the reveal ("reste 18"). */
const leftOf = (scene: ResolvedScene, labels: string[]): string[] | null => {
  const flask = /(?:de|of) (\d+) (?:gouttes?|drops?)/i.exec(scene.text ?? '');
  const drops = labels.map((l) => /(\d+) (?:gouttes?|drops?)/i.exec(l));
  return scene.revealed && flask && drops.every(Boolean) ? drops.map((m) => `→ ${Number(flask[1]) - Number(m![1])}`) : null;
};
/** The plaster a row names ("bleus", "à pois", "rayés"): the colour or pattern is the story's own. */
const plasterOf = (label: string): string => (/bleu|blue/i.test(label) ? 'plaster:blue' : /vert|green/i.test(label) ? 'plaster:green' : /rouge|red/i.test(label) ? 'plaster:red' : /rose|pink/i.test(label) ? 'plaster:pink' : /jaune|yellow/i.test(label) ? 'plaster:yellow' : /pois|dot/i.test(label) ? 'plaster:dots' : /ray|strip/i.test(label) ? 'plaster:stripes' : 'plaster');
const known = (o: string) => WT.has(o) || ['person', 'star', 'crew'].includes(o);

type Row = { label?: L; count: number; icon?: string };
/** The story's own props (rule: the story text reaches the plan): a plush with plasters, a food bag shared between cats, carrots in meal bowls. null when the story has none. */
function careOf(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  const t = scene.text ?? '';
  const R = scene.revealed;
  const v = scene.visual;
  const ans = ansOf(scene) !== null ? String(ansOf(scene)) : null;
  if (!t || scene.spec.archetype.split('.')[0] !== 'medecine') return null;
  if (v?.kind === 'pictograph') {
    const rows = ((v.data as { rows?: Row[] } | undefined)?.rows ?? []).map((r) => ({ label: r.label?.[locale] ?? '', n: r.count, icon: r.icon }));
    if (!rows.length || rows.length > 3 || rows.some((r) => !(r.n >= 1 && r.n <= 14))) return null;
    if (/peluche|ourson|teddy|plush/i.test(t) && rows.every((r) => /bandage|pansement/i.test(r.icon ?? ''))) {
      // the toy is the one the story names (a plush rabbit or giraffe; two toys when each row is a toy), the plasters have the story's colours
      const named = speciesOf(t.replace(/lapin|rabbit/i, (x) => (/peluche|plush/i.test(t) ? x : '')));
      const rowToys = rows.map((r) => (/ourson|teddy/i.test(r.label) ? 'plush' : speciesOf(r.label)));
      const two = rows.length === 2 && rowToys.every(Boolean) && new Set(rowToys).size === 2 && /deux|two/i.test(t);
      return { kind: 'care', hero: two ? rowToys[0]! : named && named !== 'plush' ? named : 'plush', hero2: two ? rowToys[1]! : undefined, heroLabel: null, rows: rows.map((r) => ({ label: r.label, token: plasterOf(r.label), n: r.n })), join: rows.length > 1, total: ans, tagAt: false };
    }
    if (/carotte|carrot/i.test(t) && rows.length === 1) {
      const per = /(\d+) (?:carottes?|carrots?)/i.exec(t);
      if (!per) return null;
      const days = Math.min(3, Math.max(1, Number(new RegExp('(' + String.fromCharCode(92) + 'd+) (?:jours?|days?)', 'i').exec(t)?.[1] ?? 1)));
      const dayWord = locale === 'fr' ? 'jour' : 'day';
      return { kind: 'care', hero: 'rabbit', heroLabel: null, rows: Array.from({ length: days }, (_, k) => ({ label: days > 1 ? `${dayWord} ${k + 1}` : rows[0]!.label, token: 'bowl', n: rows[0]!.n, per: { token: 'carrot', n: Number(per[1]) } })), join: false, total: ans, tagAt: false };
    }
  }
  const cells = v?.kind === 'grid' ? ((v.data as { cells?: { label?: L }[] } | undefined)?.cells ?? []) : [];
  if (cells.length === 1 && /^img:/.test(cells[0]!.label?.fr ?? '') && /masse|poids|weigh|unit/i.test(t)) {
    const sp1 = speciesOf(cells[0]!.label?.fr?.slice(4));
    if (sp1) return { kind: 'care', hero: 'weight', heroLabel: null, rows: [{ label: '', token: sp1, n: 1 }], join: false, total: null, tagAt: false };
  }
  const each = /(\d+) ?(kg|g)\b[^.?]*?(?:chacun|chacune|each)|(?:chaque|chacun|chacune|each)[^.?]*?(\d+) ?(kg|g)\b/i.exec(t);
  if (each && cells.length >= 2 && cells.length <= 6 && cells.every((c) => /^img:/.test(c.label?.fr ?? ''))) {
    const sp2 = speciesOf(cells[0]!.label?.fr?.slice(4));
    const val = each[1] ?? each[3];
    const unit = each[2] ?? each[4];
    if (sp2 && val) return { kind: 'care', hero: 'weight', heroLabel: null, rows: [{ label: '', token: sp2, n: cells.length, tag: `${val} ${unit}`, now: true }], join: false, total: ans, tagAt: false };
  }
  if (/\b(?:sac|bag)\b/i.test(t) && /partag|share|shared/i.test(t) && cells.length >= 2 && cells.length <= 6 && cells.every((c) => /^img:/.test(c.label?.fr ?? ''))) {
    const kg = /(\d+) ?kg/i.exec(t);
    const sp = speciesOf(cells[0]!.label?.fr?.slice(4));
    if (!kg || !sp) return null;
    const per = Number(kg[1]) / cells.length;
    if (!Number.isInteger(per)) return null;
    return { kind: 'care', hero: 'bag', heroLabel: `${kg[1]} kg`, rows: [{ label: '', token: sp, n: cells.length, tag: R ? `${per} kg` : undefined }], join: false, total: null, tagAt: R };
  }
  return null;
}

export function worldPlan(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  const world = scene.spec.archetype.split('.')[0]!;
  if (world !== 'echecs' && world !== 'medecine') return null; // 3D plans exist for the chess and medecine worlds besides the space bays
  const care = world === 'medecine' ? careOf(scene, locale) ?? groupsOf(scene, locale) : null;
  if (care) return care;
  const orig = scene.spec.fb ?? scene.spec.archetype; // the 2.5D archetype this scene replaces (the router records it as `fb` once it draws in 3D)
  const R = scene.revealed;
  const setting = scene.spec.setting;
  const pl = (scene.visual?.data as { plates?: { t?: string[]; rank?: number[]; pair?: string[]; right?: string[] } } | undefined)?.plates;
  if (pl?.t && pl.t.length >= 2 && pl.t.length <= 6 && pl.t.every((x) => x)) {
    const noun = (scene.spec.requires ?? []).find((r) => known(r) && !['clock', 'scale'].includes(r));
    const hasPair = pl.pair?.some((x) => x) ?? false;
    const generic = world === 'echecs' ? (pl.t.every((t) => /^[a-h][1-8]$/.test(t.trim())) ? 'pawn' : 'board') : 'card'; // cards of the club are squares of a board, not pink blobs
    const cs = world === 'medecine' ? countsOf(scene, pl.t, locale) : null;
    return { kind: 'tags', token: noun && !['pawn', 'rook', 'knight', 'bishop', 'queen', 'king'].includes(noun) ? tokenOf(noun) : generic, ...(world === 'medecine' ? { icons: iconsOf(pl.t, scene.text), ...cs, med: true } : { tokens: cardTokens(pl.t), plain: true }), labels: cs ? pl.t.map((x) => x.replace(/\s*:.*$/, '')) : pl.t, win: null, rank: R && pl.rank?.length === pl.t.length ? pl.rank : null, pair: R && hasPair && pl.pair?.length === pl.t.length ? pl.pair : world === 'medecine' ? leftOf(scene, pl.t) : null, ...matchCols(pl, R), ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  if (orig === 'medecine.card-row') {
    const cells = ((scene.visual?.data ?? {}) as { cells?: { label?: L }[] }).cells ?? [];
    const labels = cells.map((c) => c.label?.[locale] ?? '');
    if (!labels.length || labels.length > 6 || labels.some((t) => !t)) return null;
    const kind = setting.split('-').pop();
    const txt = R ? scene.answerText : undefined;
    const rank = kind === 'order' && txt ? txt.split(',').map((x) => Number(x) - 1) : null;
    const pair = kind === 'match' && txt ? txt.split('|') : null;
    // "semaine 1 : 300 g": a pet on a scale for every card, the needle at its mass
    const wt = labels.map((l) => /^(.+?)\s*:\s*(\d+)\s*(?:kg|g)\s*$/i.exec(l));
    const pet = speciesOf(scene.text);
    if (kind !== 'order' && kind !== 'match' && pet && wt.length >= 2 && wt.length <= 4 && wt.every(Boolean) && !wt.some((m) => /bo[iî]te|bols?|sacs?|\bbox|bowl|bag/i.test(m![1]!))) {
      const vals = wt.map((m) => Number(m![2]));
      return { kind: 'bars', style: 'scale', token: tokenOf(pet), pict: false, items: wt.map((m, i) => ({ label: m![1]!.replace(/^(semaine|week)\s*/i, (_x, w: string) => (/^s/i.test(w) ? 'sem. ' : 'wk ')), v: vals[i]!, token: tokenOf(pet) })), max: Math.max(...vals) * 1.15, ans: ansOf(scene), est: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : null };
    }
    // flasks: what is left in each at the reveal ("Après 12 gouttes" of 30 leaves 18)
    const drops = labels.map((l) => /(\d+) (?:gouttes?|drops?)/i.exec(l));
    const flask = /(?:de|of) (\d+) (?:gouttes?|drops?)/i.exec(scene.text ?? '');
    const left = R && kind === 'order' && flask && drops.every(Boolean) ? drops.map((m) => `reste ${Number(flask[1]) - Number(m![1])}`) : null;
    const noun = (scene.spec.requires ?? []).find((r) => known(r) || ['dog', 'cat', 'rabbit'].includes(r));
    return { kind: 'tags', med: true, icons: iconsOf(labels, scene.text), token: noun ? tokenOf(noun) : 'card', labels, win: null, rank: rank && rank.length === labels.length && rank.every((x) => Number.isFinite(x)) ? rank : null, pair: pair && pair.length === labels.length ? pair : left, ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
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
    const total = mode === 'area' ? w * h : mode === 'perim' ? 2 * (w + h) * (v.k !== undefined ? v.k : 1) : w * w - (w - 2) * (w - 2);
    void obj;
    return { kind: 'rect', mode, w, h, unit: unit === 'u' ? '' : unit, cols: mode === 'frame' ? Math.min(w, 10) : cols, rows: mode === 'frame' ? Math.min(w, 10) : rows, total: R ? total : null, k: v.k, claim: v.claim };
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
  if (orig === 'medecine.group-by' || orig === 'medecine.group-tens') {
    const { n, m } = scene.values;
    const glyph = scene.spec.props[1]?.id.replace(/-\d+$/, '') ?? '';
    if (!n || !m || n > 24 || m > 120 || !known(glyph)) return null;
    return { kind: 'array', token: tokenOf(glyph), holder: setting.split('-').pop() ?? 'box', n, m, total: R ? n * m : null, big: m > 24 || n * m > 240, say: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : R && ansOf(scene) !== null && ansOf(scene) !== n * m ? String(ansOf(scene)) : null }; // a question about what is left asks for more than n x m
  }
  if (orig === 'medecine.tile-floor') {
    const { cols, rows } = scene.values;
    const cells = ((scene.visual?.data ?? {}) as { cells?: unknown[] }).cells ?? [];
    if (!cols || !rows || cols > 12 || rows > 10 || !cells.length) return null;
    const shape = (cells as { x: number; y: number }[]).map((q) => ({ x: q.x, y: q.y }));
    // an L-shaped or holed floor draws only its own tiles; the total is the released answer, never n x m
    const total = R ? (scene.values.ans ?? (shape.length === cols * rows ? cols * rows : null)) : null;
    if (R && total === null) return null;
    // two colours of tile ("bleu ou jaune"): every tile keeps its own colour and the reveal lights the one the question counts
    const lab = (cells as { x: number; y: number; label?: L }[]).map((q) => ({ x: q.x, y: q.y, k: /yellow|jaune/i.test(q.label?.fr ?? '') ? 1 : /blue|bleu/i.test(q.label?.fr ?? '') ? 2 : 0 }));
    let tint: number[] | undefined;
    let askTint: number | undefined;
    if (shape.length === cols * rows && lab.some((q) => q.k === 1) ) {
      tint = Array(cols * rows).fill(2);
      lab.forEach((q) => (tint![(q.y - 1) * cols + (q.x - 1)] = q.k || 2));
      const last = (scene.text ?? '').split(/(?<=[.!])\s+/).filter((x) => x.includes('?')).pop() ?? '';
      askTint = /bleus?|blue/i.test(last) ? 2 : /jaunes?|yellow/i.test(last) ? 1 : undefined;
    } else if (lab.some((q) => q.k === 1) && shape.length < cols * rows) {
      // only the yellow tiles are listed: the others are the blue ones
      tint = Array(cols * rows).fill(2);
      lab.forEach((q) => (tint![(q.y - 1) * cols + (q.x - 1)] = 1));
      const last = (scene.text ?? '').split(/(?<=[.!])\s+/).filter((x) => x.includes('?')).pop() ?? '';
      askTint = /bleus?|blue/i.test(last) ? 2 : /jaunes?|yellow/i.test(last) ? 1 : undefined;
    }
    if (tint) return { kind: 'rect', mode: 'area', w: cols, h: rows, unit: '', cols, rows, total, tint, askTint, est: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : null };
    return { kind: 'rect', mode: 'area', w: cols, h: rows, unit: '', cols, rows, total, shape: shape.length === cols * rows ? undefined : shape, est: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : null };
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
    // the flask stands beside what it feeds: a toy robot, a cactus or a plant (never a pet receiving drops)
    const tx = scene.text ?? '';
    const pet = /robot/i.test(tx) ? 'robot' : /cactus/i.test(tx) ? 'cactus' : /jouets?|toy|teddy|peluche/i.test(tx) ? 'plush' : 'plant';
    // the same flask story is not drawn the same way twice: the layout mirrors with the numbers
    return { kind: 'vial', total, given, left: R ? (left ?? total - given) : null, pet, second: /(?:deux|two) (?:petits? |small )?(?:flacons|flasks)/i.test(tx), flip: (total + given) % 2 === 1 };
  }
  if (orig === 'medecine.waiting-room') {
    const { hour, minute = 0 } = scene.values;
    const m = /queue-(\d+)-(\d+)-([a-z.]+)/.exec(setting);
    if (hour === undefined || !m) return null;
    const pets = m[3]!.split('.').filter((x) => known(x)).slice(0, 6).map((x) => tokenOf(x));
    return { kind: 'clock', hour, minute, rockets: 1, view: 'clinic', pets: pets.length ? pets : ['dog'], say: R && scene.shown && !scene.shown.startsWith('@') ? scene.shown : null };
  }
  if (orig === 'echecs.combo' && setting.startsWith('grid.')) {
    const { a, b } = scene.values;
    if (!a || !b || a > 12 || b > 12 || a * b > 90) return null;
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
  const fallback = stairs0 ? glyphName(setting.split('.')[1], 'pawn') : glyphName(setting.split('-').pop(), world === 'echecs' ? 'pawn' : 'cell');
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
      return { kind: 'array', token: tokenOf(what), holder, n, m, total, empty, reserved: reserved || undefined, mult: mult > 1 ? mult : undefined, extra: extra || undefined, note: reserved ? (locale === 'fr' ? 'réservé' : 'kept') : undefined };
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
      return { kind: 'share', token: tokenOf(what), deal, holder: holder || 'box', a, b, holders: R ? holders : null, left: R ? left : null, asked: shown !== null && shown !== left ? shown : null };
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
    if (style === 'thermo' && items.length === 1 && R) {
      // a room that warms every hour: the reveal adds one thermometer per hour up to the asked reading
      const txt = scene.text ?? '';
      const step = Number(/(\d+) (?:degr|°)[^.]*?(?:chaque|each|every|par) ?(?:heure|hour)/i.exec(txt)?.[1] ?? /(?:chaque|each|every) heure[^.]*?(\d+)/i.exec(txt)?.[1] ?? Number.NaN);
      const goal = Number(/(?:atteint|reach(?:es)?)[^0-9]*(\d+)/i.exec(txt)?.[1] ?? Number.NaN);
      const h0 = Number(/^(\d+)/.exec(items[0]!.label)?.[1] ?? Number.NaN);
      const n = (goal - items[0]!.v) / step;
      if (step > 0 && Number.isInteger(n) && n >= 1 && n <= 5 && Number.isFinite(h0)) {
        const all = Array.from({ length: n + 1 }, (_, k) => ({ label: `${h0 + k} h`, v: items[0]!.v + k * step, token: items[0]!.icon ? undefined : undefined }));
        return { kind: 'bars', style, token: 'cell', pict, items: all, max: Math.max(d.max ?? 0, goal), ans: scene.values.ans !== undefined ? scene.values.ans : null };
      }
    }
    if (!pict && !stairs && style === 'stack' && items.length === 1 && /de (?:moins|plus)|(?:fewer|more) than|less/i.test(scene.text ?? '')) {
      // Monday has 18, Tuesday is 7 fewer: Tuesday waits as a dotted bar with its name and a question mark, and fills at the reveal
      const q2 = (scene.text ?? '').split(/(?<=[.!])\s+/).filter((x) => x.includes('?')).pop() ?? '';
      const day = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].find((dd) => new RegExp(`(^|[^\\p{L}])${dd}($|[^\\p{L}])`, 'iu').test(q2) && dd !== items[0]!.label.toLowerCase());
      if (day) return { kind: 'bars', style, token: tokOf(items[0]!), pict, ghost: true, ghostLabel: day, next: ansOf(scene), items: items.map((i) => ({ label: i.label, v: i.v, token: tokOf(i) })), max: Math.max(d.max ?? 0, items[0]!.v, 1), ans: null };
    }
    const ansBar = stairs && R ? (scene.values.ans ?? null) : null;
    // the bar a question names alone ("a quelle heure 10 h ?") keeps its value unwritten until the reveal; comparisons and totals show every value
    const asked = (() => {
      const q = (scene.text ?? '').split(/(?<=[.!])\s+/).filter((x) => x.includes('?')).pop() ?? '';
      if (/de plus|de moins|en tout|ensemble|total|différence|plus que|moins que|range|ordre|more|fewer|altogether|in all|sum|order|rank/i.test(q)) return null;
      const norm = (x: string) => ` ${x.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean).join(' ')} `;
      const hit = items.map((i, k) => (i.label && norm(q).includes(norm(i.label)) ? k : -1)).filter((k) => k >= 0);
      return hit.length === 1 ? hit[0]! : null;
    })();
    return { kind: 'bars', hide: R && ansOf(scene) !== null && asked !== null && items[asked]!.v !== ansOf(scene) ? null : asked, style, token: tokOf(items[0]!), pict, ghost: stairs, items: items.map((i) => ({ label: i.label, v: i.v, token: tokOf(i) })), max: Math.max(d.max ?? 0, ...items.map((i) => i.v), 1), ans: ansOf(scene), est: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : null, next: ansBar };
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
  if (isGrid && world === 'medecine') {
    // rows of the same animal with different lengths (a register of two days): a pictograph, one row per day
    const dd = scene.visual?.data as { cells?: { y: number; label?: L }[] } | undefined;
    const cc = dd?.cells ?? [];
    const lab0 = cc[0]?.label?.fr ?? '';
    const sp0 = /^img:/.test(lab0) ? speciesOf(lab0.slice(4)) : null;
    if (sp0 && cc.every((q) => q.label?.fr === lab0)) {
      const byRow = new Map<number, number>();
      cc.forEach((q) => byRow.set(q.y, (byRow.get(q.y) ?? 0) + 1));
      const counts = [...byRow.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
      if (counts.length >= 2 && counts.length <= 4 && new Set(counts).size > 1 && counts.every((k) => k <= 14)) {
        return { kind: 'bars', hide: null, style: 'stack', token: tokenOf(sp0), pict: true, items: counts.map((k, i) => ({ label: `${locale === 'fr' ? 'jour' : 'day'} ${i + 1}`, v: k, token: tokenOf(sp0) })), max: Math.max(...counts), ans: ansOf(scene), est: R && scene.shown && /^[≈~]/.test(scene.shown) ? scene.shown : null };
      }
    }

    // a grid of identical things in holders ("7 bols de 6 croquettes", "8 sachets de 4 pansements"): n holders each with m things, drawn as holders, not as a flat grid
    const d = scene.visual?.data as { cols?: number; rows?: number; cells?: { label?: L }[] } | undefined;
    const holder = /(sachets?|bols?|trousses?|bo[iî]tes?|plateaux?|paquets?|sacs?|bags?|bowls?|boxes|trays?|packs?)/i.exec(scene.text ?? '')?.[1]?.toLowerCase();
    const cl = d?.cells ?? [];
    const glyph = (cl[0]?.label?.fr ?? '').replace(/^img:/, '');
    const same = cl.length > 0 && cl.every((c) => /^img:/.test(c.label?.fr ?? '') && c.label?.fr === cl[0]!.label?.fr);
    const rows = d?.rows ?? 0;
    const cols = d?.cols ?? 0;
    if (holder && same && rows >= 2 && rows <= 9 && cols >= 2 && cols <= 12 && cl.length === rows * cols) {
      const tok = tokenOf(speciesOf(glyph) ?? glyphName(glyph, 'cell'));
      return { kind: 'array', token: tok, holder: /bol|bowl/.test(holder) ? 'bowl' : /sac|bag/.test(holder) ? 'bag' : 'tray', n: rows, m: cols, total: R ? (scene.values.ans ?? rows * cols) : null };
    }
  }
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
    const shownN = R && scene.shown && /^d+$/.test(scene.shown) ? Number(scene.shown) : null;
    const labels = chess ? (d.cells ?? []).flatMap((c) => { const t = c.label?.[locale]; return t && /^d+$/.test(t) ? [{ x: c.x, y: c.y, text: t }] : []; }) : [];
    return {
      kind: 'board', world, labels: labels.length ? labels : undefined, cols, rows, yUp: chess, checker: chess ? 'chess' : 'mat', dark: chess && setting.split('.')[1] === 'dark', cells,
      arrows: after?.arrows?.map((a) => ({ from: a.from, to: a.to, via: a.via })) ?? null,
      marks: after?.marks?.map((m) => ({ x: m.x, y: m.y, good: m.tone === 'good' })) ?? null,
      ans: R ? (scene.values.ans ?? shownN) : null,
    };
  }
  return null;
}
