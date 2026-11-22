'use client';
import type { CSSProperties } from 'react';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { Vet } from './vet';

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const PETS = ['dog', 'cat', 'rabbit'];

/**
 * The people and furniture of a clinic room, drawn in the far lane of every medecine scene: a vet and a pet who react to the answer
 * (see vet.css) and the room's own furniture (reception desk and calendar, supply cupboard, exam table, ward cages, waiting bench).
 * The question id picks the side, the vet's look and the pet, so two questions of one quest never share the same corner. A pet the story names is the one drawn.
 */
export function MedDecor({ room, seed, requires, lean }: { room: string; seed: string; requires: readonly string[]; lean?: boolean }) {
  const h = hash(`${seed}|${room}`);
  const named = PETS.find((p) => requires.includes(p));
  const pet = named ?? PETS[(h >>> 3) % 3]!;
  const flip = h % 2;
  return (
    <div className="md-decor" data-room={room} data-flip={flip} style={{ '--h': h % 7 } as CSSProperties}>
      <GlyphDefs names={[pet]} />
      <i className="md-prop md-a" />
      <i className="md-prop md-b" />
      <i className="md-prop md-c" />
      {!lean && (
        <div className="md-vet">
          <Vet look={(h >>> 1) % 4} lx={flip ? 1.4 : -1.4} ly={0.6} />
        </div>
      )}
      <div className="md-pet">
        <div className="md-pet-in nx-anim">
          <Glyph g={pet} i={h} />
        </div>
      </div>
    </div>
  );
}
