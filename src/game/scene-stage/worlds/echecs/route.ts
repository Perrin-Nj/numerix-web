// Echecs routing: one rule per question family builds the SceneSpec of the echecs archetypes (perimeter-grid, hall-groups, compare-take,
// order-cards, combo) with every number BOUND (visual pointers, calc or the text, only where French and English agree on the index).
// A question no rule fits returns null: the shared router (route.ts) then uses its generic archetypes, and never a stand-in glyph.
import { numbersIn } from '../../bind';
import type { PilotScene } from '../../fixtures/pilot';
import { namedObjects, nounAlt } from '../../objects';
import type { BindSource, SceneSpec } from '../../spec';
import { CAMERAS } from '../../spec';
import type { RawQuestion } from '../../route';
import { movesAreLegal, type BoardData } from './legal';

type Raw = RawQuestion;
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const T = (index: number): BindSource => ({ from: 'text', index });
const V = (pointer: string): BindSource => ({ from: 'visual', pointer });
const C = (index: number): BindSource => ({ from: 'calc', index });
const ANS: BindSource = { from: 'answer', reveal_only: true };

export type Hand = Partial<{ room: 'club' | 'hall' | 'trophy'; camera: SceneSpec['camera']['preset']; light: SceneSpec['light']['key']; hook: SceneSpec['hook']['kind']; tone: number }>;
/** Hand-composed variety for the questions that deserve their own scene (room, camera, light, hook, coach and palette). Others get a hashed, still different, set. */
export const HAND: Record<string, Hand> = {
  'echecs.contour.001': { room: 'club', camera: 'dolly-in', light: 'warm-left', hook: 'ghost-finger', tone: 0 },
  'echecs.contour.002': { room: 'trophy', camera: 'rise', light: 'ceiling-lamp', hook: 'breathe-gaps', tone: 7 },
  'echecs.contour.003': { room: 'trophy', camera: 'orbit', light: 'rim-right', hook: 'plume-curl', tone: 12 },
  'echecs.contour.004': { room: 'club', camera: 'push-side', light: 'cool-top', hook: 'pop-in', tone: 5 },
  'echecs.contour.005': { room: 'club', camera: 'rise', light: 'window-morning', hook: 'plume-curl', tone: 9 },
  'echecs.contour.006': { room: 'trophy', camera: 'dolly-in', light: 'warm-left', hook: 'ghost-finger', tone: 3 },
  'echecs.contour.007': { room: 'hall', camera: 'push-side', light: 'ceiling-lamp', hook: 'breathe-gaps', tone: 14 },
  'echecs.contour.008': { room: 'hall', camera: 'orbit', light: 'cool-top', hook: 'pop-in', tone: 6 },
  'echecs.contour.009': { room: 'club', camera: 'dolly-in', light: 'rim-right', hook: 'plume-curl', tone: 17 },
  'echecs.aire.002': { room: 'hall', camera: 'rise', light: 'window-morning', hook: 'ghost-finger', tone: 1 },
  'echecs.aire.003': { room: 'club', camera: 'push-side', light: 'pastel-evening', hook: 'pop-in', tone: 11 },
  'echecs.aire.005': { room: 'club', camera: 'orbit', light: 'warm-left', hook: 'breathe-gaps', tone: 8 },
  'echecs.partie.004': { room: 'hall', camera: 'dolly-in', light: 'ceiling-lamp', hook: 'breathe-gaps', tone: 2 },
  'echecs.partie.009': { room: 'hall', camera: 'rise', light: 'cool-top', hook: 'ghost-finger', tone: 13 },
  'echecs.partie.021': { room: 'hall', camera: 'push-side', light: 'rim-right', hook: 'breathe-gaps', tone: 19 },
  'echecs.partie.010': { room: 'hall', camera: 'orbit', light: 'warm-left', hook: 'pop-in', tone: 4 },
  'echecs.partie.008': { room: 'hall', camera: 'dolly-in', light: 'window-morning', hook: 'thought-cloud', tone: 15 },
  'echecs.partie.016': { room: 'club', camera: 'rise', light: 'ceiling-lamp', hook: 'pop-in', tone: 10 },
  'echecs.partie.017': { room: 'club', camera: 'orbit', light: 'cool-top', hook: 'breathe-gaps', tone: 16 },
  'echecs.partie.023': { room: 'trophy', camera: 'push-side', light: 'warm-left', hook: 'pop-in', tone: 18 },
  'echecs.tournoi.001': { room: 'club', camera: 'dolly-in', light: 'pastel-evening', hook: 'thought-cloud', tone: 21 },
  'echecs.tournoi.002': { room: 'hall', camera: 'rise', light: 'ceiling-lamp', hook: 'thought-cloud', tone: 22 },
  'echecs.tournoi.003': { room: 'hall', camera: 'push-side', light: 'window-morning', hook: 'ghost-finger', tone: 23 },
  'echecs.tournoi.004': { room: 'hall', camera: 'orbit', light: 'cool-top', hook: 'breathe-gaps', tone: 24 },
  'echecs.tournoi.005': { room: 'hall', camera: 'dolly-in', light: 'rim-right', hook: 'thought-cloud', tone: 25 },
  'echecs.tournoi.006': { room: 'club', camera: 'push-side', light: 'warm-left', hook: 'breathe-gaps', tone: 26 },
  'echecs.valeurs.002': { room: 'trophy', camera: 'orbit', light: 'ceiling-lamp', hook: 'pop-in', tone: 27 },
  'echecs.valeurs.004': { room: 'trophy', camera: 'dolly-in', light: 'cool-top', hook: 'breathe-gaps', tone: 28 },
  'echecs.valeurs.008': { room: 'club', camera: 'rise', light: 'pastel-evening', hook: 'ghost-finger', tone: 29 },
  'echecs.valeurs.010': { room: 'trophy', camera: 'push-side', light: 'rim-right', hook: 'breathe-gaps', tone: 30 },
  'echecs.combinaisons.001': { room: 'club', camera: 'orbit', light: 'warm-left', hook: 'pop-in', tone: 31 },
  'echecs.combinaisons.003': { room: 'trophy', camera: 'dolly-in', light: 'window-morning', hook: 'breathe-gaps', tone: 32 },
  'echecs.combinaisons.004': { room: 'hall', camera: 'rise', light: 'ceiling-lamp', hook: 'ghost-finger', tone: 33 },
  'echecs.combinaisons.005': { room: 'trophy', camera: 'orbit', light: 'cool-top', hook: 'pop-in', tone: 34 },
  'echecs.cases.011': { room: 'club', camera: 'push-side', light: 'ceiling-lamp', hook: 'ghost-finger', tone: 35 },
  'echecs.valeurs.012': { room: 'trophy', camera: 'rise', light: 'warm-left', hook: 'breathe-gaps', tone: 36 },
};

