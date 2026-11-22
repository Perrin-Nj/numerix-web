// A routed question must reach the stage as a scene, never as the photo: the QA page and the play screen share sceneStageFor.
import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { process.env.NEXT_PUBLIC_FEATURE_SCENES = 'true'; });
import { photoFallback } from './stage-check';
import { routeQuestion, type RawQuestion } from '@/game/scene-stage/route';
import { sceneSpecFor } from './qa-beat';

const FILE = process.env.SEED_ROOT ? `${process.env.SEED_ROOT}/espace.json` : 'C:/nx/ct-espace/seed/questions/espace.json';

describe.skipIf(!fs.existsSync(FILE))('routed espace questions draw a scene', () => {
  const qs = (JSON.parse(fs.readFileSync(FILE, 'utf8')) as { questions: RawQuestion[] }).questions;
  it('every routed question gets a spec, a stage and a binding that resolves', () => {
    const bad: string[] = [];
    for (const q of qs) {
      if ('skip' in routeQuestion('espace', q)) continue;
      const spec = sceneSpecFor('espace', q);
      const why = spec ? photoFallback(q, spec) : 'no spec';
      if (why) bad.push(`${q.id}: ${why}`);
    }
    expect(bad).toEqual([]);
  });
});
