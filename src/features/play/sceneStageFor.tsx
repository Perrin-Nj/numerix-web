import type { ReactNode } from 'react';
import { appConfig } from '@/config/app';
import type { Question } from '@/data/api/types';
import { SceneStage, type SceneSpec, type StagePhase } from '@/game/scene-stage';
import { sceneApproved } from '@/game/scene-stage/approval';

/**
 * The one hook point of the scene stage in the play screen. Returns the scene for a question that carries `scene`
 * (the three default worlds, served by the API; see specs/001-three-worlds-premium/contract-delta.md), or null so the
 * caller keeps its current stage. Swappable: only this file knows where the spec and the numbers come from.
 */
export function sceneStageFor(q: Question | undefined, phase: StagePhase, correctAnswer: unknown, fallback: ReactNode, qaAll = false, id?: string): ReactNode | null {
  const qq = q as (Question & { id?: string; scene?: SceneSpec }) | undefined; // id: the bank question id (contract-delta), absent until the API sends it
  if (!sceneApproved(id ?? qq?.id, appConfig.features.scenes, qaAll)) return null;
  const spec = qq?.scene;
  if (!q || !spec) return null;
  const answer = typeof correctAnswer === 'number' || typeof correctAnswer === 'string' ? correctAnswer : null;
  return (
    <SceneStage
      spec={spec}
      source={{ story: q.story ?? '', prompt: q.prompt ?? '', math_text: q.math_text, visual: q.visual, correctAnswer: answer }}
      phase={phase}
      fallback={fallback}
    />
  );
}