const LIGHTS: SceneSpec['light']['key'][] = ['warm-left', 'ceiling-lamp', 'cool-top', 'rim-right', 'window-morning', 'pastel-evening'];
const ROOMS: Hand['room'][] = ['club', 'hall', 'trophy'];
const PIECE_OF: Record<string, string> = { pion: 'pawn', pawn: 'pawn', tour: 'rook', rook: 'rook', dame: 'queen', queen: 'queen', cavalier: 'knight', knight: 'knight', fou: 'bishop', bishop: 'bishop' };
const CONT: Record<string, [string, string, string, string]> = {
  row: ['rangée', 'rangées', 'row', 'rows'], table: ['table', 'tables', 'table', 'tables'], van: ['fourgonnette', 'fourgonnettes', 'van', 'vans'], box: ['boîte', 'boîtes', 'box', 'boxes'],
  team: ['équipe', 'équipes', 'team', 'teams'], tray: ['plateau', 'plateaux', 'tray', 'trays'], set: ['jeu', 'jeux', 'chess set', 'chess sets'], person: ['ami', 'amis', 'friend', 'friends'], bag: ['sac', 'sacs', 'bag', 'bags'],
};
const N: Record<string, [string, string, string, string]> = {
  pawn: ['pion', 'pions', 'pawn', 'pawns'], rook: ['tour', 'tours', 'rook', 'rooks'], chair: ['chaise', 'chaises', 'chair', 'chairs'], person: ['joueur', 'joueurs', 'player', 'players'],
  set: ['jeu', 'jeux', 'chess set', 'chess sets'], trophy: ['trophée', 'trophées', 'trophy', 'trophies'], token: ['jeton', 'jetons', 'token', 'tokens'], pieces: ['pièce', 'pièces', 'piece', 'pieces'],
};
const noun = (name: string, g: string) => {
  const w = N[g] ?? [g, g, g, g];
  return { fr: `{${name}} {${name}:${w[0]}|${w[1]}}`, en: `{${name}} {${name}:${w[2]}|${w[3]}}` };
};
const cont = (name: string, c: string) => {
  const w = CONT[c] ?? CONT.row!;
  return { fr: `{${name}} {${name}:${w[0]}|${w[1]}}`, en: `{${name}} {${name}:${w[2]}|${w[3]}}` };
};
const ROOM_FR = { club: 'dans le club d’échecs', hall: 'dans la salle du tournoi', trophy: 'dans la salle des trophées' };
const ROOM_EN = { club: 'in the chess club', hall: 'in the tournament hall', trophy: 'in the trophy room' };

