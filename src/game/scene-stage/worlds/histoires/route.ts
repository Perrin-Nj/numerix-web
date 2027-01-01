// Route of the histoires world (Histoires d'Afrique): every question has an authored recipe (recipes.ts: layout family, objects, the numbers of its text).
// The route binds each recipe number to the question text and returns null-safe refusals, so nothing is typed by hand and no number floats free.
import { numbersIn } from '../../bind';
import type { RawQuestion, Routed } from '../../route';
import { CAMERAS, type SceneSource, type SceneSpec } from '../../spec';
import type { Params } from './plan';
import { RECIPES } from './recipes';

/** Archetypes this world owns (registry.ts adds them to its loaders and meta). */
export const HISTOIRES_ARCHETYPES = ['histoires.story3d'] as const;
type L = { fr: string; en: string };
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const LIGHTS: SceneSpec['light']['key'][] = ['window-morning', 'sunrise', 'warm-left', 'rim-right'];
const HOOKS = ['drop-in', 'pop-in', 'light-sweep'] as const;

/** plural names of the objects, for the accessible label: [fr, en] */
const NOUN: Record<string, [string, string]> = {
  beat: ['coups de tambour', 'drum beats'], drum: ['tambours', 'drums'], gourd: ['calebasses', 'gourds'], dancer: ['danseurs', 'dancers'], chair: ['chaises', 'chairs'], kora: ['koras', 'koras'], balafon: ['balafons', 'balafons'],
  card: ['cartes', 'cards'], child: ['enfants', 'children'], parrot: ['perroquets', 'parrots'], bowl: ['bols', 'bowls'], flower: ['fleurs d’hibiscus', 'hibiscus flowers'], fish: ['poissons', 'fish'], canoe: ['pirogues', 'canoes'],
  bead: ['perles', 'beads'], mango: ['mangues', 'mangoes'], orange: ['oranges', 'oranges'], pine: ['ananas', 'pineapples'], bananas: ['paires de bananes', 'pairs of bananas'], plantain: ['plantains', 'plantains'], date: ['dattes', 'dates'],
  seed: ['graines', 'seeds'], sack: ['sacs', 'sacks'], wrap: ['pagnes', 'wraps'], tagine: ['tajines', 'tagines'], rack: ['claies de séchage', 'drying racks'], brick: ['briques', 'bricks'], diamond: ['losanges', 'diamonds'],
  kente: ['carrés de kenté', 'kente squares'], foot: ['empreintes de pas', 'footprints'], post: ['panneaux de route', 'road signs'], zellige: ['carreaux de zellige', 'zellige tiles'],
};
const HOLD: Record<string, [string, string]> = { tray: ['plateaux', 'trays'], crate: ['caisses', 'crates'], net: ['filets', 'nets'], basket: ['paniers', 'baskets'], pile: ['tas', 'piles'], loop: ['boucles', 'loops'], canoe: ['pirogues', 'canoes'] };
const noun = (t: string): [string, string] => NOUN[t.split('/')[0]!.replace(/-.*/, '')] ?? ['objets', 'objects'];

/** The accessible label of a recipe, with every number a placeholder of a bound value. */
function altOf(P: Params, count: number): { fr: string; en: string } {
  const o = (t: string) => noun(t);
  switch (P.k) {
    case 'join': {
      const parts = P.g.map((g) => {
        const [f, e] = o(g.tok);
        const unit = g.unit ? HOLD[g.unit] : null;
        return typeof g.u === 'string' && g.u !== '' ? [`{${g.c}} ${unit?.[0] ?? 'lots'} de {${g.u}} ${f}`, `{${g.c}} ${unit?.[1] ?? 'groups'} of {${g.u}} ${e}`] : [`{${g.c}} ${f}`, `{${g.c}} ${e}`];
      });
      return { fr: `Une scène d’Afrique : ${parts.map((q) => q[0]).join(' et ')}.`, en: `A scene from Africa: ${parts.map((q) => q[1]).join(' and ')}.` };
    }
    case 'take': {
      const [f, e] = o(P.tok);
      return { fr: `${'{' + P.c + '}'} ${f}, dont {${P.d}} s’en vont.`, en: `{${P.c}} ${e}, and {${P.d}} go away.` };
    }
    case 'grid': {
      const [f, e] = o(P.tok);
      const m = P.m.startsWith('#') ? P.m.slice(1) : `{${P.m}}`;
      void m;
      return { fr: `{${P.r}} groupes de ${P.m.startsWith('#') ? 'deux' : `{${P.m}}`} ${f}, rangés en ${P.lay === 'cols' ? 'bandes' : P.lay === 'rows' ? 'rangées' : 'paniers ou tas'}.`, en: `{${P.r}} groups of ${P.m.startsWith('#') ? 'two' : `{${P.m}}`} ${e}, laid out in ${P.lay === 'cols' ? 'strips' : P.lay === 'rows' ? 'rows' : 'baskets or piles'}.` };
    }
    case 'share': {
      const [f, e] = o(P.tok);
      return { fr: `{${P.t}} ${f} à partager entre {${P.h}} ${HOLD[P.hold]?.[0] ?? 'groupes'}.`, en: `{${P.t}} ${e} to share between {${P.h}} ${HOLD[P.hold]?.[1] ?? 'groups'}.` };
    }
    case 'seq': {
      const [f, e] = o(P.tok);
      const list = P.terms.map((k) => `{${k}}`).join(', ');
      return P.lay === 'pat' ? { fr: 'Une rangée de tambours, grand puis petit, avec une place vide à la fin.', en: 'A row of drums, big then small, with an empty place at the end.' } : { fr: `Une suite de ${f} : ${list}, puis la place du suivant.`, en: `A pattern of ${e}: ${list}, then the place of the next one.` };
    }
    case 'perim':
      return { fr: `Un champ clôturé, ses côtés mesurés en mètres : ${P.s.filter((k) => !k.startsWith('#')).map((k) => `{${k}}`).filter((v, i, a) => a.indexOf(v) === i).join(', ')}.`, en: `A fenced field with its sides measured in metres: ${P.s.filter((k) => !k.startsWith('#')).map((k) => `{${k}}`).filter((v, i, a) => a.indexOf(v) === i).join(', ')}.` };
    case 'bar':
    case 'parts':
    case 'conv':
    case 'area':
    case 'frac':
    case 'fracof':
    case 'bt':
    case 'comb': {
      const ks = Array.from({ length: count }, (_, i) => `{n${i}}`).join(', ');
      return { fr: `Une scène d’Afrique qui montre ce problème${ks ? `, avec les nombres ${ks}` : ''}.`, en: `A scene from Africa that shows this problem${ks ? `, with the numbers ${ks}` : ''}.` };
    }
    case 'est': {
      const [f, e] = o(P.tok);
      return { fr: `Deux quantités de ${f} rangées par dizaines : {${P.a}} et {${P.b}}.`, en: `Two amounts of ${e} laid out in tens: {${P.a}} and {${P.b}}.` };
    }
  }
}

