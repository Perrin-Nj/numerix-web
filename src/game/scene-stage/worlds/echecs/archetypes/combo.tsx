'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { Cluster, EcFrame, parseCfg, Tag } from '../frame';
import { Ob } from '../glyphs';
import './combo.css';

/**
 * echecs.combo: "how many different ...". The choices are on the table as the story's own objects; the reveal builds every combination.
 *  grid:  `a` choices of one kind (ribbon colours) times `b` of another (stickers): a x b badges appear, row by row.
 *  three: `a`, `b`, `c` choices (boards, sets, trophies): three trays and the chain a x b, then x c.
 *  pairs: `n` friends around a table; every pair gets a line, once (n(n-1)/2), counted.
 *  die:   one die tumbling; at the reveal its `faces` (answer, reveal only) fan out with their pips.
 * Setting `mode.objectA.objectB.tN`; objects in `scene.spec.props` order (`a`, `b`, `c`).
 */
export default function Combo({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const v = scene.values;
  const rv = scene.revealed;
  const ids = scene.spec.props.map((p) => p.id.replace(/-\d+$/, ''));
  const names = [...new Set([...ids, 'badge', 'person', 'die'])];
  if (cfg.mode === 'die') {
    const faces = v.faces ?? 0;
    return (
      <EcFrame scene={scene} phase={phase} objects={['die']} gaze="down">
        <div className="cb-root" data-mode="die">
          <div className="cb-die"><Ob g="die" i={cfg.tone} /></div>
          {rv && (
            <div className="cb-faces">
              {Array.from({ length: faces }, (_, j) => <i key={j} className="cb-face" data-n={j + 1} style={{ '--j': j } as CSSProperties} />)}
            </div>
          )}
          {rv && <Tag className="cb-sum">{faces}</Tag>}
        </div>
      </EcFrame>
    );
  }
  if (cfg.mode === 'pairs') {
    const n = v.n ?? 4;
    const pts = Array.from({ length: n }, (_, k) => ({ x: 50 + 36 * Math.cos((k / n) * 2 * Math.PI - Math.PI / 2), y: 46 + 34 * Math.sin((k / n) * 2 * Math.PI - Math.PI / 2) }));
    const lines: { a: number; b: number }[] = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) lines.push({ a, b });
    const twice = cfg.b === 'x2'; // each pair plays twice (one game with each colour): a second, offset line per pair
    return (
      <EcFrame scene={scene} phase={phase} objects={['person', 'board']} gaze="board">
        <div className="cb-root" data-mode="pairs">
          <div className="cb-ring" />
          {rv && (
            <svg className="cb-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              {lines.map((l, k) => <line key={k} x1={pts[l.a]!.x} y1={pts[l.a]!.y} x2={pts[l.b]!.x} y2={pts[l.b]!.y} style={{ '--k': k } as CSSProperties} />)}
              {twice && lines.map((l, k) => <line key={`b${k}`} className="cb-l2" x1={pts[l.a]!.x + 1.6} y1={pts[l.a]!.y + 1.6} x2={pts[l.b]!.x + 1.6} y2={pts[l.b]!.y + 1.6} style={{ '--k': k + lines.length } as CSSProperties} />)}
            </svg>
          )}
          {pts.map((p, k) => (
            <div key={k} className="cb-who mv-unit" style={{ left: `${p.x}%`, top: `${p.y}%`, '--i': k } as CSSProperties}><Ob g="person" i={k + cfg.tone} /></div>
          ))}
          {rv && <Tag className="cb-sum">{twice ? `${lines.length} × 2 = ${lines.length * 2}` : lines.length}</Tag>}
        </div>
      </EcFrame>
    );
  }
  const a = v.a ?? 1;
  const b = v.b ?? 1;
  const c = v.c;
  return (
    <EcFrame scene={scene} phase={phase} objects={names} gaze="down">
      <div className="cb-root" data-mode={cfg.mode} style={{ '--a': a, '--b': b } as CSSProperties}>
        <div className="cb-tray cb-ta"><Cluster g={ids[0] ?? 'ribbon'} n={a} cols={a} tint={cfg.tone} /><Tag className="cb-n">{a}</Tag></div>
        <div className="cb-tray cb-tb"><Cluster g={ids[1] ?? 'sticker'} n={b} cols={b} tint={cfg.tone + 2} /><Tag className="cb-n">{b}</Tag></div>
        {c != null && <div className="cb-tray cb-tc"><Cluster g={ids[2] ?? 'trophy'} n={c} cols={c} tint={cfg.tone + 4} /><Tag className="cb-n">{c}</Tag></div>}
        {rv && cfg.mode === 'grid' && (
          <div className="cb-grid">
            {Array.from({ length: a * b }, (_, k) => <i key={k} className="cb-badge" style={{ '--k': k, '--r': Math.floor(k / a), '--c': k % a } as CSSProperties}>{cfg.a === 'pair' ? <><Ob g={ids[0] ?? 'board'} i={k % a} /><Ob g={ids[1] ?? 'set'} i={Math.floor(k / a) + 2} /></> : <Ob g="badge" i={k % a} />}</i>)}
          </div>
        )}
        {rv && cfg.mode === 'three' && (
          <div className="cb-chain"><Tag className="cb-c1">{a} × {b} = {a * b}</Tag><Tag className="cb-c2">{a * b} × {c} = {a * b * (c ?? 1)}</Tag></div>
        )}
        {rv && cfg.mode === 'grid' && <Tag className="cb-sum">{a} × {b} = {a * b}</Tag>}
      </div>
    </EcFrame>
  );
}
