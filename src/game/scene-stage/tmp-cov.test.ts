import fs from 'node:fs';
import { it } from 'vitest';
import { routeQuestion, type RawQuestion } from './route';
it('cov', () => {
  const qs = (JSON.parse(fs.readFileSync('C:/nx/ct-espace/seed/questions/espace.json', 'utf8')) as { questions: RawQuestion[] }).questions;
  const by: Record<string, string[]> = {};
  for (const q of qs) { const r = routeQuestion('espace', q); const a = 'skip' in r ? 'skip' : r.spec.archetype; (by[a] ??= []).push(q.id); }
  fs.writeFileSync('C:/nx/scene-qa/gl3d/cov.json', JSON.stringify(by));
});
