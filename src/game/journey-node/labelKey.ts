import type { JourneyNode } from '@/data/api/types';

/** Message key of the small caption under a node. Without quest-track fields this is the plain state, as before. */
export function nodeLabelKey(node: Pick<JourneyNode, 'state' | 'locked_reason' | 'quest'>) {
  if (node.state === 'locked') {
    if (node.locked_reason === 'grade') return 'lockedGrade';
    if (node.locked_reason === 'previous_quest') return 'lockedPrevious';
    return 'locked';
  }
  if (node.state === 'mastered' && node.quest?.done_by_level) return 'doneByLevel';
  return node.state;
}

/** Stars under a done node: the quest's own best count on a track, else the revisit level. */
export function nodeStars(node: Pick<JourneyNode, 'level' | 'quest'>) {
  return Math.max(0, Math.min(5, node.quest?.stars ?? node.level ?? 0));
}
