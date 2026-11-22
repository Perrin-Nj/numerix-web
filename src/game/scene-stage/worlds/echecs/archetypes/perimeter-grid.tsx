'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { EcFrame, parseCfg, Tag } from '../frame';
import { Ob } from '../glyphs';
import './perimeter-grid.css';

/**
 * echecs.perimeter-grid: the perimeter (or the area) is DRAWN. A rectangle board (or a room, or a mat) with its side lengths on plates, and the
 * story's own material (ribbon, rope, golden baguette, thread) that goes around it. Question: the board and its spool, one side labelled; the
 * hook traces the edge. Right: the material is laid side by side, corner by corner, the side plates count, the coach cheers, the total plate lands.
 * Wrong: kind and instructive, the same sides are counted one by one (6, 4, 6, 4) so the child sees the missing two. Area mode: unit squares
 * light up row by row and each row tag counts. Numbers: `w`, `h` (sides), `k` (boards), `door` (a gap in the wall), `claim` (a friend's answer),
 * `len` (the roll's length), and for two shapes `w2`, `h2`. Setting `mode.material.unit.tN` with mode perim, area, frame, perim2 or area2.
 */
export default function PerimeterGrid({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const v = scene.values;
  const roll = v.w == null;
  const w = v.w ?? 4;
  const h = v.h ?? w;
  const k = v.k ?? 1;
  const door = v.door ?? 0;
  const two = cfg.mode.endsWith('2');
  const area = cfg.mode.startsWith('area');
  const frame = cfg.mode === 'frame';
  const mat = cfg.a || 'ribbon';
  const unit = cfg.b === 'u' ? '' : cfg.b;
  const w2 = v.w2 ?? w;
  const h2 = v.h2 ?? w2;
  const shapes = two ? [{ w, h }, { w: w2, h: h2 }] : Array.from({ length: k }, () => ({ w, h }));
  const per = (s: { w: number; h: number }) => 2 * (s.w + s.h);
  // derived at the reveal only: never typed, always from the bound sides
  const shown = shapes.map((s) => (frame ? 2 * s.w + 2 * s.h - 4 : area ? s.w * s.h : per(s) - door));
  const lab = (n: number) => `${n}${unit ? ` ${unit}` : ''}`;
  return (
    <EcFrame scene={scene} phase={phase} objects={mat === 'path' ? [] : [mat]} gaze="board">
      <div className="pg-root" data-mat={mat} data-area={area || undefined} data-two={two || undefined} data-door={door || undefined}>
        {shapes.map((s, i) => {
          const ar = Math.min(2.2, Math.max(0.55, s.w / s.h));
          const st = { '--w': s.w, '--h': s.h, '--ar': ar, '--i': i, '--n': shapes.length } as CSSProperties;
          return (
            <div key={i} className="pg-wrap" style={st}>
              <div className="pg-board" data-frame={frame || undefined}>
                <i className="pg-grid" />
                {area && !frame && Array.from({ length: s.h }, (_, r) => <i key={r} className="pg-row" style={{ '--r': r, '--rows': s.h } as CSSProperties}><b className="pg-rc">{s.w * (r + 1)}</b></i>)}
                {frame && <i className="pg-hole" />}
                {frame && scene.revealed && (
                  <>
                    {([['t', s.w], ['r', s.h - 2], ['b', s.w], ['l', s.h - 2]] as const).map(([side, n], j) => <i key={side} className={`pg-bd pg-bd-${side}`} style={{ '--j': j } as CSSProperties}><b>{n}</b></i>)}
                  </>
                )}
                {!area && !frame && (
                  <>
                    <i className="pg-bar pg-t" /><i className="pg-bar pg-r" /><i className="pg-bar pg-b" /><i className="pg-bar pg-l" />
                    {door > 0 && <i className="pg-door" />}
                    <i className="pg-edge" />
                  </>
                )}
                {!roll && <Tag className="pg-top">{lab(s.w)}</Tag>}
                {!roll && <Tag className="pg-left">{lab(s.h)}</Tag>}
                {!area && !frame && !roll && <Tag className="pg-bot pg-more">{lab(s.w)}</Tag>}
                {!area && !frame && !roll && <Tag className="pg-rt pg-more">{lab(s.h)}</Tag>}
                {door > 0 && <Tag className="pg-dr">{lab(door)}</Tag>}
                {scene.revealed && !roll && <Tag className="pg-sum">{area && !frame ? `${s.w} × ${s.h} = ${shown[i]}` : lab(shown[i]!)}</Tag>}
              </div>
            </div>
          );
        })}
        {v.len != null && <Tag className="pg-len">{lab(v.len)}</Tag>}
        {!area && !two && mat !== 'path' && <div className="pg-spool"><Ob g={mat} i={cfg.tone} /></div>}
        {v.claim != null && <div className="ec-bubble pg-claim">{lab(v.claim)} ?</div>}
        <i className="pg-finger" />
      </div>
    </EcFrame>
  );
}
