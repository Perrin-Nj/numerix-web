'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import './medecine-scenes.css';

type L = { fr?: string; en?: string };
type Bar = { label?: L; value: number };

/**
 * medecine.thermometer: one calm wall thermometer per reading of the question's bar chart (the clinic waiting room, a morning in four hours).
 * The tube level equals value / max of the question's own chart, each reading wears its time chip and its degrees, the liquid rises one thermometer at a time.
 * Right: the thermometers glow in turn and the answer chip pops. Gentle miss: the readings are read out one by one (each chip swells), nobody is blamed.
 */
export default function Thermometer({ scene, locale }: ArchetypeProps) {
  const d = (scene.visual?.data ?? {}) as { bars?: Bar[]; max?: number; title?: L };
  const bars = d.bars ?? [];
  const max = Math.max(d.max ?? 0, ...bars.map((b) => b.value), 1);
  const ans = scene.values.ans;
  return (
    <div className="mdx-root mdx-thermo" data-n={bars.length} style={{ '--n': bars.length } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={(scene.spec.requires ?? []).filter((r) => r !== 'clock')} room={scene.spec.room ?? 'waiting'} seed={scene.spec.brief?.id} />
      </Layer>
      <Layer z={0}>
        {d.title?.[locale] && <b className="mdx-title">{d.title[locale]}</b>}
        <div className="mdx-row">
          {bars.map((b, i) => (
            <div key={i} className="mdx-th mdx-unit" style={{ '--i': i, '--lvl': b.value / max } as CSSProperties}>
              <b className="mdx-val">{b.value}</b>
              <div className="mdx-tube">
                <i className="mdx-liquid nx-anim" />
                <i className="mdx-ticks" />
                <i className="mdx-glint" />
              </div>
              <i className="mdx-bulb" />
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
