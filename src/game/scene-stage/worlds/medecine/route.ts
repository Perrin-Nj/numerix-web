// Medecine route rules (clinic and pet clinic). Called by route.ts for the medecine world before the generic rules.
// Every rule binds its numbers to the question (visual pointers, derive, answer when numeric) and returns null when it does not apply,
// so the generic router (or its honest refusal) takes over. Nothing is typed by hand.
import { numbersIn } from '../../bind';
import type { Routed, RawQuestion } from '../../route';
import type { SceneSpec } from '../../spec';

/** Archetypes this world owns (registry.ts adds them to its loaders and meta). */
export const MEDECINE_ARCHETYPES = ['medecine.thermometer', 'medecine.scale', 'medecine.ruler', 'medecine.waiting-room', 'medecine.tile-floor', 'medecine.card-row'] as const;
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export type MedCtx = {
  q: RawQuestion;
  named: string[];
  out: (spec: Partial<SceneSpec> & Pick<SceneSpec, 'archetype' | 'setting' | 'bind' | 'props' | 'alt'>) => Routed;
  skip: (why: string) => Routed;
};

type Bars = { title?: { fr?: string; en?: string }; bars?: { value: number }[] };

/** A numeric answer (typed, or a choice whose text is a number in both languages) can be shown at the reveal. */
function numericAnswer(q: RawQuestion): boolean {
  if (typeof q.answer.value === 'number') return true;
  if (q.answer.kind !== 'choice') return false;
  const c = q.choices?.find((x) => x.id === q.answer.correct);
  return !!c && numbersIn(c.text.fr).length > 0 && numbersIn(c.text.en).length > 0;
}

/** "-w<i>": the bar the answer names (the chosen text holds its label, or the typed answer equals its value), so the reveal can show the right animal. */
export function winnerBar(q: RawQuestion, bars: { value: number; label?: { fr?: string; en?: string } }[]): string {
  const c = q.answer.kind === 'choice' ? q.choices?.find((x) => x.id === q.answer.correct) : undefined;
  const txt = `${c?.text.fr ?? ''} ${c?.text.en ?? ''}`.toLowerCase();
  const i = c ? bars.findIndex((b) => [b.label?.fr, b.label?.en].some((l) => !!l && txt.includes(l.toLowerCase()))) : typeof q.answer.value === 'number' ? bars.findIndex((b) => b.value === q.answer.value) : -1;
  return i >= 0 ? `-w${i}` : '';
}

/** The time a "what time does it end" question asks for, read from its own answer or choice text: "-e<h>:<m>" so the clock can wind to it at the reveal. */
export function endTime(q: RawQuestion): string {
  const p = q.prompt.fr;
  const hm = (t: string) => /(\d{1,2})\s*h\s*(\d{2})?/.exec(t);
  const fmt = (h: number, m: number) => `-e${h}:${m}`;
  if (/minutes après (\d{1,2}) ?h/.test(p) && typeof q.answer.value === 'number' && q.answer.value < 60) return fmt(Number(/minutes après (\d{1,2})/.exec(p)![1]), q.answer.value);
  const span = /de (\d{1,2}) ?h ?(\d{2}) à (\d{1,2}) ?h ?(\d{2})/.exec(p);
  if (span) return fmt(Number(span[3]), Number(span[4]));
  if (!/à quelle heure/i.test(p)) return '';
  if (typeof q.answer.value === 'number' && q.answer.value >= 1 && q.answer.value <= 12) return fmt(q.answer.value, 0);
  const c = q.answer.kind === 'choice' ? q.choices?.find((x) => x.id === q.answer.correct) : undefined;
  const t = c && hm(c.text.fr);
  return t ? fmt(Number(t[1]), Number(t[2] ?? 0)) : '';
}

