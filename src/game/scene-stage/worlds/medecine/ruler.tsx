'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { MedDefs, Puppy } from '../../kit/medecine';
import '../../kit/medecine.css';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import './medecine-scenes.css';

type L = { fr?: string; en?: string };
type Pin = { value: number; icon?: string; label?: L };
type Hop = { from: number; to: number; label?: L };
type Data = { min: number; max: number; step: number; labels?: number[]; pins?: Pin[]; after?: { hops?: Hop[] } };

/**
 * medecine.ruler: a long clinic measuring tape for the question's number line. Ticks every `step` from min to max, the labelled numbers are printed,
 * pins (opens, closes) stand on their marks. The hops of the answer are NOT drawn before the reveal: right, they arc along the tape one by one and the
 * landing mark lights up; gentle miss, the same hops arc slowly with their size on them (the correct counting, nobody blamed).
 */
export default function Ruler({ scene, locale }: ArchetypeProps) {
  const d = (scene.visual?.data ?? {}) as Data;
  const { min, max, step } = d;
  const ticks = Math.round((max - min) / step);
  const pos = (v: number) => ((v - min) / (max - min)) * 100;
  const labels = d.labels ?? [];
  const ans = scene.values.ans;
  let hops: Hop[] = d.after?.hops ?? [];
  if (!hops.length && labels.length > 1) {
    const last = labels[labels.length - 1]!;
    hops = [{ from: last, to: Math.min(last + step, max) }]; // skip counting: the next step after the printed numbers
  }
  if (!hops.length && ans !== undefined) hops = [{ from: min, to: ans }];
  const land = hops[hops.length - 1];
  return (
    <div className="mdx-root mdx-ruler" style={{ '--ticks': ticks } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={scene.spec.requires ?? []} room={scene.spec.room ?? 'clinic'} seed={scene.spec.brief?.id} />
      </Layer>
      <Layer z={0}>
        {(scene.spec.requires ?? []).includes('glove') && (
          <div className="mdx-gloves" aria-hidden>
            <GlyphDefs names={['glove']} />
            <Glyph g="glove" i={0} />
            <Glyph g="glove" i={1} />
          </div>
        )}
        <MedDefs />
        <div className="mdx-pup mdx-unit nx-anim">
          <Puppy />
        </div>
        <div className="mdx-tape">
          <i className="mdx-tapebody" />
          {Array.from({ length: ticks + 1 }, (_, k) => (
            <i key={k} className="mdx-tick" style={{ left: `${(k / ticks) * 100}%` } as CSSProperties} />
          ))}
          {labels.map((v) => (
            <b key={v} className="mdx-num" style={{ left: `${pos(v)}%` } as CSSProperties}>
              {v}
            </b>
          ))}
          {(d.pins ?? []).map((p, i) => (
            <span key={i} className="mdx-pin mdx-unit" data-icon={p.icon ?? 'flag'} style={{ left: `${pos(p.value)}%`, '--i': i } as CSSProperties}>
              <b>{p.value}</b>
              {p.label?.[locale] && <em>{p.label[locale]}</em>}
            </span>
          ))}
          {scene.revealed &&
            hops.map((h, i) => (
              <span key={i} className="mdx-hop" style={{ left: `${pos(Math.min(h.from, h.to))}%`, width: `${Math.abs(pos(h.to) - pos(h.from))}%`, '--i': i } as CSSProperties}>
                <i />
                <b>{h.label?.[locale] ?? h.to}</b>
              </span>
            ))}
          {scene.revealed && land && <i className="mdx-land" style={{ left: `${pos(land.to)}%`, '--i': hops.length } as CSSProperties} />}
        </div>
        <Motes n={4} colour="rgb(255 255 255 / 0.9)" />
      </Layer>
    </div>
  );
}