type Draft = { archetype: string; mode: string; a?: string; b?: string; bind: Record<string, BindSource>; props?: SceneSpec['props']; alt: [string, string]; altReveal?: [string, string]; room?: Hand['room']; need: number[] };

/** The text indexes a draft binds must read the same number in French and in English; otherwise the rule does not apply. */
function agree(q: Raw, bind: Record<string, BindSource>): boolean {
  const fr = numbersIn(`${q.story.fr} ${q.prompt.fr}`);
  const en = numbersIn(`${q.story.en} ${q.prompt.en}`);
  return Object.values(bind).every((b) => b.from !== 'text' || (fr[b.index] !== undefined && fr[b.index] === en[b.index]));
}

function draftFor(q: Raw): Draft | null {
  const id = q.id.replace('echecs.', '');
  const d = (x: Omit<Draft, 'need'>): Draft => ({ ...x, need: [] });
  const arr = (obj: string, c: string, n: BindSource, m: BindSource, extra: Record<string, BindSource> = {}, room: Hand['room'] = 'hall', what?: [string, string]): Draft => {
    const o = noun('m', obj);
    const k = cont('n', c);
    return d({
      archetype: 'echecs.hall-groups', mode: 'array', a: obj, b: c, room,
      bind: { n, m, ...extra },
      props: [{ id: c, count: '$n', layout: 'group', lane: 'mid' }, { id: obj, count: '$m', layout: 'group', lane: 'mid' }],
      alt: what ?? [`${k.fr}, avec ${o.fr} dans chacune.`, `${k.en}, with ${o.en} in each.`],
    });
  };
  const div = (mode: 'divide' | 'share', obj: string, c: string, total: BindSource, other: BindSource, otherName: 'g' | 'n', extra: Record<string, BindSource> = {}): Draft => {
    const o = noun('total', obj);
    const k = cont(otherName, c);
    return d({
      archetype: 'echecs.hall-groups', mode, a: obj, b: c, room: 'hall',
      bind: { total, [otherName]: other, ...extra },
      props: [],
      alt: mode === 'divide' ? [`${o.fr} à répartir, ${k.fr} de la même taille.`, `${o.en} to share out, in equal ${k.en}.`] : [`${o.fr} à partager entre ${k.fr}.`, `${o.en} to share between ${k.en}.`],
    });
  };
  switch (id) {
    case 'partie.001': return arr('pawn', 'row', T(0), T(1), {}, 'club');
    case 'partie.002': return arr('pawn', 'row', T(1), T(0), {}, 'club');
    case 'partie.003': return arr('pieces', 'row', T(0), T(1), {}, 'club');
    case 'partie.004': return arr('chair', 'row', T(0), T(1), {}, 'hall');
    case 'partie.006': return arr('pawn', 'row', T(0), T(1), {}, 'club');
    case 'partie.008': return arr('person', 'table', T(1), T(0), {}, 'hall');
    case 'partie.009': return arr('chair', 'row', T(0), T(1), { empty: T(2) }, 'hall');
    case 'partie.010': return arr('person', 'team', T(0), T(1), {}, 'hall');
    case 'partie.011': return arr('pawn', 'row', T(0), T(1), { claim: T(2) }, 'club');
    case 'partie.015': return arr('person', 'table', V('/data/bars/1/value'), V('/data/bars/0/value'), {}, 'hall');
    case 'partie.016': return arr('set', 'table', V('/data/rows'), V('/data/rows/0/count'), {}, 'club');
    case 'partie.017': return arr('rook', 'set', V('/data/rows'), V('/data/rows/0/count'), {}, 'club');
    case 'partie.018': return arr('person', 'table', T(0), T(1), { claim: T(2) }, 'hall');
    case 'partie.019': return arr('chair', 'table', T(0), T(1), {}, 'hall');
    case 'partie.020': return arr('person', 'team', T(1), T(0), { tok: T(2) }, 'hall');
    case 'partie.021': return arr('chair', 'row', T(0), T(1), { res: T(2) }, 'hall');
    case 'partie.022': return arr('person', 'table', T(0), T(1), {}, 'hall');
    case 'partie.023': return arr('trophy', 'tray', T(0), T(1), { x: T(2) }, 'trophy');
    case 'partie.024': return arr('pawn', 'row', T(0), T(1), {}, 'club');
    case 'partie.025': return arr('pawn', 'row', T(0), T(1), {}, 'club');
    case 'tournoi.001': return div('share', 'pawn', 'person', T(0), T(1), 'n');
    case 'tournoi.002': return div('divide', 'chair', 'row', T(0), T(1), 'g');
    case 'tournoi.003': return div('divide', 'person', 'van', T(0), T(1), 'g');
    case 'tournoi.004': return div('divide', 'person', 'table', T(0), T(1), 'g');
    case 'tournoi.005': return div('divide', 'person', 'team', T(0), T(1), 'g', { claim: T(2) });
    case 'tournoi.006': return div('divide', 'pawn', 'box', T(0), T(1), 'g');
    case 'tournoi.007': return div('divide', 'token', 'bag', T(0), T(1), 'g');
    case 'tournoi.008': return div('divide', 'person', 'table', V('/data/bars/0/value'), V('/data/bars/1/value'), 'g');
    case 'contour.010': return per('perim', 'ribbon', 'cm', { w: T(0) }, ['un plateau carré', 'a square board']);
    case 'contour.011': return d({ archetype: 'echecs.perimeter-grid', mode: 'perim', a: 'ribbon', b: 'cm', bind: { len: T(0) }, props: [], alt: ['Un rouleau de ruban de {len} cm et des plateaux à border.', 'A roll of ribbon of {len} cm and boards to edge.'], room: 'trophy' });
    case 'aire.006': return per('area', 'path', 'u', { w: T(0), h: T(1) }, ['un rectangle de cases sur un grand plateau', 'a rectangle of squares on a big board']);
    case 'aire.007': return per('area2', 'path', 'u', { w: V('/data/bars/0/value'), h: V('/data/bars/1/value'), w2: V('/data/bars/2/value') }, ['un rectangle et un carré de cases', 'a rectangle and a square of squares']);
    case 'valeurs.019': case 'valeurs.020': return pieces(q, 'sum');
    case 'partie.007': return d({ archetype: 'echecs.stairs', mode: 'hops', room: 'club', bind: { step: V('/data/step'), max: V('/data/max') }, props: [], alt: ['Un pion qui saute de {step} en {step} le long d’une rangée jusqu’à {max}.', 'A pawn hopping by {step} along a row up to {max}.'] });
    case 'partie.012': case 'partie.013': return roomsDraft(q);
    case 'combinaisons.006': return d({ archetype: 'echecs.combo', mode: 'grid', a: 'pair', bind: { a: V('/data/bars/0/value'), b: V('/data/bars/1/value') }, props: [{ id: 'board', count: '$a', layout: 'tray', lane: 'mid' }, { id: 'set', count: '$b', layout: 'tray', lane: 'mid' }], alt: ['{a} plateaux et {b} jeux de pièces.', '{a} boards and {b} piece sets.'], room: 'trophy' });
    case 'motifs.006': case 'motifs.012': case 'motifs.014': case 'motifs.018': case 'motifs.019': case 'motifs.021': return stairs(q, 'pawn');
    case 'motifs.017': return stairs(q, 'trophy');
    case 'motifs.022': case 'motifs.025': case 'motifs.026': return stairs(q, 'token');
    // perimeter and area
    case 'contour.001': return per('perim', 'ribbon', 'cm', { w: T(0), h: T(1) }, ['un échiquier de voyage', 'a travel chessboard']);
    case 'contour.002': return per('perim', 'ribbon', 'cm', { w: T(0), claim: T(1) }, ['un échiquier de poche carré', 'a square pocket chessboard']);
    case 'contour.003': return per('perim', 'baguette', 'cm', { w: T(0), h: T(1) }, ['l’échiquier du club', 'the club chessboard']);
    case 'contour.004': return per('perim', 'path', 'u', { w: V('/data/cols'), h: V('/data/rows') }, ['le rectangle d’entraînement', 'the training rectangle']);
    case 'contour.005': return per('perim', 'ribbon', 'dm', { k: T(0), w: T(1) }, ['des plateaux carrés', 'square boards']);
    case 'contour.006': return per('perim', 'rope', 'cm', { w: T(0) }, ['un échiquier carré', 'a square chessboard']);
    case 'contour.007': return per('perim', 'rope', 'm', { w: T(0), h: T(1), door: T(2) }, ['la salle du tournoi et sa porte', 'the tournament room and its door']);
    case 'contour.008': return per('perim2', 'ribbon', 'cm', { w: V('/data/bars/0/value'), h: V('/data/bars/1/value'), w2: V('/data/bars/2/value') }, ['deux plateaux, A et B', 'two boards, A and B']);
    case 'contour.009': return per('perim', 'ribbon', 'cm', { w: T(0), len: T(1) }, ['un échiquier carré et un rouleau de ruban', 'a square chessboard and a roll of ribbon']);
    case 'aire.002': return per('area', 'path', 'u', { w: T(0), h: T(1) }, ['un rectangle de cases', 'a rectangle of squares']);
    case 'aire.003': return per('area2', 'path', 'u', { w: T(0), h: T(1), w2: T(2), h2: T(3) }, ['deux tapis', 'two mats']);
    case 'aire.004': return per('area', 'path', 'u', { w: T(0), h: T(1) }, ['un grand tapis', 'a big mat']);
    case 'aire.005': return per('frame', 'path', 'u', { w: T(0) }, ['le bord d’un échiquier', 'the border of a chessboard']);
    case 'partie.005': return per('area', 'path', 'u', { w: T(1), h: T(0) }, ['le grand échiquier du club', 'the big club chessboard']);
    case 'cases.013': return per('area', 'path', 'u', { w: T(1), h: T(0) }, ['un grand tapis de jeu', 'a big play mat']);
    // points
    case 'valeurs.001': case 'valeurs.002': case 'valeurs.003': case 'valeurs.004': case 'valeurs.005': case 'valeurs.007': case 'valeurs.016': case 'valeurs.017': case 'valeurs.018': case 'valeurs.006': case 'valeurs.010': return pieces(q, id === 'valeurs.006' || id === 'valeurs.010' ? 'more' : 'sum');
    case 'valeurs.008': return d({ archetype: 'echecs.compare-take', mode: 'take', room: 'club', bind: { t: V('/data/bars/0/value'), x: V('/data/bars/1/value') }, props: [{ id: 'rook', count: 1, layout: 'lost', lane: 'mid' }], alt: ['{t} jetons de points sur le plateau et une tour de {x} points qui est perdue.', '{t} point tokens on the tray and a rook worth {x} points that is lost.'] });
    case 'valeurs.009': return d({ archetype: 'echecs.compare-take', mode: 'sum', room: 'trophy', bind: { c0: V('/data/rows/0/count'), c1: V('/data/rows/1/count'), p0: T(1), p1: T(3) }, props: [{ id: 'pawn', count: '$c0', layout: 'row', lane: 'mid' }, { id: 'rook', count: '$c1', layout: 'row', lane: 'mid' }], alt: ['{c0} pions de {p0} point et {c1} tours de {p1} points.', '{c0} pawns worth {p0} point and {c1} rooks worth {p1} points.'] });
    case 'valeurs.015': return d({ archetype: 'echecs.compare-take', mode: 'sum', room: 'trophy', bind: { c0: V('/data/rows/0/count'), c1: V('/data/rows/1/count'), p0: C(0), p1: C(2) }, props: [{ id: 'queen', count: '$c0', layout: 'row', lane: 'mid' }, { id: 'rook', count: '$c1', layout: 'row', lane: 'mid' }], alt: ['{c0} dames de {p0} points et {c1} tour de {p1} points.', '{c0} queens worth {p0} points and {c1} rook worth {p1} points.'] });
    case 'valeurs.014': return d({ archetype: 'echecs.compare-take', mode: 'sum', b: 'tally', room: 'club', bind: { c0: V('/data/rows/0/count'), c1: V('/data/rows/1/count'), c2: V('/data/rows/2/count') }, props: [{ id: 'pawn', count: '$c0', layout: 'row', lane: 'mid' }, { id: 'knight', count: '$c1', layout: 'row', lane: 'mid' }, { id: 'rook', count: '$c2', layout: 'row', lane: 'mid' }], alt: ['{c0} pions, {c1} cavaliers et {c2} tour pris pendant la partie.', '{c0} pawns, {c1} knights and {c2} rook taken during the game.'] });
    // combinations
    case 'combinaisons.001': return d({ archetype: 'echecs.combo', mode: 'die', bind: { faces: ANS }, props: [], alt: ['Un dé qui roule sur la table du club.', 'A die rolling on the club table.'], altReveal: ['Le dé a {faces} faces.', 'The die has {faces} faces.'] });
    case 'combinaisons.003': return d({ archetype: 'echecs.combo', mode: 'grid', bind: { a: V('/data/bars/0/value'), b: V('/data/bars/1/value') }, props: [{ id: 'ribbon', count: '$a', layout: 'tray', lane: 'mid' }, { id: 'sticker', count: '$b', layout: 'tray', lane: 'mid' }], alt: ['{a} rubans de couleurs différentes et {b} autocollants.', '{a} ribbons of different colours and {b} stickers.'], room: 'trophy' });
    case 'combinaisons.004': return d({ archetype: 'echecs.combo', mode: 'pairs', bind: { n: V('/data/cells') }, props: [], alt: ['{n} amis du club autour d’une table.', '{n} club friends around a table.'], room: 'hall' });
    case 'combinaisons.008': return d({ archetype: 'echecs.combo', mode: 'pairs', b: 'x2', bind: { n: V('/data/cells') }, props: [], alt: ['{n} amis du club : chaque paire joue deux parties, une avec chaque couleur.', '{n} club friends: each pair plays two games, one with each colour.'], room: 'hall' });
    case 'combinaisons.005': return d({ archetype: 'echecs.combo', mode: 'three', bind: { a: V('/data/bars/0/value'), b: V('/data/bars/1/value'), c: V('/data/bars/2/value') }, props: [{ id: 'board', count: '$a', layout: 'tray', lane: 'mid' }, { id: 'set', count: '$b', layout: 'tray', lane: 'mid' }, { id: 'trophy', count: '$c', layout: 'tray', lane: 'mid' }], alt: ['{a} plateaux, {b} jeux de pièces et {c} trophées à choisir.', '{a} boards, {b} piece sets and {c} trophies to choose from.'], room: 'trophy' });
    // order
    case 'cases.011': return d({ archetype: 'echecs.order-cards', mode: 'order', a: 'x', bind: { n: V('/data/cells') }, props: [], alt: ['{n} pions sur la rangée 4, rangés dans le désordre.', '{n} pawns on row 4, in a jumbled order.'], room: 'club' });
    case 'motifs.010': return d({ archetype: 'echecs.order-cards', mode: 'order', a: 'num', bind: { n: V('/data/cells') }, props: [], alt: ['{n} cartes numérotées dans le désordre.', '{n} numbered cards in a jumbled order.'], room: 'club' });
    case 'valeurs.012': return d({ archetype: 'echecs.order-cards', mode: 'order', a: 'rank', bind: { n: V('/data/cells') }, props: [], alt: ['{n} pièces posées dans le désordre.', '{n} pieces in a jumbled order.'], room: 'trophy' });
    case 'parcours.011': return d({ archetype: 'echecs.order-cards', mode: 'order', a: 'sq', b: 'a', bind: { n: V('/data/rows') }, props: [], alt: ['{n} cases de la colonne a, dans le désordre.', '{n} squares of column a, in a jumbled order.'], room: 'club' });
    default: return chess(q);
  }

  function per(mode: string, mat: string, unit: string, bind: Record<string, BindSource>, what: [string, string]): Draft {
    const own = mode === 'perim' || mode === 'perim2';
    const frs = ['{w}', bind.h ? '{h}' : '{w}'];
    return d({
      archetype: 'echecs.perimeter-grid', mode, a: mat, b: unit, bind,
      alt: [`${what[0]}${own ? '' : ''} : côtés de ${frs[0]} et ${frs[1]}${bind.door ? ', une porte de {door}' : ''}${bind.len ? ', un rouleau de {len}' : ''}${bind.k ? ', {k} plateaux' : ''}${bind.claim ? ', un ami dit {claim}' : ''}.`, `${what[1]}: sides of ${frs[0]} and ${frs[1]}${bind.door ? ', a door of {door}' : ''}${bind.len ? ', a roll of {len}' : ''}${bind.k ? ', {k} boards' : ''}${bind.claim ? ', a friend says {claim}' : ''}.`],
      props: [],
      room: mode.startsWith('area') ? 'hall' : 'club',
    });
  }
  /** Every other chess-board question: the real board with the question's own pieces and moves. A drawn move that is not legal is refused (honest skip, never a wrong picture). */
  function chess(q2: Raw): Draft | null {
    const vis = q2.visual;
    if (vis?.kind !== 'grid' || !vis.data?.board) return null;
    const data = vis.data as unknown as BoardData;
    if (!movesAreLegal(data) || data.cols * data.rows > 100) return null;
    const idn = q2.id.replace('echecs.', '');
    const mode = idn === 'aire.008' ? 'corner' : idn === 'motifs.015' || idn === 'motifs.020' ? 'pattern' : 'board';
    const bind: Record<string, BindSource> = {};
    if (mode === 'corner') bind.k = T(2);
    if (mode === 'pattern') bind.len = T(0);
    if (q2.answer.kind === 'numeric' && typeof q2.answer.value === 'number') bind.ans = ANS;
    const dark = data.rows === 1 && /commence par (du )?noir|starts with black/i.test(`${q2.story.fr} ${q2.story.en}`);
    bind.cols = V('/data/cols');
    bind.rows = V('/data/rows');
    return d({
      archetype: 'echecs.chess-board', mode, a: dark ? 'dark' : '', bind, props: [], room: 'club',
      alt: ['Un échiquier de {cols} colonnes et {rows} rangées, avec ses coordonnées.', 'A chessboard of {cols} columns and {rows} rows, with its coordinates.'],
    });
  }
  /** Order or match of rooms: every card is a room of `rows x per` chairs read from the question's own items. */
  function roomsDraft(q2: Raw): Draft | null {
    if (!roomsOf(q2)) return null;
    return d({ archetype: 'echecs.hall-groups', mode: 'rooms', a: q2.answer.kind, room: 'hall', bind: { n: V('/data/rooms') }, props: [], alt: ['{n} salles du club, avec des chaises en rangées égales.', '{n} club rooms, with chairs in equal rows.'] });
  }
  function stairs(q2: Raw, obj: string): Draft | null {
    const vis = q2.visual;
    const list = (vis?.kind === 'bars' ? vis.data?.bars : vis?.kind === 'pictograph' ? vis.data?.rows : null) as { value?: number; count?: number }[] | null;
    if (!list?.length || list.length > 8) return null;
    const key = vis!.kind === 'bars' ? 'value' : 'count';
    if (list.some((x) => typeof x[key] !== 'number')) return null;
    const big = list.some((x) => (x[key] as number) > 60);
    const bind: Record<string, BindSource> = {};
    list.forEach((_, k) => (bind[`s${k}`] = V(`/data/${vis!.kind === 'bars' ? 'bars' : 'rows'}/${k}/${key}`)));
    if (q2.answer.kind === 'numeric' && typeof q2.answer.value === 'number') bind.ans = ANS;
    const o = N[obj] ?? N.pawn!;
    const sl = list.map((_, k) => `{s${k}}`).join(', ');
    return d({ archetype: 'echecs.stairs', mode: 'stairs', a: obj, b: big ? 'tens' : '', room: obj === 'trophy' ? 'trophy' : 'club', bind, props: big ? [] : list.map((_, k) => ({ id: `step-${k}`, count: `$s${k}` as const, layout: 'step', lane: 'mid' as const })), alt: [`Un escalier de ${o[1]} : ${sl}.`, `A staircase of ${o[3]}: ${sl}.`] });
  }
  function pieces(q2: Raw, mode: 'sum' | 'more'): Draft | null {
    const bars = (q2.visual?.data?.bars ?? []) as { label: { fr: string }; value: number; icon?: string }[];
    if (!bars.length || bars.length > 5) return null;
    const bind: Record<string, BindSource> = {};
    const props: SceneSpec['props'] = [];
    const gs: string[] = [];
    for (let k = 0; k < bars.length; k++) {
      const g = PIECE_OF[(bars[k]!.icon ?? '').replace('chess-', '').replace('-b', '')] ?? PIECE_OF[bars[k]!.label.fr.split(' ')[0]!.toLowerCase()];
      if (!g) return null;
      gs.push(g);
      bind[`p${k}`] = V(`/data/bars/${k}/value`);
      props.push({ id: `${g}-${k}`, count: 1, layout: 'row', lane: 'mid' });
    }
    const list = gs.map((_, k) => `{p${k}}`).join(', ');
    return d({ archetype: 'echecs.compare-take', mode, room: 'trophy', bind, props, alt: [`Des pièces d’échecs qui valent ${list} points.`, `Chess pieces worth ${list} points.`] });
  }
}

