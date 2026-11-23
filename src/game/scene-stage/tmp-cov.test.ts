import fs from 'node:fs';
import { it } from 'vitest';
import { routeQuestion, type RawQuestion } from './route';
it('cov', () => {
  const out: Record<string, Record<string, string[]>> = {};
  for (const w of ['echecs', 'medecine'] as const) {
    const qs = (JSON.parse(fs.readFileSync(`C:/nx/ct-${w}/seed/questions/${w}.json`, 'utf8')) as { questions: RawQuestion[] }).questions;
    out[w] = {};
    for (const q of qs) { const r = routeQuestion(w, q); const a = 'skip' in r ? 'skip' : `${r.spec.archetype} ${r.spec.setting.split(':').slice(0, 2).join(':').slice(0, 40)}`; (out[w][a] ??= []).push(q.id); }
  }
  fs.writeFileSync('C:/nx/scene-qa/gl3d/rest2.json', JSON.stringify(out));
});
