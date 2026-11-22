'use client';
import type { CSSProperties } from 'react';
import type { ArchetypeProps } from '../../../registry';
import { Cluster, EcFrame, parseCfg, Tag } from '../frame';
import './hall-groups.css';

/**
 * echecs.hall-groups: "n containers of m objects" and its inverse, with the story's own objects and containers (rows of chairs, round tables of
 * players, vans of players, boxes of pawns, teams, sets of rooks, trays of trophies, a friend each).
 *  array:  n containers, each with exactly m objects (`n`, `m`); optional `empty` (chairs left empty), `res` (reserved rows), `x` (loose extras), `tok` (tokens per player).
 *  divide: `total` objects, `g` per container: question shows the whole crowd and one model container; the reveal sorts them into full containers plus the left-over ones.
 *  share:  `n` friends and `total` objects dealt equally.
 * `claim` is a friend's answer, shown as a speech bubble. Setting `mode.object.container.tN`. Every count is bound; derived values (n x m, q, r) appear only at the reveal.
 */
export default function HallGroups({ scene, phase }: ArchetypeProps) {
  const cfg = parseCfg(scene.spec.setting);
  const v = scene.values;
  const obj = cfg.a || 'pawn';
  const cont = cfg.b === 'bag' ? 'box' : cfg.b || 'row';
  const rv = scene.revealed;
  const objects = [...(obj === 'pieces' ? ['rook', 'knight', 'bishop', 'queen', 'king'] : [obj]), ...(v.tok != null ? ['token'] : []), ...(cont === 'person' ? ['person'] : []), 'chair'].filter((x, i, a) => a.indexOf(x) === i);
  const over = obj === 'chair' && v.empty != null ? 'person' : undefined;
  if (cfg.mode === 'rooms') {
    // order or match of rooms: each card is a room of rows x chairs read from the question's own items; the reveal ranks them (or pairs them with their total)
    const rooms = ((scene.visual?.data ?? {}) as { rooms?: { rows: number; per: number; text: string }[] }).rooms ?? [];
    const txt = rv ? scene.answerText : undefined;
    const ranks = cfg.a === 'order' && txt ? txt.split(',').map(Number) : null;
    const partners = cfg.a === 'match' && txt ? txt.split('|') : null;
    return (
      <EcFrame scene={scene} phase={phase} objects={['chair']} gaze="board">
        <div className="hg-root hg-rooms" style={{ '--n': rooms.length, '--pr': rooms.length > 3 ? 2 : rooms.length, '--ln': Math.ceil(rooms.length / (rooms.length > 3 ? 2 : rooms.length)) } as CSSProperties}>
          {rooms.map((r, k) => (
            <div key={k} className="hg-room mv-unit" style={{ '--i': k } as CSSProperties}>
              <Cluster g="chair" n={r.rows * r.per} cols={r.per} tint={k + cfg.tone} className="hg-chairs" />
              <b className="hg-tag hg-letter" style={{ '--i': k } as CSSProperties}>{cfg.a === 'order' ? `${String.fromCharCode(65 + k)} : ${r.text}` : r.text}</b>
              {rv && <Tag className="hg-rtotal">{r.rows * r.per}</Tag>}
              {ranks?.[k] ? <i className="hg-rank">{ranks[k]}</i> : null}
              {partners?.[k] ? <em className="hg-pair">{partners[k]}</em> : null}
            </div>
          ))}
        </div>
      </EcFrame>
    );
  }
  let n = v.n ?? 0;
  let m = v.m ?? 0;
  let rem = 0;
  const total = v.total ?? 0;
  if (cfg.mode === 'divide' && rv) {
    n = Math.floor(total / (v.g ?? 1));
    rem = total % (v.g ?? 1);
    m = v.g ?? 1;
  }
  if (cfg.mode === 'share') {
    n = v.n ?? 1;
    m = rv ? total / n : 0;
  }
  const groups = cfg.mode === 'divide' ? n + (rem ? 1 : 0) : n;
  const rowish = cont === 'row';
  const per = rowish ? 1 : groups <= 4 ? Math.max(groups, 1) : Math.ceil(groups / 2);
  const lines = Math.ceil(Math.max(groups, 1) / per);
  const m0 = cfg.mode === 'divide' ? (v.g ?? 1) : m;
  const cols = rowish ? Math.max(m0, 1) : Math.min(m0 || 4, Math.max(2, Math.ceil(Math.sqrt(m0 * 1.5))));
  const st = { '--per': per, '--lines': lines, '--n': groups } as CSSProperties;
  const pileCols = Math.max(4, Math.ceil(Math.sqrt(total * 2.2)));
  const isPile = cfg.mode === 'divide' || cfg.mode === 'share';
  const sizeOf = (k: number) => (cfg.mode === 'divide' && rem && k === groups - 1 ? rem : m0 || m);
  const answerTotal = cfg.mode === 'array' ? n * m * (v.tok ?? 1) + (v.x ?? 0) - (v.res ? v.res * m : 0) - (v.empty ?? 0) : total;
  return (
    <EcFrame scene={scene} phase={phase} objects={objects} gaze={isPile && !rv ? 'down' : 'board'}>
      <div className="hg-root" data-c={cont} data-mode={cfg.mode} data-obj={obj} style={st}>
        {isPile && (
          <div className="hg-pile mv-unit" data-gone={rv || undefined}>
            {!rv && <Cluster g={obj} n={total} cols={pileCols} tint={cfg.tone} />}
            <Tag className="hg-total0">{total}</Tag>
            {cfg.mode === 'divide' && !rv && (
              <div className="hg-model" data-c={cont}>
                <div className="hg-plate" />
                <Cluster g={obj} n={v.g ?? 1} cols={cols} tint={cfg.tone + 1} className="hg-ghost" />
                <Tag className="hg-g0">{v.g}</Tag>
              </div>
            )}
          </div>
        )}
        {(!isPile || rv || cfg.mode === 'share') && groups > 0 && (
          <div className="hg-groups">
            {Array.from({ length: groups }, (_, k) => {
              const size = sizeOf(k);
              const left = cfg.mode === 'divide' && rem > 0 && k === groups - 1;
              return (
                <div key={k} className="hg-g mv-unit" data-left={left || undefined} data-res={v.res != null && k < v.res ? '' : undefined} style={{ '--i': k } as CSSProperties}>
                  <div className="hg-plate" />
                  {cont === 'person' && <i className="hg-who" />}
                  {size > 0 && <Cluster g={obj} n={size} cols={cols} tint={k + cfg.tone} empty={k === groups - 1 ? (v.empty ?? 0) : 0} over={over} rowsTint={rowish} className="hg-objs" />}
                  {v.tok != null && cont === 'team' && <Tag className="hg-tok">{v.tok} ×</Tag>}
                  <b className="hg-tag" style={{ '--i': k } as CSSProperties}>{cfg.mode === 'array' ? size * (k + 1) : left ? rem : size}</b>
                </div>
              );
            })}
          </div>
        )}
        {rv && <Tag className="hg-sum">{cfg.mode === 'divide' ? `${n}${rem ? ` + ${rem}` : ''}` : answerTotal}</Tag>}
        {v.x != null && <div className="hg-extra"><Cluster g={obj} n={v.x} cols={v.x} tint={cfg.tone + 3} /></div>}
        {v.claim != null && <div className="ec-bubble hg-claim">{v.claim} ?</div>}
      </div>
    </EcFrame>
  );
}