/** The rooms of an order or match question ("2 rangées de 10"), as the rows and chairs per row drawn on each card; null when an item does not read that way. */
export function roomsOf(q: Raw): { rows: number; per: number; text: string }[] | null {
  const it = q.items;
  const list = it ? (Array.isArray(it) ? it : it.left) : null;
  if (!list?.length || list.length > 6 || !['order', 'match'].includes(q.answer.kind)) return null;
  const rooms = list.map((x) => {
    const m = /(\d+)\s*(?:rangées?|rows?)\s*(?:de|of)\s*(\d+)/i.exec(x.text.fr);
    const e = /(\d+)\s*(?:rangées?|rows?)\s*(?:de|of)\s*(\d+)/i.exec(x.text.en);
    return m && e && m[1] === e[1] && m[2] === e[2] ? { rows: Number(m[1]), per: Number(m[2]), text: `${m[1]} × ${m[2]}` } : null;
  });
  return rooms.every(Boolean) && rooms.every((r) => r!.rows * r!.per <= 60) ? (rooms as { rows: number; per: number; text: string }[]) : null;
}
/** The answer of an order ("rank of each card": 3,1,4,2) or a match (partner text of each left card, joined by |), as the card scenes read it. */
function answerText(q: Raw, l: 'fr' | 'en'): string | null {
  const a = q.answer;
  const it = q.items;
  if (a.kind === 'order' && a.sequence && Array.isArray(it)) return it.map((x) => a.sequence!.indexOf(x.id) + 1).join(',');
  if (a.kind === 'match' && a.pairs && it && !Array.isArray(it)) return it.left.map((x) => it.right.find((y) => y.id === a.pairs!.find((p) => p[0] === x.id)?.[1])?.text[l] ?? '').join('|');
  return null;
}