function source(q: RawQuestion, lang: 'fr' | 'en'): SceneSource {
  const a = q.answer;
  const correct = typeof a.value === 'number' ? a.value : a.kind === 'choice' ? (q.choices?.find((c) => c.id === a.correct)?.text[lang] ?? null) : null;
  return { id: q.id, story: q.story[lang], prompt: q.prompt[lang], math_text: q.math_text?.[lang], calc: a.calc, visual: q.visual ?? null, correctAnswer: correct };
}

/** indexes of `want` as a subsequence of the digit numbers of the text (digits only: a spelled number is not a value) */
function indexes(text: string, want: number[], words: boolean): number[] | null {
  const have = words ? numbersIn(text) : (text.match(/\d+/g) ?? []).map(Number);
  const out: number[] = [];
  let from = 0;
  for (const w of want) {
    const i = have.indexOf(w, from);
    if (i < 0) return null;
    out.push(i);
    from = i + 1;
  }
  return out;
}

export function routeHistoires(q: RawQuestion): Routed {
  const skip = (why: string): Routed => ({ id: q.id, skip: why });
  const r = RECIPES[q.id];
  if (!r) return skip('no histoires recipe for this question');
  const fr = source(q, 'fr');
  const en = source(q, 'en');
  let words = false;
  let ifr = indexes(`${fr.story} ${fr.prompt}`, r.nums, false);
  let ien = indexes(`${en.story} ${en.prompt}`, r.nums, false);
  if (!ifr || !ien || ifr.join() !== ien.join()) {
    // a spelled number ("Six children") is read by the binder's own number words
    words = true;
    ifr = indexes(`${fr.story} ${fr.prompt}`, r.nums, true);
    ien = indexes(`${en.story} ${en.prompt}`, r.nums, true);
  }
  if (!ifr || !ien || ifr.join() !== ien.join()) return skip(`the numbers ${r.nums.join(', ')} are not at the same place in both languages (${ifr?.join() ?? 'missing'} / ${ien?.join() ?? 'missing'})`);
  const bind: SceneSpec['bind'] = Object.fromEntries(ifr.map((index, i) => [`n${i}`, (words ? { from: 'text' as const, index } : { from: 'text' as const, index, digits: true as const })]));
  const choice = q.answer.kind === 'choice' ? q.choices?.find((c) => c.id === q.answer.correct) : undefined;
  const numeric = typeof q.answer.value === 'number' || (!!choice && numbersIn(choice.text.fr).length > 0 && numbersIn(choice.text.en).length > 0);
  if (numeric) bind.ans = { from: 'answer', reveal_only: true };
  const h = hash(q.id);
  const alt = altOf(r.p, r.nums.length);
  const reveal: L = numeric ? { fr: 'La réponse est {ans}.', en: 'The answer is {ans}.' } : { fr: 'La suite apparaît dans la scène.', en: 'The next one appears in the scene.' };
  const brief = { id: q.id, setting: [], camera: [], light: [], idle: [], hook: [], ok: [], ko: [] };
  const spec: SceneSpec = {
    v: 1,
    archetype: 'histoires.story3d',
    setting: `histoires:${JSON.stringify(r.p)}`,
    subjects: [],
    requires: [],
    bind,
    props: [{ id: `story-${q.id.replace('histoires.', '')}`, count: 0, layout: 'story', lane: 'mid' }],
    camera: { preset: CAMERAS[h % CAMERAS.length]!, tilt_deg: 3, drift: 'slow' },
    light: { key: LIGHTS[(h >>> 3) % LIGHTS.length]!, fx: ['dust'] },
    hook: { kind: HOOKS[(h >>> 5) % 3]!, at_ms: 400 + (h % 5) * 100 },
    reveal: { ok: 'hop-wave', ko: 'recount' },
    brief,
    alt: { ...alt, reveal },
  };
  return { id: q.id, world: 'histoires', grade: q.grade, spec, fr, en };
}
