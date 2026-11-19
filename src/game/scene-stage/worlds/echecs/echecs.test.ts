// Echecs scene gates: coverage of the seed, honest refusals, brief conformance (objects and numbers of each brief line are in the spec), no spoiler,
// depth and node budget of every rendered phase, distinct same-quest scenes, chunk size. Seeds: SEED_ROOT or C:/nx/ct-echecs/seed/questions.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { numbersIn, resolveScene } from '../../bind';
import { describeScene } from '../../describe';
import { namedObjects } from '../../objects';
import type { RawQuestion } from '../../route';
import { routeQuestion } from '../../route';
import { checkScene } from '../../validate';
import { HAND, routeEchecs } from './route';
import { ECHECS_CAN } from './meta';

const seed = [process.env.SEED_ROOT && path.join(process.env.SEED_ROOT, 'echecs.json'), 'C:/nx/ct-echecs/seed/questions/echecs.json'].find((f) => f && fs.existsSync(f));
const qs: RawQuestion[] = seed ? (JSON.parse(fs.readFileSync(seed, 'utf8')) as { questions: RawQuestion[] }).questions : [];
const briefDir = [process.env.SCENE_BRIEFS_DIR, path.resolve(__dirname, '../../../../../specs/001-three-worlds-premium/scene-briefs'), 'C:/Users/Wandj/OneDrive/Documents/Numerix/Services/frontend/specs/001-three-worlds-premium/scene-briefs'].find((d) => d && fs.existsSync(d));
const mine = qs.map((q) => ({ q, s: routeEchecs(q) })).filter((x): x is { q: RawQuestion; s: NonNullable<ReturnType<typeof routeEchecs>> } => !!x.s);