export function routeMedecine(c: MedCtx): Routed | null {
  const { q, named, out, skip } = c;
  const v = q.visual;
  if (!v) return null;
  const ans: SceneSpec['bind'] = numericAnswer(q) ? { ans: { from: 'answer', reveal_only: true } } : {};

  // the waiting-room floor of tiles (tapis.005, .007): the picture is the floor itself, never "n groups of m"
  if (v.kind === 'grid' && numericAnswer(q) && ((v.data?.cells ?? []) as { label?: { en?: string } }[]).every((c) => /tile/.test(c.label?.en ?? ''))) {
    const nums = numbersIn(`${q.story.fr} ${q.prompt.fr}`);
    const rug = !/yellow/.test(JSON.stringify(v.data?.cells ?? [])) && nums.length >= 4;
    return out({
      archetype: 'medecine.tile-floor',
      setting: 'clinic-waiting-floor',
      requires: named,
      bind: {
        cols: { from: 'visual', pointer: '/data/cols' },
        rows: { from: 'visual', pointer: '/data/rows' },
        ...(rug ? { rugR: { from: 'text', index: 2 }, rugC: { from: 'text', index: 3 } } : {}),
        ans: { from: 'answer', reveal_only: true },
      },
      props: [],
      hook: { kind: 'pop-in', at_ms: 400 },
      alt: {
        fr: 'Le sol de la salle d’attente : {cols} colonnes et {rows} rangées de carreaux' + (rug ? ', avec un tapis posé dans un coin.' : ', bleus ou jaunes.'),
        en: 'The waiting room floor: {cols} columns and {rows} rows of tiles' + (rug ? ', with a rug in one corner.' : ', blue or yellow.'),
        reveal: { fr: 'Il y a {ans} carreaux à compter.', en: 'There are {ans} tiles to count.' },
      },
    });
  }

  // cards that carry their own text (times, masses, sums): the cards are the picture; order and match change at the reveal
  const gcells = (v.kind === 'grid' ? (v.data?.cells ?? []) : []) as { label?: { fr?: string; en?: string } }[];
  if (v.kind === 'grid' && v.data?.rows === 1 && gcells.length >= 2 && gcells.length <= 6 && gcells.every((c) => c.label?.fr && !/^img:/.test(c.label.fr))) {
    return out({
      archetype: 'medecine.card-row',
      setting: `clinic-cards-${q.answer.kind}`,
      requires: named,
      bind: { n: { from: 'visual', pointer: '/data/cells' }, ...ans },
      props: [],
      hook: { kind: 'drop-in', at_ms: 400 },
      alt: {
        fr: '{n} cartes de la clinique, chacune avec son nombre ou son heure écrit dessus.',
        en: '{n} clinic cards, each with its number or time written on it.',
        reveal: { fr: 'Les cartes se rangent ou se relient dans le bon ordre.', en: 'The cards move or pair up in the right order.' },
      },
    });
  }

  // every clock: the waiting room, the wall clock is the hero, a line of animals, a vet (ambient choices vary with the question id)
  if (v.kind === 'clock' && typeof v.data?.hour === 'number') {
    const h = hash(q.id);
    const pool = ['dog', 'cat', 'rabbit'];
    const first = ['dog', 'cat', 'rabbit'].find((k) => named.includes(k)) ?? pool[h % 3]!;
    const kinds = [first, pool[(h >>> 2) % 3]!, pool[(h >>> 4) % 3]!].slice(0, 2 + (h % 3)).join('.');
    return out({
      archetype: 'medecine.waiting-room',
      setting: `clinic-waiting-queue-${2 + (h % 3)}-${(h >>> 6) % 4}-${kinds}${endTime(q)}-d${(h >>> 8) % 4}`,
      requires: named,
      bind: { hour: { from: 'visual', pointer: '/data/hour' }, minute: { from: 'visual', pointer: '/data/minute' } },
      props: [],
      hook: { kind: 'sweep-hands', at_ms: 300 },
      reveal: { ok: 'chime-rocket', ko: 'check-hands' },
      alt: {
        fr: 'Une très grande horloge ronde dans la salle d’attente de la clinique, avec une petite et une grande aiguille. Des animaux attendent en file sur un banc et une vétérinaire sourit près de la porte.',
        en: 'A very big round clock in the clinic waiting room, with a small hand and a big hand. Animals wait in a line on a bench and a smiling vet stands by the door.',
        reveal: endTime(q) ? { fr: 'Les aiguilles avancent jusqu’à l’heure de la réponse.', en: 'The hands move on to the time of the answer.' } : { fr: 'L’heure est {hour} h {minute:pad2}.', en: 'The time is {hour}:{minute:pad2}.' },
      },
    });
  }

  // the dose vial: total = what was given + what is left, in drops (a vial) or treats (a box)
  if (v.kind === 'numberline' && v.data?.style === 'vial') {
    const segs: number[] = (v.data.segments ?? []).map((s: { value: number }) => s.value);
    const missing = v.data.after?.segments?.[0]?.value;
    const total = v.data.max;
    const given = segs.reduce((a, b) => a + b, 0);
    if (!segs.length || segs.length > 2 || typeof total !== 'number' || typeof missing !== 'number' || given + missing !== total) return skip('vial numberline that is not total = given + left');
    if (total > 80) return skip(`a vial of ${total} is over the 80 cap`);
    const treat = v.data.unit?.en === 'treats';
    const num = typeof q.answer.value === 'number';
    const bind: SceneSpec['bind'] = { total: { from: 'visual', pointer: '/data/max' } };
    if (segs.length === 1) bind.given = { from: 'visual', pointer: '/data/segments/0/value' };
    else {
      bind.g0 = { from: 'visual', pointer: '/data/segments/0/value' };
      bind.g1 = { from: 'visual', pointer: '/data/segments/1/value' };
      bind.given = { from: 'derive', op: 'add', a: 'g0', b: 'g1' };
    }
    bind.left = num ? { from: 'answer', reveal_only: true } : { from: 'visual', pointer: '/data/after/segments/0/value' };
    if (segs.length === 1 && num) bind.wrong = { from: 'derive', op: 'add', a: 'total', b: 'given', reveal_only: true };
    const things = treat ? { fr: ['friandises', 'friandise'], en: ['treats', 'treat'] } : { fr: ['gouttes', 'goutte'], en: ['drops', 'drop'] };
    return out({
      archetype: 'medecine.dose-vial',
      setting: treat ? 'clinic-corner-treat-box' : 'clinic-corner-doses',
      requires: named,
      bind,
      props: total <= 60 ? [{ id: 'slots', count: '$total', layout: 'vial', lane: 'mid' }, { id: treat ? 'treats' : 'drops', count: '$given', layout: 'vial', lane: 'mid' }] : [],
      hook: { kind: 'thought-cloud', at_ms: 600 },
      reveal: { ok: 'fill-hop', ko: num && segs.length === 1 ? 'ghost-sum' : 'recount' },
      alt: {
        fr: treat
          ? 'Un animal regarde une boîte de friandises à {total} places. Il y a {given} friandises dedans et de la place au-dessus.'
          : `Un animal regarde un flacon de dose gradué jusqu’à {total}. Il y a {given} ${things.fr[0]} dedans et de la place au-dessus.`,
        en: treat ? 'An animal watches a treat box with room for {total}. It holds {given} treats with space above.' : `An animal watches a dose vial marked up to {total}. It holds {given} ${things.en[0]} with room above.`,
        reveal: { fr: `Il manque {left} ${things.fr[0]} : elles tombent une à une.`, en: `{left} ${things.en[0]} are missing: they fall in one by one.` },
      },
    });
  }

  // mass charts: a pet on a scale for every bar
  const numAns: SceneSpec['bind'] = typeof q.answer.value === 'number' ? ans : {};
  const bars = v.kind === 'bars' ? (v.data as Bars) : null;
  const title = `${bars?.title?.fr ?? ''} ${bars?.title?.en ?? ''}`;
  if (bars && bars.bars?.length && bars.bars.length <= 5) {
    if (/temp|°|degr/i.test(title)) {
      return out({
        archetype: 'medecine.thermometer',
        setting: 'clinic-waiting-thermometers',
        requires: named,
        bind: { n: { from: 'visual', pointer: '/data/bars' }, ...numAns },
        props: [],
        hook: { kind: 'light-sweep', at_ms: 500 },
        alt: {
          fr: 'Un mur de {n} {n:thermomètre|thermomètres} dans la salle d’attente, chacun avec son niveau et son heure.',
          en: 'A wall of {n} {n:thermometer|thermometers} in the waiting room, each with its level and its time.',
        },
      });
    }
    if (/masse|mass|poids|weight/i.test(title)) {
      return out({
        archetype: 'medecine.scale',
        setting: `clinic-pets-scales${winnerBar(q, bars.bars as { value: number; label?: { fr?: string; en?: string } }[])}`,
        requires: named,
        bind: { n: { from: 'visual', pointer: '/data/bars' }, ...numAns },
        props: [],
        hook: { kind: 'pop-in', at_ms: 500 },
        alt: {
          fr: '{n} {n:animal|animaux} sur des balances de la clinique ; l’aiguille et le nombre de chaque balance sont visibles.',
          en: '{n} {n:animal|animals} on clinic scales; each scale shows its needle and its number.',
        },
      });
    }
  }

  // a plain number line: a clinic measuring tape
  if (v.kind === 'numberline' && typeof v.data?.min === 'number' && typeof v.data?.max === 'number' && typeof v.data?.step === 'number') {
    return out({
      archetype: 'medecine.ruler',
      setting: 'clinic-measuring-tape',
      requires: named,
      bind: { min: { from: 'visual', pointer: '/data/min' }, max: { from: 'visual', pointer: '/data/max' }, step: { from: 'visual', pointer: '/data/step' }, ...ans },
      props: [],
      hook: { kind: 'drop-in', at_ms: 500 },
      reveal: { ok: 'hop-wave', ko: 'nod-count' },
      alt: {
        fr: 'Un long mètre ruban de clinique, de {min} à {max}, avec un repère tous les {step}.',
        en: 'A long clinic measuring tape from {min} to {max}, with a mark every {step}.',
      },
    });
  }
  return null;
}
