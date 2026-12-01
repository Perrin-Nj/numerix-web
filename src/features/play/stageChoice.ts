import type { Question } from '@/data/api/types';

/** What the play screen derives from a question before it draws the stage. Shared with the dev render-audit page. */
export function stageInputs(q: Question | undefined) {
  const compact = Boolean(q && q.choices.length === 0 && q.kind !== 'truefalse');
  return { compact };
}

export type StageKind = 'scene' | 'how' | 'answer-on-visual' | 'visual' | 'none';

/**
 * Which picture fills the stage, in the exact priority order of the play screen. Only the real 3D scene, the question's own diagram
 * and the how-to figure ever draw: 'none' means no picture at all (story, question and answers only).
 */
export function stageKind(a: {
  hasScene: boolean;
  hasBeat: boolean;
  outcomeStage: boolean;
  showHow: boolean;
  hasMethodVisual: boolean;
  hasVisual: boolean;
}): StageKind {
  if (a.hasScene && !a.showHow) return 'scene';
  if (a.hasBeat && a.outcomeStage && a.showHow && a.hasMethodVisual) return 'how';
  if (a.hasBeat && a.outcomeStage && a.hasVisual) return 'answer-on-visual';
  if (a.hasBeat && a.hasVisual) return 'visual';
  return 'none';
}
