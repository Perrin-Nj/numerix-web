'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { Cluster, EcFrame, parseCfg, Tag } from '../frame';
import { Ob } from '../glyphs';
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
  const rv = scene.revealed;
  if (cfg.mode === 'hops') {
    // counting by jumps: a track of `max / step` hops, a pawn hopping from mark to mark; the marks are numbered as the child counts
    const step = scene.values.step ?? 1;
    const hops = Math.floor((scene.values.max ?? step) / step);
    return (
      <EcFrame scene={scene} phase={phase} objects={['pawn']} gaze="board">
        <div className="st-root st-hops" style={{ '--hops': hops } as CSSProperties}>
          <div className="st-track">
            {Array.from({ length: hops + 1 }, (_, k) => (
              <i key={k} className="st-mark" data-shown={k <= 1 || rv ? '' : undefined} style={{ '--k': k } as CSSProperties}><b>{k * step}</b></i>
            ))}
            <div className="st-pawn"><Ob g="pawn" i={cfg.tone} /></div>
          </div>
          <Tag className="st-step">+ {step}</Tag>
        </div>
      </EcFrame>
    );
  }
  const keys = Object.keys(scene.values).filter((k) => /^s\d+$/.test(k)).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const tens = cfg.b === 'tens';
  const ans = scene.values.ans;
  const steps = keys.map((k, i) => ({ n: scene.values[k]!, k: i }));
  const draw = (n: number) => (tens ? Math.ceil(n / 10) : n);
  const max = Math.max(...steps.map((s) => draw(s.n)), 1);
  const cols = max > 24 ? 4 : max > 10 ? 3 : max > 4 ? 2 : 1;
  return (
    <EcFrame scene={scene} phase={phase} objects={tens ? ['token'] : [obj]} gaze="board">
      <div className="st-root" style={{ '--n': steps.length + 1, '--max': Math.ceil(max / cols) } as CSSProperties}>
        <div className="st-floor" />
        {steps.map((s, i) => (
          <div key={i} className="st-col mv-unit" style={{ '--i': i, '--h': Math.ceil(draw(s.n) / cols) / Math.ceil(max / cols) } as CSSProperties}>
            <Cluster g={tens ? 'token' : obj} n={draw(s.n)} cols={Math.min(cols, Math.max(draw(s.n), 1))} tint={cfg.tone} className="st-objs" />
            <Tag className="st-val">{s.n}</Tag>
            {i > 0 && rv && <b className="st-jump" style={{ '--i': i } as CSSProperties}>{s.n - steps[i - 1]!.n > 0 ? '+' : '−'}{Math.abs(s.n - steps[i - 1]!.n)}</b>}
          </div>
        ))}
        {tens && <Tag className="st-ten">10 = 1</Tag>}
        {rv && ans != null ? (
          <div className="st-col st-next st-fill mv-unit" style={{ '--i': steps.length, '--h': Math.min(1, Math.max(0.3, draw(ans) / max)) } as CSSProperties}>
            <Cluster g={tens ? 'token' : obj} n={Math.min(draw(ans), 40)} cols={Math.min(cols, Math.max(draw(ans), 1))} tint={cfg.tone} className="st-objs" />
            <Tag className="st-val">{ans}</Tag>
          </div>
        ) : (
          <div className="st-col st-next" style={{ '--i': steps.length, '--h': 0.6 } as CSSProperties}><b className="st-q">?</b></div>
        )}
      </div>
    </EcFrame>
  );
}
