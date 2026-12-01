// The six rooms of the espace world.
export const ES_ROOMS = ['control', 'cargo', 'greenhouse', 'quarters', 'exterior', 'surface'] as const;
export type EsRoom = (typeof ES_ROOMS)[number];
export const asRoom = (r: string | undefined): EsRoom => ((ES_ROOMS as readonly string[]).includes(r ?? '') ? (r as EsRoom) : 'control');
