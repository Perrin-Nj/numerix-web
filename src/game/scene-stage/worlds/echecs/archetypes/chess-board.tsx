'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { EcFrame, parseCfg, Tag } from '../frame';
import { Ob } from '../glyphs';
import { pathOf, pieceOfLabel, same, type BoardData, type Piece, type Sq } from '../legal';
import './chess-board.css';

/**
 * echecs.chess-board: a real board (cols x rows, a1 bottom left) with coordinates and the question's own pieces on their own squares.
 * Reveal: the moving piece glides along its LEGAL path (corner by corner, a knight through its elbow), leaves a trail and lands with a squash;
 * target squares light one by one; the answer sits on a plate. The miss runs the same path slowly. Nothing red.
 * Modes (setting `mode.a.b.tN`): board (the visual as given), corner (a k x k corner is removed, `k`), pattern (the cells repeat to `len` squares).
 * `a` = "dark" when a one-rank board starts with a dark square (else the first square is light).
 */
type Cell = NonNullable<BoardData['cells']>[number];

const FILES = 'abcdefghijklmnopqrstuvwxyz';

export default function ChessBoard({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const d = (scene.visual?.data ?? { cols: 8, rows: 8 }) as BoardData;
  const v = scene.values;
  const rv = scene.revealed;
  let cells = d.cells ?? [];
  let cols = d.cols;
  const rows = d.rows;
  if (cfg.mode === 'pattern' && cells.length) {
    const len = v.len ?? cols;
    const key = (c: Cell) => c.label?.fr ?? '';
    let p = 1;
    while (p < cells.length && !cells.every((c, i) => key(c) === key(cells[i % p]!))) p++;
    cols = len;
    cells = Array.from({ length: len }, (_, i) => ({ ...cells[i % p]!, x: i + 1, y: 1 }));
  }
  const path = pathOf(d);
  const mover = path ? cells.findIndex((c) => same(c, path.start)) : -1;
  const legs = path ? Math.min(path.pts.length - 1, 3) : 0;
  const glyphOf = (c: Cell) => pieceOfLabel(c.label?.fr);
  const names = [...new Set(cells.map(glyphOf).filter((x): x is Piece => !!x))];
  const marks = d.after?.marks ?? [];
  const dark1 = rows === 1 ? cfg.a === 'dark' : true;
  const counted = cfg.mode === 'pattern' && v.ans != null ? names.find((n) => cells.filter((c) => glyphOf(c) === n).length === v.ans) : undefined;
  let nth = 0;
  const tag = rv ? (v.ans != null ? String(v.ans) : scene.answerText && scene.answerText.length <= 8 ? scene.answerText : '') : '';
  const sq = (x: number, y: number): CSSProperties => ({ '--x': x - 1, '--y': rows - y } as CSSProperties);
  const mv: Record<string, number> = {};
  if (path) path.pts.forEach((p, k) => ((mv[`--mx${k}`] = p.x - path.start.x), (mv[`--my${k}`] = path.start.y - p.y)));
  const removed = cfg.mode === 'corner' ? Math.min(v.k ?? 0, cols, rows) : 0;
  const end = path?.pts[path.pts.length - 1];
  return (
    <EcFrame scene={scene} phase={phase} objects={names.length ? names : ['pawn']} gaze="board">
      <div className="ch-root" data-phase={phase}>
        <div className="ch-board" style={{ '--cols': cols, '--rows': rows } as CSSProperties}>
          <div className="ch-ranks" aria-hidden>{Array.from({ length: rows }, (_, j) => <i key={j}>{rows - j}</i>)}</div>
          <div className="ch-files" aria-hidden>{Array.from({ length: cols }, (_, j) => <i key={j}>{d.axes === 'numbers' ? j + 1 : FILES[j]}</i>)}</div>
          <div className="ch-squares" data-tl={(rows % 2 === 1) === dark1 ? 'dark' : 'light'} />
          {removed > 0 && <i className="ch-gone" style={{ '--k': removed } as CSSProperties} />}
          {rv && path && path.walked.map((s, k) => <i key={`t${k}`} className="ch-trail" style={{ ...sq(s.x, s.y), '--t': (k + 1) / path.walked.length } as CSSProperties} />)}
          {rv && marks.map((m, k) => <i key={`m${k}`} className="ch-mark" data-tone={m.tone ?? 'info'} style={{ ...sq(m.x, m.y), '--k': k } as CSSProperties} />)}
          {rv && end && <i className="ch-land" style={sq(end.x, end.y)} />}
          {cells.map((c, i) => {
            const g = glyphOf(c);
            const n = rv && counted && g === counted ? ++nth : 0;
            return (
              <div key={i} className="ch-pc mv-unit" data-mover={i === mover ? '' : undefined} data-legs={i === mover ? legs : undefined} style={{ ...sq(c.x, c.y), '--i': i, ...(i === mover ? mv : {}) } as CSSProperties}>
                {g ? <Ob g={g} i={cfg.tone + c.x + c.y} /> : <b className="ch-txt">{(c.label?.fr ?? '').replace(/^img:/, '')}</b>}
                {n > 0 && <b className="ch-n" style={{ '--k': n } as CSSProperties}>{n}</b>}
              </div>
            );
          })}
        </div>
        {tag && <Tag className="ch-ans">{tag}</Tag>}
      </div>
    </EcFrame>
  );
}
