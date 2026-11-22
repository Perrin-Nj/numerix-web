// Echecs world vocabulary added to the shared story-objects rule: the things the echecs questions name that the base kit had no word for.
// objects.ts merges ECHECS_VOCAB into its echecs block; the echecs archetypes draw every id below with a glyph of their own (glyphs.tsx).
export const ECHECS_VOCAB: Record<string, RegExp> = {
  ribbon: /\brubans?\b|\bribbons?\b/i,
  rope: /\bcordes?\b|\brope\b|\bfil\b|\bthread\b|\bstring\b/i,
  baguette: /baguettes?|moulding|\bborders?\b/i,
  van: /fourgonnettes?|\bvans?\b|minibus/i,
  box: /boîtes?|\bboxe?s?\b/i,
  token: /jetons?|\btokens?\b/i,
  badge: /\bbadges?\b/i,
  die: /(?<!\p{L})dés?(?!\p{L})|\bdice\b|\bdie\b/iu,
  team: /équipes?|\bteams?\b/i,
  carpet: /tapis|\bmats?\b|\bcarpets?\b/i,
  set: /\bjeux\b|\bjeu d['’]échecs|\bchess sets?\b|\bpiece sets?\b/i,
  sticker: /autocollants?|stickers?/i,
};

/** fr one, fr many, en one, en many (alt text: "5 chaises", "1 van"). */
export const ECHECS_NOUN: Record<string, [string, string, string, string]> = {
  ribbon: ['ruban', 'rubans', 'ribbon', 'ribbons'],
  rope: ['corde', 'cordes', 'rope', 'ropes'],
  baguette: ['baguette', 'baguettes', 'moulding strip', 'moulding strips'],
  van: ['fourgonnette', 'fourgonnettes', 'van', 'vans'],
  token: ['jeton', 'jetons', 'token', 'tokens'],
  badge: ['badge', 'badges', 'badge', 'badges'],
  die: ['dé', 'dés', 'die', 'dice'],
  team: ['équipe', 'équipes', 'team', 'teams'],
  table: ['table', 'tables', 'table', 'tables'],
  trophy: ['trophée', 'trophées', 'trophy', 'trophies'],
  set: ['jeu', 'jeux', 'chess set', 'chess sets'],
  sticker: ['autocollant', 'autocollants', 'sticker', 'stickers'],
  carpet: ['tapis', 'tapis', 'mat', 'mats'],
  pbox: ['boîte', 'boîtes', 'box', 'boxes'],
};