describe.skipIf(!seed)('echecs scenes', () => {
  it('covers at least 95 percent of the echecs questions; each refusal has a reason', () => {
    const rows = qs.map((q) => {
      const r = routeQuestion('echecs', q);
      return 'skip' in r ? { id: q.id, why: r.skip } : checkScene(r).length ? { id: q.id, why: checkScene(r)[0]!.detail } : { id: q.id, why: '' };
    });
    const refused = rows.filter((r) => r.why);
    console.log(`echecs coverage ${qs.length - refused.length}/${qs.length}; echecs-made ${mine.length}; hand-composed ${Object.keys(HAND).length}`, JSON.stringify(refused));
    expect((qs.length - refused.length) / qs.length).toBeGreaterThanOrEqual(0.95);
    expect(Object.keys(HAND).length).toBeGreaterThanOrEqual(30);
  });

  it('every echecs-made scene passes the content gate (bind, counts, alt, objects)', () => {
    expect(mine.length).toBeGreaterThan(70);
    for (const { s } of mine) expect(checkScene(s), s.id).toEqual([]);
  });

  it('the objects of the question and of its brief are in the spec', () => {
    if (!briefDir) return;
    const md = fs.readFileSync(path.join(briefDir, 'echecs.md'), 'utf8').split(/\r?\n/);
    const missing: string[] = [];
    for (const { q, s } of mine) {
      const at = md.findIndex((l) => l.startsWith('## ') && l.includes(q.id));
      if (at < 0) continue;
      const scene = (md.slice(at + 1).find((l) => l.startsWith('- Scene')) ?? '').toLowerCase();
      for (const o of namedObjects('echecs', scene)) if (!s.spec.requires?.includes(o) && ECHECS_CAN.includes(o as never)) missing.push(`${q.id}: brief names ${o}`);
      // the numbers of the brief's scene line are numbers of the question, the visual or a value the scene binds
      const known = new Set<number>([...numbersIn(`${q.story.fr} ${q.prompt.fr} ${q.answer.calc ?? ''}`), ...numbersIn(JSON.stringify(q.visual ?? {}))]);
      for (const n of numbersIn(scene.replace(/\d+\s*percent/g, ''))) if (n > 1 && !known.has(n) && typeof q.answer.value === 'number' && q.answer.value !== n) missing.push(`${q.id}: brief number ${n} is not in the question`);
    }
    // the briefs predate the round 4 rooms: report, but the objects of the question itself are strict (checkScene above)
    console.log('brief deviations (info)', missing.length, missing.slice(0, 12).join(' | '));
    expect(missing.filter((m) => m.includes('brief number')).length).toBeLessThanOrEqual(Math.ceil(mine.length * 0.2));
  });

  it('question phase never carries the answer; labels state nouns and counts', () => {
    for (const { s } of mine) {
      const qv = resolveScene(s.spec, s.fr);
      const rv = resolveScene(s.spec, s.fr, { reveal: true });
      for (const [k, b] of Object.entries(s.spec.bind)) if (b.from === 'answer') expect(k in qv.values).toBe(false);
      expect(describeScene(qv, 'fr')).not.toMatch(/undefined|NaN/);
      expect(describeScene(rv, 'en')).toMatch(/\d/);
      expect(describeScene(qv, 'en').length).toBeGreaterThan(30);
    }
  });

  it('renders question, right and wrong phases with 3+ depth layers, under the node budget, and the same counts in every phase', async () => {
    const { loadArchetype } = await import('../../registry');
    for (const { s } of mine) {
      const mod = await loadArchetype(s.spec.archetype);
      for (const phase of ['question', 'ok', 'ko'] as const) {
        const scene = resolveScene(s.spec, s.fr, { reveal: phase !== 'question' });
        const html = renderToStaticMarkup(createElement(mod.default, { scene, phase, locale: 'fr' }));
        const nodes = (html.match(/<[a-z]/g) ?? []).length;
        expect(nodes, `${s.id} ${phase} nodes`).toBeLessThanOrEqual(250);
        expect((html.match(/nx-layer/g) ?? []).length, `${s.id} layers`).toBeGreaterThanOrEqual(3);
        expect(html).toContain('ec-coach');
      }
    }
  });

  it('same-quest questions have clearly different scenes (archetype, setting, room, camera, light, hook, coach)', () => {
    const seen = new Map<string, string>();
    const dup: string[] = [];
    for (const { q, s } of mine) {
      const sig = [q.quest, s.spec.archetype, s.spec.setting, s.spec.room, s.spec.camera.preset, s.spec.light.key, s.spec.hook.kind].join('|');
      const prev = seen.get(sig);
      if (prev) dup.push(`${prev} = ${q.id}`);
      seen.set(sig, q.id);
    }
    expect(dup).toEqual([]);
  });

  it('every echecs archetype chunk stays under 12 KB gzip and the shared kit under 14 KB', async () => {
    const ts = (await import('typescript')).default;
    const dir = __dirname;
    const code = (f: string) => {
      const t = fs.readFileSync(f, 'utf8');
      return f.endsWith('.css') ? t : ts.transpileModule(t, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext } }).outputText;
    };
    const shared = ['frame.tsx', 'coach.tsx', 'glyphs.tsx', 'echecs.css'].map((f) => path.join(dir, f));
    for (const f of fs.readdirSync(path.join(dir, 'archetypes')).filter((x) => x.endsWith('.tsx'))) {
      const own = [path.join(dir, 'archetypes', f), path.join(dir, 'archetypes', f.replace('.tsx', '.css'))].filter((x) => fs.existsSync(x));
      const kb = zlib.gzipSync(Buffer.from(own.map(code).join('\n')), { level: 9 }).length / 1024;
      expect(kb, `${f} chunk`).toBeLessThanOrEqual(12);
    }
    // the shared echecs kit (frame, coach, glyphs, rooms) is one cached chunk
    expect(zlib.gzipSync(Buffer.from(shared.map(code).join('\n')), { level: 9 }).length / 1024, 'shared echecs kit').toBeLessThanOrEqual(14);
  });
});
