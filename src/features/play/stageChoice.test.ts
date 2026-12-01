import { describe, expect, it } from 'vitest';
import { stageInputs, stageKind } from './stageChoice';
import type { Question } from '@/data/api/types';

const on = { hasScene: false, hasBeat: true, outcomeStage: false, showHow: false, hasMethodVisual: false, hasVisual: false };

// The play screen and the render-audit page both draw the stage from stageKind: this pins its priority order.
describe('stageKind', () => {
  it('scene wins until the how-to picture shows', () => {
    expect(stageKind({ ...on, hasScene: true, hasVisual: true })).toBe('scene');
    expect(stageKind({ ...on, hasScene: true, outcomeStage: true, showHow: true, hasMethodVisual: true })).toBe('how');
  });
  it('visual, then answer on the same visual, else no picture at all', () => {
    expect(stageKind({ ...on, hasVisual: true })).toBe('visual');
    expect(stageKind({ ...on, hasVisual: true, outcomeStage: true })).toBe('answer-on-visual');
    expect(stageKind(on)).toBe('none');
  });
});

describe('stageInputs', () => {
  it('a question without choices gets the compact stage, except true or false', () => {
    expect(stageInputs({ choices: [] } as unknown as Question).compact).toBe(true);
    expect(stageInputs({ choices: [], kind: 'truefalse' } as unknown as Question).compact).toBe(false);
  });
});
