// Glyph names the router and the 3D plans share (the old drawn glyphs are archived, see docs/archive/2D_SCENES.md).
const ALIAS: Record<string, string> = {
  'chess-pawn-b': 'pawn', 'chess-rook': 'rook', 'chess-knight': 'knight', 'chess-bishop': 'bishop', 'chess-queen': 'queen', 'chess-king': 'king',
  'water-drop': 'drop', tile: 'mat', 'tile-yellow': 'mat', 'tile-blue': 'mat', 'person-man': 'person', 'person-woman': 'person',
};
export const GLYPHS = ['pawn', 'rook', 'knight', 'bishop', 'queen', 'king', 'person', 'chair', 'dog', 'cat', 'rabbit', 'mouse', 'hamster', 'guinea', 'ferret', 'giraffe', 'plush', 'bandage', 'drop', 'box', 'glove', 'treat', 'kibble', 'bag', 'mat', 'cell', 'panel', 'crate', 'star', 'planet', 'moon', 'rocket', 'astronaut', 'comet', 'satellite', 'capsule', 'sun'] as const;
export function glyphName(raw: string | undefined, fallback: string): string {
  const k = (raw ?? '').replace(/^img:/, '');
  const g = ALIAS[k] ?? k;
  return (GLYPHS as readonly string[]).includes(g) ? g : fallback;
}