/** Builds the scene of an echecs question, or null when no echecs rule fits it (the shared router takes over). */
export function routeEchecs(q: Raw): PilotScene | null {
  const dr = draftFor(q);
  if (!dr || !agree(q, dr.bind)) return null;
  const h = hash(q.id);
  const hand = HAND[q.id] ?? {};
  const room = hand.room ?? dr.room ?? ROOMS[h % 3]!;
  const suf = Number(q.id.split('.').pop()) || 0;
  const qh = hash(q.quest);
  const tone = hand.tone ?? (suf * 3 + (qh % 3)) % 40;
  const tx = (l: 'fr' | 'en') => `${q.story[l]} ${q.prompt[l]}`;
  const named = [...new Set([...namedObjects('echecs', tx('fr')), ...namedObjects('echecs', tx('en'))])];
  const a = q.answer;
  const rooms = dr.mode === 'rooms' ? roomsOf(q) : null;
  const src = (l: 'fr' | 'en') => ({
    id: q.id,
    story: q.story[l],
    prompt: q.prompt[l],
    math_text: q.math_text?.[l],
    calc: a.calc,
    visual: rooms ? { kind: 'rooms', data: { rooms } } : (q.visual ?? null),
    correctAnswer: typeof a.value === 'number' ? a.value : a.kind === 'choice' ? (q.choices?.find((c) => c.id === a.correct)?.text[l] ?? null) : rooms ? answerText(q, l) : null,
  });
  const setting = [dr.mode, dr.a ?? '', dr.b ?? '', `t${tone}`].join('.');
  const roomFr = ROOM_FR[room];
  const roomEn = ROOM_EN[room];
  const spec: SceneSpec = {
    v: 1,
    archetype: dr.archetype,
    setting,
    subjects: [],
    room,
    requires: named,
    bind: dr.bind,
    props: dr.props ?? [],
    camera: { preset: hand.camera ?? CAMERAS[(suf + qh) % 4]!, tilt_deg: 3, drift: 'slow' },
    light: { key: hand.light ?? LIGHTS[(suf * 5 + qh) % 6]!, fx: ['dust'] },
    hook: { kind: hand.hook ?? (['breathe-gaps', 'pop-in', 'ghost-finger'] as const)[(suf + (qh >>> 3)) % 3]!, at_ms: 400 + (h % 5) * 100 },
    reveal: { ok: 'regroup-glow', ko: 'nod-count' },
    brief: { id: q.id, setting: [], camera: [], light: [], idle: [], hook: [], ok: [], ko: [] },
    alt: { fr: `${dr.alt[0]} ${roomFr[0]!.toUpperCase()}${roomFr.slice(1)}, un entraîneur sourit et regarde.`.replace(/\s+/g, ' '), en: `${dr.alt[1]} ${roomEn[0]!.toUpperCase()}${roomEn.slice(1)}, a coach watches and smiles.`, ...(dr.altReveal ? { reveal: { fr: dr.altReveal[0], en: dr.altReveal[1] } } : {}) },
  };
  return { id: q.id, world: 'echecs', grade: q.grade, spec, fr: src('fr'), en: src('en') };
}
export { nounAlt };
