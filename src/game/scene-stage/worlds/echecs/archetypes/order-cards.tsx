'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { EcFrame, parseCfg } from '../frame';
import { Ob } from '../glyphs';
import './order-cards.css';

/**
 * echecs.order-cards: "put these in order". The cards are the question's own cells (pieces, numbers, squares), laid out in the order the story
 * gives them on a wooden rack with numbered empty slots. Right: the cards glide to their slots with a small arc, the slots light, the coach cheers.
 * Wrong: the same glide, slowly, with a "fewer to more" band under the rack, so the child sees how to read the order. Cards never disappear.
 * Order keys: numbers (labels), the column `x` of a piece, the rank of a piece (pawn < knight < bishop < rook < queen), or the square rank (`order.sq.<col>`).
 */
type Cell = { x: number; y: number; label?: { fr?: string; en?: string } };
const RANK = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
export default function OrderCards({ scene, phase, locale }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const data = (scene.visual?.data ?? {}) as { cells?: Cell[]; rows?: number };
  let cards: { key: number; g?: string; text?: string }[] = [];
  if (cfg.a === 'sq') {
    const n = scene.values.n ?? data.rows ?? 5;
    const perm = [2, 0, 4, 1, 3, 5, 6, 7];
    cards = Array.from({ length: n }, (_, j) => perm.filter((p) => p < n)[j]!).map((k) => ({ key: k, text: `${cfg.b}${k + 1}` }));
  } else {
    cards = (data.cells ?? []).map((c) => {
      const lab = (c.label?.[locale] ?? '').replace(/^img:/, '');
      const num = Number(lab);
      if (Number.isFinite(num) && lab !== '') return { key: num, text: lab };
      const g = lab.replace(/^chess-/, '').replace(/-b$/, '');
      const rank = RANK.indexOf(g);
      return { key: cfg.a === 'rank' && rank >= 0 ? rank : c.x, g, text: cfg.a === 'rank' ? undefined : `${c.x}` };
    });
  }
  const sorted = [...cards].map((c, i) => ({ i, key: c.key })).sort((a, b) => a.key - b.key || a.i - b.i);
  const to = new Map(sorted.map((s, j) => [s.i, j]));
  const n = cards.length;
  const names = [...new Set(cards.map((c) => c.g).filter((x): x is string => !!x))];
  return (
    <EcFrame scene={scene} phase={phase} objects={names} gaze="down">
      <div className="oc-root" style={{ '--n': n } as CSSProperties}>
        <div className="oc-rack">
          <div className="oc-slots">
            {cards.map((_, j) => <i key={j} className="oc-slot" style={{ '--j': j } as CSSProperties}><b>{j + 1}</b></i>)}
          </div>
          <div className="oc-cards">
            {cards.map((c, i) => (
              <div key={i} className="oc-card mv-unit" style={{ '--i': i, '--dx': (to.get(i) ?? i) - i } as CSSProperties}>
                <div className="oc-face">
                  {c.g && <Ob g={c.g} i={i + cfg.tone} />}
                  {c.text && <b className="oc-num">{c.text}</b>}
                </div>
              </div>
            ))}
          </div>
        </div>
        <i className="oc-arrow" />
      </div>
    </EcFrame>
  );
}
