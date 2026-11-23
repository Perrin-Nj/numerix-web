// 3D plans of the echecs and medecine worlds: charts (bars and pictographs) and boards (chess boards, picture grids). Pure, like plan.ts.
import { glyphName } from '../kit/glyphs';
import type { ResolvedScene } from '../spec';
import { pieceOfLabel, type BoardData } from '../worlds/echecs/legal';
import { tokenOf } from './geo';
import type { BayPlan } from './plan';

type L = { fr?: string; en?: string };

export function worldPlan(scene: ResolvedScene, locale: 'fr' | 'en'): BayPlan | null {
  const world = scene.spec.archetype.split('.')[0]!;
  const R = scene.revealed;
  const setting = scene.spec.setting;
  const fallback = glyphName(setting.split('-').pop(), world === 'echecs' ? 'pawn' : 'cell');
  if (/-chart-/.test(setting) && (scene.visual?.kind === 'bars' || scene.visual?.kind === 'pictograph')) {
    const d = scene.visual.data as { bars?: { label?: L; value: number; icon?: string }[]; rows?: { label?: L; count: number; icon?: string }[]; max?: number };
    const pict = scene.visual.kind === 'pictograph';
    const items = pict ? (d.rows ?? []).map((r) => ({ label: r.label?.[locale] ?? '', v: r.count, icon: r.icon })) : (d.bars ?? []).map((b) => ({ label: b.label?.[locale] ?? '', v: b.value, icon: b.icon }));
    if (!items.length || items.length > (pict ? 6 : 8) || items.some((i) => !Number.isFinite(i.v) || i.v < 0 || i.v > 120)) return null;
    return { kind: 'bars', token: tokenOf(glyphName(items[0]!.icon, fallback)), pict, items: items.map(({ label, v }) => ({ label, v })), max: Math.max(d.max ?? 0, ...items.map((i) => i.v), 1), ans: R && scene.values.ans !== undefined ? scene.values.ans : null };
  }
  const chess = scene.spec.archetype.endsWith('chess-board');
  const isGrid = /-grid-/.test(setting) && scene.visual?.kind === 'grid';
  if ((chess && setting.startsWith('board.')) || isGrid) {
    const d = scene.visual?.data as (BoardData & { cells?: { x: number; y: number; label?: L }[] }) | undefined;
    if (scene.visual?.kind !== 'grid' || !d) return null;
    const cols = scene.values.cols ?? d.cols;
    const rows = scene.values.rows ?? d.rows;
    if (!cols || !rows || cols > 12 || rows > 12 || cols * rows > 100) return null;
    const cells = (d.cells ?? []).slice(0, 60).map((c) => ({ x: c.x, y: c.y, token: chess ? (pieceOfLabel(c.label?.fr) ?? '') : tokenOf(glyphName(c.label?.[locale === 'fr' ? 'fr' : 'en'] ?? c.label?.fr, fallback)) })).filter((c) => c.token);
    if (cells.some((c) => c.x < 1 || c.y < 1 || c.x > cols || c.y > rows)) return null;
    const after = R ? d.after : undefined;
    return {
      kind: 'board', world, cols, rows, yUp: chess, checker: chess ? 'chess' : 'mat', dark: chess && setting.split('.')[1] === 'dark', cells,
      arrows: after?.arrows?.map((a) => ({ from: a.from, to: a.to, via: a.via })) ?? null,
      marks: after?.marks?.map((m) => ({ x: m.x, y: m.y, good: m.tone === 'good' })) ?? null,
      ans: R && scene.values.ans !== undefined ? scene.values.ans : null,
    };
  }
  return null;
}
