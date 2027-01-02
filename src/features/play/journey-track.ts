import type { JourneyNode } from '@/data/api/types';

/** Stable key of a node: a quest id on a track (several quests can share a skill), else the skill id. */
export const nodeKey = (n: JourneyNode) => n.quest?.id ?? n.skill_id;

/**
 * Splits the journey for the quest track. `track` is false when the API sent no grade on any quest (flag off):
 * the screen then behaves as before. `main` is the child's grade in order, `earlier` the lower grades (replay).
 * `currentId` is the first open quest of the main grade, or null when all are done.
 */
export function trackView(nodes: JourneyNode[]) {
  const grades = nodes.map((n) => n.quest?.grade).filter((g): g is number => typeof g === 'number');
  if (!grades.length) return { track: false as const, grade: null, main: nodes, earlier: [] as JourneyNode[], currentId: null };
  const grade = Math.max(...grades);
  const main = nodes.filter((n) => n.quest?.grade === grade);
  const earlier = nodes.filter((n) => n.quest?.grade !== grade);
  const open = main.find((n) => n.state === 'available' || n.state === 'in_progress');
  return { track: true as const, grade, main, earlier, currentId: open ? nodeKey(open) : null };
}
