'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Glyph, GlyphDefs, GLYPHS } from '../../kit/glyphs';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import './card-row.css';

type Cell = { x: number; label?: { fr?: string; en?: string } };

/**
 * medecine.card-row: the question's own cards (times, masses, sums, weekly weights), each with its text written big on it.
 * order: at the reveal every card slides to its place and wears its rank (1 is first). match: the partner text appears under each card.
 * Other questions (numeric, true or false) keep the cards as they are, and a numeric answer lands on the plate.
 */
export default function CardRow({ scene, locale }: ArchetypeProps) {
  const cells = ((scene.visual?.data ?? {}) as { cells?: Cell[] }).cells ?? [];
  const kind = scene.spec.setting.split('-').pop();
  const txt = scene.revealed ? scene.answerText : undefined;
  const ranks = kind === 'order' && txt ? txt.split(',').map(Number) : null;
  const partners = kind === 'match' && txt ? txt.split('|') : null;
  const ans = scene.values.ans;
  const noun = (scene.spec.requires ?? []).find((r) => (GLYPHS as readonly string[]).includes(r)); // the thing the story names, drawn on every card
  return (
    <div className="cr-root" data-world="medecine" data-kind={kind} style={{ '--n': cells.length } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={scene.spec.requires ?? []} room={scene.spec.room} seed={scene.spec.brief?.id} lean />
      </Layer>
      <Layer z={0}>
        {noun && <GlyphDefs names={[noun]} />}
        <div className="cr-row">
          {cells.map((c, i) => {
            const rank = ranks?.[i];
            return (
              <div key={i} className="cr-card mv-unit" data-moved={rank ? 1 : undefined} style={{ '--i': i, '--d': rank ? rank - 1 - i : 0 } as CSSProperties}>
                {noun && <div className="cr-ico"><Glyph g={noun} i={i} /></div>}
                <b className="cr-text">{c.label?.[locale]}</b>
                {rank && <i className="cr-rank">{rank}</i>}
                {partners?.[i] && <em className="cr-pair">{partners[i]}</em>}
              </div>
            );
          })}
        </div>
        {scene.revealed && ans !== undefined && <b className="cr-ans">{ans}</b>}
        <Motes n={3} colour="rgb(255 255 255 / 0.9)" />
      </Layer>
    </div>
  );
}
