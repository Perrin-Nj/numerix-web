import type { WorldId } from '@/data/api/types';

/** Bundled real-object photos (public/objects) a world counts when the question brings none: two looks so the second group differs from the first. */
export const ITEMS: Record<WorldId, [string, string]> = {
  nature: ['acorn', 'pinecone'],
  espace: ['ringed-planet', 'rocket'],
  cuisine: ['cookie', 'red-apple'],
  sport: ['soccer-ball', 'tennis'],
  construction: ['hammer', 'wrench'],
  medecine: ['bandage', 'cat'],
  science: ['pebble', 'thermometer'],
  echecs: ['chess-pawn-b', 'chess-rook'],
  ocean: ['shell', 'tropical-fish'],
  dinosaures: ['t-rex', 'sauropod'],
  animaux: ['rabbit', 'turtle'],
  musique: ['drum', 'trumpet'],
  transport: ['bus', 'sailboat'],
  pirates: ['coin', 'sailboat'],
  marche: ['red-apple', 'banana'],
  meteo: ['umbrella', 'snowflake'],
  robots: ['robot', 'wrench'],
  arts: ['pencil', 'artist-palette'],
  hiver: ['snowflake', 'pinecone'],
  jeux: ['game-die', 'puzzle-piece'],
  histoires: ['drum', 'coin'],
  english: ['pencil', 'artist-palette'],
  francais: ['pencil', 'puzzle-piece'],
};
