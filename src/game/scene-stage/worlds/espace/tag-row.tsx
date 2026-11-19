'use client';
import { Item } from './kit';
import { Frame, Plate, css, defOf, nums } from './parts';
import type { ArchetypeProps } from '../../registry';
import './espace.css';

/**
 * espace.tag-row: the objects a story names, once each, in a row on their pedestals with a plate each (the number painted on a rocket, a code, an
 * hour that is still hidden). Setting `es:tags:<glyph>:<room>:<plate>`; `n` is the spelled count of the text, `p0..p5` the numbers the text paints on them.
 * Without a count the room itself is the picture: screens glow, the crew member points at them (control questions that name no number).
 * Right: the row hops in turn, plates light. Gentle miss: the plates are read one by one, each pulsing, left to right.
 */
export default function TagRow({ scene }: ArchetypeProps) {
  const d = defOf(scene);
  const n = scene.values.n;
  const painted = nums(scene).filter((_, k) => scene.spec.bind[`n${k}`] !== undefined);
  const count = n ?? 0;
  const q = d.x === 'time' ? '?:??' : d.x === 'code' ? '???' : '?';
  const w = count ? Math.min(15, 78 / count) : 0;
  return (
    <Frame scene={scene} glyphs={[d.g]}>
      {count > 0 ? (
        <div className="es-row" style={css({ '--rn': count, '--rw': w })}>
          {Array.from({ length: count }, (_, k) => (
            <div key={k} className="es-pod mv-unit" style={css({ '--i': k })}>
              <div className="es-pod-it"><Item g={d.g} i={k * 2 + 1} /></div>
              <i className="es-ped" />
              <Plate v={painted[k] ?? q} i={k} tone={painted[k] === undefined ? 'q' : 'n'} className="mv-pulse" />
            </div>
          ))}
        </div>
      ) : (
        <div className="es-screens" aria-hidden>
          {[0, 1, 2].map((k) => (
            <i key={k} className="mv-pulse nx-twinkle" style={css({ '--i': k, '--d': `${k * 0.9}s` })} />
          ))}
        </div>
      )}
    </Frame>
  );
}
