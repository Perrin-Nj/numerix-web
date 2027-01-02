import type { World } from '@/data/api/types';

export const ALL_GRADES = [1, 2, 3, 4, 5, 6] as const;
/** Years that are always offered; later years depend on world data. */
const BASE_MAX = 4;

/** A grade is offered when it is a base year or some parent-ready world serves it. Fail closed while worlds load. */
export function gradeServed(grade: number, worlds: readonly World[] | undefined): boolean {
  if (grade <= BASE_MAX) return true;
  return (worlds ?? []).some((w) => w.ready === true && (w.grade_max ?? 0) >= grade);
}

/** The grade a promote action would move to, or null (at year 6 or when the next year is not served yet). */
export function nextGrade(grade: number, worlds: readonly World[] | undefined): number | null {
  const next = grade + 1;
  return next <= ALL_GRADES.length && gradeServed(next, worlds) ? next : null;
}
