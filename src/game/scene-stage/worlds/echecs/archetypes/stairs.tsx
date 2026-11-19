'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { Cluster, EcFrame, parseCfg, Tag } from '../frame';
import './stairs.css';

/**
 * echecs.stairs: a growing pattern built as a real staircase of the story's own objects (pawns, tokens, trophies). Each step is a column of
 * exactly its count (`s<k>`, bound from the question's own bars or rows); one dotted step with a "?" waits at the end. Right: the steps hop in
 * turn and the "jump" between steps shows as a small tag (+4, +4); wrong: the same tags are walked one by one, slowly. Nothing is hidden.
 * Setting `stairs.object.mode.tN`. Props are the steps (`step-<k>`, count `$s<k>`).
 */
export default function Stairs({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const obj = cfg.a || 'pawn';
  const steps = scene.spec.props.map((p, k) => ({ n: scene.props[p.id]?.count ?? 0, k }));
  const max = Math.max(...steps.map((s) => s.n), 1);
  const cols = max > 24 ? 4 : max > 10 ? 3 : max > 4 ? 2 : 1;
  const rv = scene.revealed;
  return (
    <EcFrame scene={scene} phase={phase} objects={[obj]} gaze="board">
      <div className="st-root" style={{ '--n': steps.length + 1, '--max': Math.ceil(max / cols) } as CSSProperties}>
        <div className="st-floor" />
        {steps.map((s, i) => (
          <div key={i} className="st-col mv-unit" style={{ '--i': i, '--h': Math.ceil(s.n / cols) / Math.ceil(max / cols) } as CSSProperties}>
            <Cluster g={obj} n={s.n} cols={Math.min(cols, Math.max(s.n, 1))} tint={cfg.tone} className="st-objs" />
            <Tag className="st-val">{s.n}</Tag>
            {i > 0 && rv && <b className="st-jump" style={{ '--i': i } as CSSProperties}>+{s.n - steps[i - 1]!.n}</b>}
          </div>
        ))}
        <div className="st-col st-next" style={{ '--i': steps.length, '--h': 0.6 } as CSSProperties}><b className="st-q">?</b></div>
      </div>
    </EcFrame>
  );
}
