'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { Cluster, EcFrame, parseCfg, Tag } from '../frame';
import { Ob } from '../glyphs';
import './compare-take.css';

/**
 * echecs.compare-take: points and pieces, with the story's own pieces on a velvet tray, each worth a coin stack (a coin is one point).
 *  sum:  pieces side by side; right: they hop into the basket and the running total grows; wrong: counted one by one (+9, +5 ...), no blame.
 *  more: stacks side by side (tallest = worth most, or "how many more": the extra coins ring); props are the pieces, `p<k>` their points.
 *  take: `t` coins on the tray, `x` leave with the piece that is lost; right: the x coins lift away and the rest is counted.
 * Prop ids are glyph names (`rook`, `rook-1` for a second rook); counts are 1 or a bound row count `c<k>`; the coin value is `p<k>`.
 */
export default function CompareTake({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const v = scene.values;
  const rv = scene.revealed;
  const tally = cfg.b === 'tally';
  const items = scene.spec.props.map((p, k) => ({ g: p.id.replace(/-\d+$/, ''), count: scene.props[p.id]?.count ?? 1, pts: tally ? 1 : (v[`p${k}`] ?? 0), k }));
  const names = [...new Set([...items.map((i) => i.g), 'token'])];
  const sum = items.reduce((a, i) => a + i.count * i.pts, 0);
  const runs = items.map((_, i) => items.slice(0, i + 1).reduce((a, it) => a + it.count * it.pts, 0));
  if (cfg.mode === 'take') {
    const t = v.t ?? 0;
    const x = v.x ?? 0;
    return (
      <EcFrame scene={scene} phase={phase} objects={[...names, 'token']} gaze="down">
        <div className="ct-root" data-mode="take">
          <div className="ct-tray">
            <div className="ct-coins"><Cluster g="token" n={t} cols={Math.ceil(t / 2)} tint={cfg.tone} empty={rv ? x : 0} className="ct-take" /></div>
            <Tag className="ct-t">{t}</Tag>
          </div>
          <div className="ct-lost mv-unit">{items[0] && <Ob g={items[0].g} i={cfg.tone} />}<Tag className="ct-x">− {x}</Tag></div>
          {rv && <Tag className="ct-sum">{t} − {x} = {t - x}</Tag>}
        </div>
      </EcFrame>
    );
  }
  const maxPts = Math.max(...items.map((i) => i.pts * i.count), 0);
  const stack = cfg.mode === 'more';
  const lo = Math.min(...items.map((i) => i.pts));
  return (
    <EcFrame scene={scene} phase={phase} objects={names} gaze="board">
      <div className="ct-root" data-mode={cfg.mode} style={{ '--n': items.length } as CSSProperties}>
        <div className="ct-row">
          {items.map((it, i) => {
            return (
              <div key={i} className="ct-piece mv-unit" data-top={rv && stack && it.pts * it.count === maxPts ? '' : undefined} style={{ '--i': i } as CSSProperties}>
                <div className="ct-fig">{it.count > 1 ? <Cluster g={it.g} n={it.count} cols={Math.min(it.count, 5)} tint={i + cfg.tone} /> : <Ob g={it.g} i={i + cfg.tone} />}</div>
                {stack ? (
                  <div className="ct-stack"><Cluster g="token" n={it.pts * it.count} cols={1} tint={i} empty={rv && items.length === 2 ? 0 : 0} className="ct-coinstack" />
                    {rv && items.length === 2 && it.pts > lo && <i className="ct-extra" style={{ '--e': it.pts - lo, '--of': it.pts } as CSSProperties}><b>+{it.pts - lo}</b></i>}
                  </div>
                ) : null}
                <Tag className="ct-pts">{tally ? it.count : it.count > 1 ? `${it.count} × ${it.pts}` : it.pts}</Tag>
                {!stack && <b className="ct-run" style={{ '--i': i } as CSSProperties}>{runs[i]}</b>}
              </div>
            );
          })}
        </div>
        {rv && <Tag className="ct-sum">{stack ? (items.length === 2 ? `${Math.max(...items.map((i) => i.pts))} − ${lo} = ${Math.max(...items.map((i) => i.pts)) - lo}` : maxPts) : sum}</Tag>}
        {v.claim != null && <div className="ec-bubble ct-claim">{v.claim} ?</div>}
      </div>
    </EcFrame>
  );
}
