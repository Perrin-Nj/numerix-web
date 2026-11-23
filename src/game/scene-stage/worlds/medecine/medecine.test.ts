// Medecine scenes: samples route, pass the content gate, bind the question's own numbers, leak no answer before the reveal, and the world stays >= 95 percent covered.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveScene } from '../../bind';
import { routeQuestion, type RawQuestion } from '../../route';
import { checkScene } from '../../validate';
import { petOf } from './scale';
import { MEDECINE_SAMPLES } from './samples';

describe('medecine samples', () => {
  const all = Object.values(MEDECINE_SAMPLES);
  it('every sample passes the content gate in fr and en', () => {
    for (const p of all) expect(checkScene(p), p.id).toEqual([]);
  });
  it('no answer-bound number exists before the reveal', () => {
    for (const p of all) {
      const q = resolveScene(p.spec, p.fr);
      for (const [name, b] of Object.entries(p.spec.bind)) if (b.from === 'answer' || (b.from === 'derive' && b.reveal_only)) expect(q.values[name], `${p.id}.${name}`).toBeUndefined();
    }
  });
  it('a 40 drop vial draws 40 slots and 25 given drops; 70 with two doses gives 55', () => {
    const v40 = resolveScene(MEDECINE_SAMPLES['medecine.doses.004']!.spec, MEDECINE_SAMPLES['medecine.doses.004']!.fr);
    expect([v40.values.total, v40.values.given]).toEqual([40, 25]);
    const v70 = resolveScene(MEDECINE_SAMPLES['medecine.doses.007']!.spec, MEDECINE_SAMPLES['medecine.doses.007']!.fr);
    expect([v70.values.total, v70.values.given]).toEqual([70, 55]);
  });
  it('treats are not drops and a cat story keeps its cat', () => {
    const t = MEDECINE_SAMPLES['medecine.doses.002']!;
    expect(t.spec.setting).toMatch(/treat/);
    expect(t.spec.requires).toEqual(expect.arrayContaining(['cat', 'treat', 'box']));
  });
  it('scale pets: icon, then label, never a stand-in animal', () => {
    expect(petOf({ value: 3, icon: 'dog' }, '')).toBe('dog');
    expect(petOf({ value: 3, label: { fr: 'lapin', en: 'rabbit' } }, '')).toBe('rabbit');
    expect(petOf({ value: 3, label: { fr: 'furet', en: 'ferret' } }, 'dog')).toBe('ferret');
    expect(petOf({ value: 3, label: { fr: 'semaine 1', en: 'week 1' } }, 'cat')).toBe('cat');
  });
});

const seed = 'C:/nx/ct-medecine/seed/questions/medecine.json';
describe.skipIf(!fs.existsSync(seed))('medecine coverage', () => {
  it('covers at least 95 percent of the 122 questions, the rest are honest refusals', () => {
    const qs = (JSON.parse(fs.readFileSync(seed, 'utf8')) as { questions: RawQuestion[] }).questions;
    let covered = 0;
    for (const q of qs) {
      const r = routeQuestion('medecine', q);
      if (!('skip' in r) && checkScene(r).length === 0) covered++;
      else if ('skip' in r) expect(r.skip).toMatch(/cap/);
    }
    expect(covered / qs.length).toBeGreaterThanOrEqual(0.95);
  });
});

describe.skipIf(!fs.existsSync(seed))('medecine variety', () => {
  it('questions of one quest and one archetype never share camera, light and room', () => {
    const qs = (JSON.parse(fs.readFileSync(seed, 'utf8')) as { questions: RawQuestion[] }).questions;
    const seen = new Map<string, string>();
    const clash: string[] = [];
    for (const q of qs) {
      const r = routeQuestion('medecine', q);
      if ('skip' in r) continue;
      const key = `${q.quest}|${r.spec.archetype}|${r.spec.camera.preset}|${r.spec.light.key}|${r.spec.room}`;
      if (seen.has(key)) clash.push(`${q.id} = ${seen.get(key)}`);
      else seen.set(key, q.id);
    }
    expect(clash).toEqual([]);
  });
});

describe.skipIf(!fs.existsSync(seed))('medecine reveal numbers', () => {
  const qs = fs.existsSync(seed) ? (JSON.parse(fs.readFileSync(seed, 'utf8')) as { questions: RawQuestion[] }).questions : [];
  const routed = (id: string) => {
    const q = qs.find((x) => x.id === id)!;
    const r = routeQuestion('medecine', q);
    if ('skip' in r) throw new Error(r.skip);
    return { q, r };
  };
  it('tapis.005 and tapis.007 draw the floor and reveal the real answer (44, 47), not n x m', () => {
    for (const [id, want] of [['medecine.tapis.005', 44], ['medecine.tapis.007', 47]] as const) {
      const { q, r } = routed(id);
      expect(r.spec.fb ?? r.spec.archetype).toBe('medecine.tile-floor');
      const src = { story: r.fr.story, prompt: r.fr.prompt, calc: q.answer.calc, correctAnswer: q.answer.value, visual: q.visual } as never;
      expect(resolveScene(r.spec, src, { reveal: true }).values.ans).toBe(want);
    }
  });
  it('poids.006 points at the rabbit (bar 1), not the ferret', () => {
    expect(routed('medecine.poids.006').r.spec.setting).toMatch(/-w1$/);
  });
  it('time-after questions carry the answer time', () => {
    const e = (id: string) => /-e(\d+:\d+)/.exec(routed(id).r.spec.setting)?.[1];
    expect([e('medecine.horaire.004'), e('medecine.horaire.006'), e('medecine.horaire.009'), e('medecine.horaire.014'), e('medecine.salle.007')]).toEqual(['3:0', '2:45', '4:30', '3:1', '10:0']);
  });
  it('the animals the story names are in the routed scene', () => {
    expect(routed('medecine.peluches.007').r.spec.requires).toContain('giraffe');
  });
  it('order and match cards: ranks and partner texts reach the reveal, nothing before it', () => {
    const { q, r } = routed('medecine.horaire.011');
    expect(r.spec.fb ?? r.spec.archetype).toBe('medecine.card-row');
    const o = resolveScene(r.spec, { story: r.fr.story, prompt: r.fr.prompt, visual: r.fr.visual, correctAnswer: r.fr.correctAnswer }, { reveal: true });
    expect(o.answerText).toBe('4,1,3,2'); // 7 h 45 first, then 8 h 30, 9 h, 10 h 15
    expect(resolveScene(r.spec, r.fr).answerText).toBeUndefined();
    expect(q.answer.kind).toBe('order');
    expect(resolveScene(routed('medecine.horaire.012').r.spec, routed('medecine.horaire.012').r.fr, { reveal: true }).answerText).toBe('trois heures et demie|six heures et quart|dix heures moins le quart');
  });
});
