'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import './tile-floor.css';

type Cell = { x: number; y: number; label?: { en?: string } };

/**
 * medecine.tile-floor: the waiting-room floor as its own tiles (cols x rows from the grid visual, blue or yellow from each cell label).
 * A rug of rugR x rugC tiles (bound from the text) sits over the top-left corner. Reveal: the tiles that count (visible ones, or the blue ones)
 * light up in turn and the answer plate shows the number the question asks for, never a number the story already gave.
 */
export default function TileFloor({ scene }: ArchetypeProps) {
  const d = (scene.visual?.data ?? {}) as { cols?: number; rows?: number; cells?: Cell[] };
  const cols = scene.values.cols ?? d.cols ?? 1;
  const rows = scene.values.rows ?? d.rows ?? 1;
  const rugR = scene.values.rugR ?? 0;
  const rugC = scene.values.rugC ?? 0;
  const ans = scene.values.ans;
  const colour = (c: Cell | undefined) => (/yellow/.test(c?.label?.en ?? '') ? 'y' : 'b');
  const mixed = (d.cells ?? []).some((c) => colour(c) === 'y');
  const at = new Map((d.cells ?? []).map((c) => [`${c.x},${c.y}`, c]));
  let k = 0;
  return (
    <div className="tf-root" data-world="medecine" style={{ '--cols': cols, '--rows': rows } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={scene.spec.requires ?? []} room={scene.spec.room} seed={scene.spec.brief?.id} lean />
      </Layer>
      <Layer z={0}>
        <GlyphDefs names={['mat']} />
        <div className="tf-floor" style={{ '--rr': rugR, '--rc': rugC } as CSSProperties}>
          {Array.from({ length: rows * cols }, (_, n) => {
            const x = (n % cols) + 1;
            const y = Math.floor(n / cols) + 1;
            const under = y <= rugR && x <= rugC;
            const c = mixed ? colour(at.get(`${x},${y}`)) : 'b';
            const gone = !at.has(`${x},${y}`);
            const counts = !gone && (mixed ? c === 'b' : !under);
            return <i key={n} className="tf-t" data-c={gone ? 'n' : c} data-hit={counts ? 1 : 0} style={{ '--i': counts ? k++ : 0 } as CSSProperties} />;
          })}
          {rugR > 0 && rugC > 0 && (
            <div className="tf-rug">
              <b>
                {rugR} x {rugC}
              </b>
            </div>
          )}
        </div>
        {scene.revealed && ans !== undefined && <b className="tf-ans">{ans}</b>}
        <div className="tf-mascot">
          <Glyph g="mat" i={1} />
        </div>
        <Motes n={3} colour="rgb(255 255 255 / 0.9)" />
      </Layer>
    </div>
  );
}
