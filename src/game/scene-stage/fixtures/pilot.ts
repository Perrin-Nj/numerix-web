// Pilot scenes (T055). Local typed fixtures until the API serves `question.scene` (see specs/001-three-worlds-premium/contract-delta.md).
// The `source` blocks are copied from the seed questions; the specs hold NO hand-typed counts: every number is bound.
import type { SceneSource, SceneSpec } from '../spec';

export type PilotScene = { id: string; world: 'echecs' | 'medecine' | 'espace'; grade: number; spec: SceneSpec; fr: SceneSource; en: SceneSource };

/** echecs.cases.004: "A row of the board has 8 squares. Pawns cover 6 squares. How many squares are free?" (answer 2) */
export const echecsCases004: PilotScene = {
  id: 'echecs.cases.004',
  world: 'echecs',
  grade: 1,
  spec: {
    v: 1,
    archetype: 'echecs.board-row',
    setting: 'study',
    subjects: ['board', 'pawn'],
    bind: {
      cols: { from: 'visual', pointer: '/data/cols' },
      covered: { from: 'visual', pointer: '/data/cells' },
      free: { from: 'answer', reveal_only: true },
    },
    props: [{ id: 'pawns', count: '$covered', layout: 'row', lane: 'mid', at: { from: 'visual', pointer: '/data/cells' } }],
    camera: { preset: 'dolly-in', tilt_deg: 5, drift: 'slow' },
    light: { key: 'warm-left', fx: ['dust', 'glint'] },
    hook: { kind: 'pop-in', at_ms: 250 },
    reveal: { ok: 'hop-wave-count', ko: 'nod-count' },
    alt: {
      fr: 'Une rangée de {cols} cases sur un échiquier. {covered} pions sont posés sur des cases.',
      en: 'One row of {cols} squares on a chessboard. {covered} pawns stand on squares.',
      reveal: { fr: 'Les cases libres sont numérotées : il y en a {free}.', en: 'The free squares are numbered: there are {free}.' },
    },
  },
  fr: {
    id: 'echecs.cases.004',
    story: 'Une rangée de l’échiquier a 8 cases.',
    prompt: 'Des pions couvrent 6 cases. Combien de cases sont libres ?',
    calc: '8-6',
    visual: {
      kind: 'grid',
      data: { cols: 8, rows: 1, board: true, cells: [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1 })) },
    },
    correctAnswer: 2,
  },
  en: {
    id: 'echecs.cases.004',
    story: 'A row of the board has 8 squares.',
    prompt: 'Pawns cover 6 squares. How many squares are free?',
    calc: '8-6',
    visual: {
      kind: 'grid',
      data: { cols: 8, rows: 1, board: true, cells: [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1 })) },
    },
    correctAnswer: 2,
  },
};

/** medecine.doses.001: "A puppy must take 20 drops. He took 12: how many are left?" (answer 8) */
export const medecineDoses001: PilotScene = {
  id: 'medecine.doses.001',
  world: 'medecine',
  grade: 2,
  spec: {
    v: 1,
    archetype: 'medecine.dose-tray',
    setting: 'clinic',
    subjects: ['puppy', 'dropper', 'drops'],
    bind: {
      total: { from: 'text', index: 0 },
      given: { from: 'text', index: 1 },
      left: { from: 'answer', reveal_only: true },
    },
    props: [
      { id: 'slots', count: '$total', layout: 'ten-frame', lane: 'mid' },
      { id: 'drops', count: '$given', layout: 'ten-frame', lane: 'mid' },
    ],
    camera: { preset: 'rise', tilt_deg: 4, drift: 'slow' },
    light: { key: 'cool-top', fx: ['dust', 'glint'] },
    hook: { kind: 'drop-in', at_ms: 300 },
    reveal: { ok: 'fill-hop', ko: 'fill-tilt' },
    alt: {
      fr: 'Un chiot regarde un plateau de {total} places pour les gouttes. {given} places ont une goutte.',
      en: 'A puppy watches a tray with {total} places for drops. {given} places hold a drop.',
      reveal: { fr: 'Il en reste {left} à ajouter.', en: '{left} more are needed.' },
    },
  },
  fr: {
    id: 'medecine.doses.001',
    story: 'Léa aide à la clinique des animaux.',
    prompt: 'Un chiot doit prendre 20 gouttes. Il en a pris 12 : combien en reste-t-il ?',
    math_text: '12 + ? = 20',
    calc: '20-12',
    visual: { kind: 'numberline', data: { style: 'vial', max: 20, segments: [{ value: 12, tone: 'a' }] } },
    correctAnswer: 8,
  },
  en: {
    id: 'medecine.doses.001',
    story: 'Lea helps at the animal clinic.',
    prompt: 'A puppy must take 20 drops. He took 12: how many are left?',
    math_text: '12 + ? = 20',
    calc: '20-12',
    visual: { kind: 'numberline', data: { style: 'vial', max: 20, segments: [{ value: 12, tone: 'a' }] } },
    correctAnswer: 8,
  },
};

/** espace.horloge.001: "The control centre clock is round, with a small hand and a big hand. What time does the clock show?" (3 h) */
export const espaceHorloge001: PilotScene = {
  id: 'espace.horloge.001',
  world: 'espace',
  grade: 2,
  spec: {
    v: 1,
    archetype: 'espace.control-clock',
    setting: 'control-centre',
    subjects: ['clock', 'planet', 'robot'],
    bind: {
      hour: { from: 'visual', pointer: '/data/hour' },
      minute: { from: 'visual', pointer: '/data/minute' },
    },
    props: [],
    camera: { preset: 'orbit', tilt_deg: 4, drift: 'slow' },
    light: { key: 'cool-top', fx: ['stars'] },
    hook: { kind: 'sweep-hands', at_ms: 300 },
    reveal: { ok: 'chime-glow', ko: 'point-hour' },
    alt: {
      fr: 'L’horloge ronde du centre de contrôle, avec une petite aiguille et une grande aiguille. La petite aiguille est près du {hour}, la grande pointe vers le haut.',
      en: 'The round clock of the control centre, with a small hand and a big hand. The small hand is near the {hour} and the big hand points straight up.',
      reveal: { fr: 'L’heure est {hour} h.', en: 'The time is {hour} o’clock.' },
    },
  },
  fr: {
    id: 'espace.horloge.001',
    story: 'L’horloge du centre de contrôle est ronde, avec une petite et une grande aiguille.',
    prompt: 'Quelle heure l’horloge montre-t-elle ?',
    visual: { kind: 'clock', data: { hour: 3, minute: 0, theme: 'space' } },
    correctAnswer: '3 h',
  },
  en: {
    id: 'espace.horloge.001',
    story: 'The control centre clock is round, with a small hand and a big hand.',
    prompt: 'What time does the clock show?',
    visual: { kind: 'clock', data: { hour: 3, minute: 0, theme: 'space' } },
    correctAnswer: '3 h',
  },
};

export const PILOT_SCENES: PilotScene[] = [espaceHorloge001, echecsCases004, medecineDoses001];

export const SCENES_BY_ID: Record<string, PilotScene> = Object.fromEntries(PILOT_SCENES.map((p) => [p.id, p]));
