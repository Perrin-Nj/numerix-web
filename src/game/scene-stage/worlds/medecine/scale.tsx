'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import './medecine-scenes.css';

type L = { fr?: string; en?: string };
type Bar = { label?: L; value: number; icon?: string };
const PETS = ['dog', 'cat', 'rabbit', 'mouse', 'hamster', 'guinea', 'ferret'];
const WORD: [RegExp, string][] = [[/chiot|puppy|chien|\bdogs?\b/i, 'dog'], [/chaton|kitten|\bchat\b|\bcats?\b/i, 'cat'], [/lapin|rabbit/i, 'rabbit'], [/souris|mouse|mice/i, 'mouse'], [/hamster/i, 'hamster'], [/cochon|guinea/i, 'guinea'], [/furet|ferret/i, 'ferret']];

/** The pet a bar weighs: its own icon, else the animal its label names, else (a weekly chart of one pet) the pet the story names. An animal the kit cannot draw sits in a plain basket, never a stand-in animal. */
export function petOf(b: Bar, named: string): string | null {
  const icon = (b.icon ?? '').replace(/^img:/, '');
  if (PETS.includes(icon)) return icon;
  const lab = `${b.label?.fr ?? ''} ${b.label?.en ?? ''}`;
  const hit = WORD.find(([re]) => re.test(lab));
  if (hit) return hit[1];
  return PETS.includes(named) ? named : null;
}

/**
 * medecine.scale: a pet on a friendly platform scale for every bar of the question's mass chart. The dial needle points at value / max of the chart
 * (3 kg of 4 is three quarters round), the number is on the chip, the pet is a character (the puppy for a puppy), a basket for animals the kit cannot draw.
 * Right: the needles settle with a little overshoot and the pets hop in turn. Gentle miss: every reading swells once, left to right.
 */
export default function Scale({ scene, locale }: ArchetypeProps) {
  const d = (scene.visual?.data ?? {}) as { bars?: Bar[]; max?: number; title?: L };
  const bars = d.bars ?? [];
  const max = Math.max(d.max ?? 0, ...bars.map((b) => b.value), 1);
  const named = (scene.spec.requires ?? []).find((r) => PETS.includes(r)) ?? '';
  const pets = bars.map((b) => petOf(b, named));
  const ans = scene.values.ans;
  const win = Number(/-w(\d+)$/.exec(scene.spec.setting)?.[1] ?? -1); // the bar the answer names, from the router
  return (
    <div className="mdx-root mdx-scale" data-n={bars.length} style={{ '--n': bars.length } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={scene.spec.requires ?? []} room={scene.spec.room ?? 'pets'} seed={scene.spec.brief?.id} />
      </Layer>
      <Layer z={0}>
        <GlyphDefs names={pets.filter((p): p is string => !!p)} />
        {d.title?.[locale] && <b className="mdx-title">{d.title[locale]}</b>}
        <div className="mdx-row">
          {bars.map((b, i) => (
            <div key={i} className="mdx-sc mdx-unit" data-win={scene.revealed && i === win ? 1 : undefined} style={{ '--i': i, '--ang': `${-120 + 240 * Math.min(b.value / max, 1)}deg` } as CSSProperties}>
              <b className="mdx-val">{b.value}</b>
              <div className="mdx-pet nx-anim">{pets[i] ? <Glyph g={pets[i]!} i={i} /> : <i className="mdx-basket" />}</div>
              <div className="mdx-plat">
                <i className="mdx-dial">
                  <i className="mdx-needle nx-anim" />
                </i>
              </div>
              <span className="mdx-lab">{b.label?.[locale]}</span>
            </div>
          ))}
        </div>
        {scene.revealed && ans !== undefined && <b className="mdx-ans">{ans}</b>}
        <Motes n={4} colour="rgb(255 255 255 / 0.9)" />
      </Layer>
    </div>
  );
}
