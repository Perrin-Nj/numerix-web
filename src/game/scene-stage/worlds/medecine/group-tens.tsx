'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import '../../archetypes/group.css';
import './group-tens.css';

/**
 * medecine.group-tens: "n bags of m" when n x m is too many to draw one by one (9 bags of 48 is 432). Every container holds its m as tens rods
 * (a rod is a strip of ten, labelled 10) plus the remaining ones drawn singly, so 48 reads as 4 rods and 8 pieces. n and m are bound from the text.
 * Right: containers cheer in turn and the total n x m pops (derived, never typed). Gentle miss: the container tags count up m, 2m, 3m one at a time.
 */
export default function GroupTens({ scene }: ArchetypeProps) {
  const n = scene.values.n;
  const m = scene.values.m;
  if (!n || !m) throw new Error('group-tens needs n and m');
  const noun = scene.spec.props[1]?.id ?? 'bandage';
  const kind = scene.spec.setting.split('-').pop() ?? 'box';
  const tens = Math.floor(m / 10);
  const ones = m % 10;
  const perRow = n <= 4 ? n : Math.ceil(n / 2);
  return (
    <div className="gp-root gt-root" data-world="medecine" data-c={kind} style={{ '--n': n, '--per': perRow, '--lines': Math.ceil(n / perRow) } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={scene.spec.requires ?? []} room={scene.spec.room} seed={scene.spec.brief?.id} lean />
      </Layer>
      <Layer z={0}>
        <GlyphDefs names={[noun]} />
        <div className="gt-key" aria-hidden>
          <Glyph g={noun} i={1} />
          <b>= 1</b>
          <i className="gt-keyrod" />
          <b>= 10</b>
        </div>
        <div className="gp-grid">
          {Array.from({ length: n }, (_, k) => (
            <div key={k} className="gp-box mv-unit" style={{ '--i': k } as CSSProperties}>
              <div className="gt-in">
                {Array.from({ length: tens }, (_, j) => (
                  <i key={`r${j}`} className="gt-rod" style={{ '--j': j } as CSSProperties} />
                ))}
                {Array.from({ length: ones }, (_, j) => (
                  <i key={`o${j}`} className="gt-one" style={{ '--j': j + tens } as CSSProperties} />
                ))}
              </div>
              <b className="gp-tag" style={{ '--i': k } as CSSProperties}>
                {m * (k + 1)}
              </b>
            </div>
          ))}
        </div>
        {scene.revealed && <b className="gp-total">{scene.values.ans ?? n * m}</b>}
        <Motes n={4} colour="rgb(255 245 210 / 0.9)" />
      </Layer>
    </div>
  );
}
