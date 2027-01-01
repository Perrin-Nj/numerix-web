// Francais route: every question of the world gets the one language archetype; the picture of each id lives in data.ts. A question without a picture is refused.
import type { RawQuestion, Routed } from '../../route';
import type { SceneSource, SceneSpec } from '../../spec';
import { SCENES, type LangScene } from './data';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const LIGHTS = ['window-morning', 'warm-left', 'ceiling-lamp', 'sunrise'] as const;
const CAMS = ['dolly-in', 'rise', 'push-side'] as const;
const HOOKS = ['drop-in', 'pop-in', 'light-sweep'] as const;

function source(q: RawQuestion, lang: 'fr' | 'en'): SceneSource {
  const a = q.answer;
  const correct = typeof a.value === 'number' ? a.value : a.kind === 'choice' ? (q.choices?.find((c) => c.id === a.correct)?.text[lang] ?? null) : null;
  return { id: q.id, story: q.story[lang], prompt: q.prompt[lang], math_text: q.math_text?.[lang], calc: a.calc, visual: q.visual ?? null, correctAnswer: correct };
}

type L = { fr: string; en: string };
/** What a screen reader hears: the picture at the question (never the answer) and what the reveal shows. */
function alt(s: LangScene): { q: L; r: L } {
  switch (s.k) {
    case 'letterAt':
      return { q: { fr: `Le mot « ${s.word} » écrit sur un bloc, et ${s.opts.length} blocs de lettres à choisir.`, en: `The word « ${s.word} » on a block, and ${s.opts.length} letter blocks to choose from.` }, r: { fr: `Le mot se découpe en lettres : le bloc « ${s.ans} » se place ${s.at === 'first' ? 'au début' : 'à la fin'} du mot.`, en: `The word splits into letters: the block « ${s.ans} » goes ${s.at === 'first' ? 'at the start' : 'at the end'} of the word.` } };
    case 'spellCount':
      return { q: { fr: `Le mot « ${s.word} » écrit sur un bloc, à côté de son image.`, en: `The word « ${s.word} » on a block, beside its picture.` }, r: { fr: `Le mot se découpe en lettres qu’on compte une à une : ${s.ans}.`, en: `The word splits into letters counted one by one: ${s.ans}.` } };
    case 'cards':
      return { q: { fr: `${s.cards.length} cartes images : ${s.cards.map((c) => c.w).join(', ')}.`, en: `${s.cards.length} picture cards: ${s.cards.map((c) => c.w).join(', ')}.` }, r: { fr: `La carte « ${s.ans} » se soulève et s’allume.`, en: `The card « ${s.ans} » lifts and lights up.` } };
    case 'choose':
      return { q: { fr: `Une image, et des mots à choisir : ${s.opts.join(' ; ')}.`, en: `A picture, and words to choose from: ${s.opts.join('; ')}.` }, r: { fr: `Le bon mot, « ${s.ans} », s’allume et prend sa place.`, en: `The right word, « ${s.ans} », lights up and takes its place.` } };
    case 'tf':
      return { q: { fr: `Une image et une phrase dite dans une bulle : « ${s.say} ».`, en: `A picture and a sentence in a bubble: « ${s.say} ».` }, r: { fr: `Le tampon montre : ${s.ans}.`, en: `The stamp shows: ${s.right ? 'true' : 'false'}.` } };
    case 'syllCount':
      return { q: { fr: `Le mot « ${s.word} » avec son image, et une rangée de tambours.`, en: `The word « ${s.word} » with its picture, and a row of drums.` }, r: { fr: `Un tambour s’allume par syllabe : ${s.syl.join(' - ')}, soit ${s.ans}.`, en: `One drum lights up per syllable: ${s.syl.join(' - ')}, so ${s.ans}.` } };
    case 'build':
      return { q: { fr: `${s.tiles.length} blocs en désordre et leurs places numérotées.`, en: `${s.tiles.length} blocks in a mess and their numbered places.` }, r: { fr: `Les blocs glissent à leur place : ${s.ans}.`, en: `The blocks slide into place: ${s.ans}.` } };
    case 'words':
      return { q: { fr: `Les mots d’un tableau noir : ${s.words.join(' ')}.`, en: `The words on a blackboard: ${s.words.join(' ')}.` }, r: { fr: `Les mots s’allument un à un : on en compte ${s.ans}.`, en: `The words light up one by one: we count ${s.ans}.` } };
    case 'families':
      return { q: { fr: `${s.cards.length} cartes images et ${s.baskets.length} paniers : ${s.baskets.join(', ')}.`, en: `${s.cards.length} picture cards and ${s.baskets.length} baskets: ${s.baskets.join(', ')}.` }, r: { fr: 'Chaque carte saute dans son panier.', en: 'Each card hops into its basket.' } };
    case 'opp':
      return { q: { fr: `${s.rows.length} balançoires, chacune avec un mot et son image, et les mots contraires en vrac.`, en: `${s.rows.length} seesaws, each with a word and its picture, and the opposite words in a heap.` }, r: { fr: 'Chaque mot contraire glisse au bout de sa balançoire.', en: 'Each opposite word slides to the end of its seesaw.' } };
    case 'lines':
      return { q: { fr: `Des mots écrits sur ${s.groups.length} lignes d’un cahier.`, en: `Words written on ${s.groups.length} lines of a notebook.` }, r: { fr: `Les mots s’allument un à un jusqu’à ${s.ans}.`, en: `The words light up one by one up to ${s.ans}.` } };
    case 'parse':
      return { q: { fr: `La phrase « ${s.words.join(' ')} » sur le tableau${s.ask ? ', avec un groupe de mots souligné' : ''}.`, en: `The sentence « ${s.words.join(' ')} » on the board${s.ask ? ', with a group of words underlined' : ''}.` }, r: { fr: `Le groupe de mots s’allume et reçoit son nom : ${s.marks.map((m) => m.label).join(', ')}.`, en: `The group of words lights up and gets its name: ${s.marks.map((m) => m.label).join(', ')}.` } };
    case 'pairs':
      return { q: { fr: `Deux colonnes : ${s.left.join(', ')} à gauche ; ${s.right.join(', ')} à droite, en désordre.`, en: `Two columns: ${s.left.join(', ')} on the left; ${s.right.join(', ')} on the right, mixed up.` }, r: { fr: 'Chaque carte de droite se place en face de sa partenaire et un fil doré les relie.', en: 'Each card on the right moves next to its partner and a golden thread joins them.' } };
    case 'steps':
      return { q: { fr: `${s.items.length} cartes d’actions en désordre.`, en: `${s.items.length} action cards in a mess.` }, r: { fr: 'Les cartes se rangent dans l’ordre et reçoivent leur numéro.', en: 'The cards line up in order and get their number.' } };
    case 'stacks':
      return { q: { fr: `Des livres rangés en piles sur une étagère.`, en: `Books stacked on a shelf.` }, r: { fr: `Les piles s’allument une à une jusqu’à ${s.ans} livres.`, en: `The stacks light up one by one up to ${s.ans} books.` } };
  }
}

export function routeFrancais(q: RawQuestion): Routed {
  const s = SCENES[q.id];
  if (!s) return { id: q.id, skip: `no picture for ${q.id} in worlds/francais/data.ts` };
  const h = hash(q.id);
  const a = alt(s);
  const spec: SceneSpec = {
    v: 1,
    archetype: 'francais.lang3d',
    setting: `francais:${q.id}`,
    subjects: [],
    requires: [],
    room: 'class',
    bind: {},
    props: [{ id: s.k, count: 0, layout: q.id, lane: 'mid' }], // the layout carries the id so no two questions share a signature
    camera: { preset: CAMS[h % 3]!, tilt_deg: 3, drift: 'slow' },
    light: { key: LIGHTS[(h >>> 3) % 4]!, fx: ['dust'] },
    hook: { kind: HOOKS[(h >>> 5) % 3]!, at_ms: 400 + (h % 5) * 100 },
    reveal: { ok: 'hop-wave', ko: 'recount' },
    alt: { ...a.q, reveal: a.r },
  };
  return { id: q.id, world: 'francais', grade: q.grade, spec, fr: source(q, 'fr'), en: source(q, 'en') };
}
