import fs from 'node:fs';
import { it } from 'vitest';
import { routeQuestion, type RawQuestion } from './route';
it('cov', () => {
  const qs = (JSON.parse(fs.readFileSync('C:/nx/ct-espace/seed/questions/espace.json', 'utf8')) as { questions: RawQuestion[] }).questions;
  const by: Record<string, string> = {};
  for (const q of qs) { const r = routeQuestion('espace', q); if (!('skip' in r) && !r.spec.archetype.endsWith('3d')) by[q.id] = `${r.spec.archetype} ${r.spec.setting}`; else if ('skip' in r) by[q.id] = 'skip'; }
  fs.writeFileSync('C:/nx/scene-qa/gl3d/rest.json', JSON.stringify(by, null, 0));
});
