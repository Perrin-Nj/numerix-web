// Mechanical chess move legality for the scene gate: a drawn move must be one the piece can really make (squares y=1 is rank 1, x=1 is file a).
export type Sq = { x: number; y: number };
export type Board = { cols: number; rows: number };
export type Piece = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';
export const PIECES: readonly Piece[] = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];

const inside = (b: Board, s: Sq) => s.x >= 1 && s.x <= b.cols && s.y >= 1 && s.y <= b.rows;

/** One move of `piece` from `a` to `b`. A pawn arrow may span several pushes (shortcut: pawn captures and double-step starts are not modelled, upgrade when a question needs them). */
export function legalMove(piece: Piece, a: Sq, c: Sq, board: Board): boolean {
  if (!inside(board, a) || !inside(board, c)) return false;
  const dx = c.x - a.x;
  const dy = c.y - a.y;
  const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
  if (!ax && !ay) return false;
  switch (piece) {
    case 'pawn': return dx === 0 && dy > 0;
    case 'knight': return (ax === 1 && ay === 2) || (ax === 2 && ay === 1);
    case 'bishop': return ax === ay;
    case 'rook': return dx === 0 || dy === 0;
    case 'queen': return ax === ay || dx === 0 || dy === 0;
    case 'king': return Math.max(ax, ay) === 1;
  }
}

/** The corner points of a drawn arrow, `via` included (the knight's elbow). Non-knights: each leg must itself be legal; knights: the elbow must be one of the two L corners. */
export function legalArrow(piece: Piece, a: Sq, c: Sq, board: Board, via?: Sq): boolean {
  if (piece === 'knight') {
    if (!legalMove('knight', a, c, board)) return false;
    return !via || (via.x === a.x && via.y === c.y) || (via.x === c.x && via.y === a.y);
  }
  return via ? legalMove(piece, a, via, board) && legalMove(piece, via, c, board) : legalMove(piece, a, c, board);
}

/** Squares walked by a straight leg, start excluded, end included. A knight leg jumps (just the landing square). */
export function legSquares(piece: Piece, a: Sq, c: Sq): Sq[] {
  if (piece === 'knight') return [c];
  const n = Math.max(Math.abs(c.x - a.x), Math.abs(c.y - a.y));
  return Array.from({ length: n }, (_, k) => ({ x: a.x + (Math.sign(c.x - a.x) * (k + 1)), y: a.y + Math.sign(c.y - a.y) * (k + 1) }));
}

export const pieceOfLabel = (label?: string): Piece | null => {
  const g = (label ?? '').replace(/^img:chess-/, '').replace(/-b$/, '');
  return (PIECES as readonly string[]).includes(g) ? (g as Piece) : null;
};

type Cell = { x: number; y: number; label?: { fr?: string; en?: string } };
export type BoardData = { cols: number; rows: number; cells?: Cell[]; axes?: string; after?: { arrows?: { from: Sq; to: Sq; via?: Sq }[]; marks?: { x: number; y: number; tone?: string }[] } };
export const same = (a: Sq, b: Sq) => a.x === b.x && a.y === b.y;

/** The moves the visual draws: the mover's corner points, the squares walked and the piece. Null when nothing moves. */
export function pathOf(d: BoardData): { start: Sq; pts: Sq[]; walked: Sq[]; piece: Piece | null } | null {
  const arrows = d.after?.arrows ?? [];
  if (!arrows.length) return null;
  const start = arrows[0]!.from;
  const piece = pieceOfLabel((d.cells ?? []).find((c) => same(c, start))?.label?.fr);
  const pts: Sq[] = [start];
  const walked: Sq[] = [];
  let at = start;
  for (const a of arrows) {
    for (const p of [a.via, a.to]) {
      if (!p || same(p, at)) continue;
      walked.push(...legSquares(piece ?? 'rook', at, p));
      pts.push(p);
      at = p;
    }
  }
  return { start, pts, walked, piece };
}


/** True when the drawn moves are one piece's chain of legal moves (each arrow starts where the last one ended). */
export function movesAreLegal(d: BoardData): boolean {
  const arrows = d.after?.arrows ?? [];
  if (!arrows.length) return true;
  const p = pathOf(d);
  if (!p?.piece) return false;
  const board = { cols: d.cols, rows: d.rows };
  let at = arrows[0]!.from;
  for (const a of arrows) {
    if (!same(a.from, at) || !legalArrow(p.piece, a.from, a.to, board, a.via)) return false;
    at = a.to;
  }
  return p.pts.length - 1 <= 3;
}
