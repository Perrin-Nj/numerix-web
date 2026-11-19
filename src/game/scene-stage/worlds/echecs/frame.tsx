'use client';
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Layer } from '../../Layer';
import { Motes } from '../../kit/Sprite';
import type { ArchetypeProps } from '../../registry';
import type { ResolvedScene } from '../../spec';
import { Coach, COACHES } from './coach';
import { EcDefs, isOwn as isOwnName } from './glyphs';
import './echecs.css';

/** `mode.a.b.tN`: what an echecs archetype reads from `spec.setting` (mode, two words, the tone that picks palette and coach). */
export type Cfg = { mode: string; a: string; b: string; tone: number };
export function parseCfg(setting: string): Cfg {
  const [mode = '', a = '', b = '', t = 't0'] = setting.split('.');
  return { mode, a, b, tone: Number(t.slice(1)) || 0 };
}
export type Room = 'club' | 'hall' | 'trophy';
export const roomOf = (s: ResolvedScene): Room => (['club', 'hall', 'trophy'].includes(s.spec.room ?? '') ? (s.spec.room as Room) : 'club');

/** The far room: three rooms (the chess club, the tournament hall, the trophy shelf room), four palettes each. Static shapes only; art is CSS and inline SVG backgrounds (no nodes). */
export function EcRoom({ room, tone }: { room: Room; tone: number }) {
  return (
    <div className="er" data-room={room} data-tone={tone % 4}>
      <i className="er-a" />
      <i className="er-b" />
      <i className="er-c" />
      <i className="er-floor" />
    </div>
  );
}

/**
 * Shared frame of every echecs archetype: four depth lanes (far room, mid lamp and banners, the subject, the coach in front), the coach with
 * the stage-phase moods, a few motes. `objects` are the glyph names the subject lane uses (their defs are rendered once).
 */
export function EcFrame({ scene, phase, objects, children, gaze = 'board', coach = true }: { scene: ResolvedScene; phase: ArchetypeProps['phase']; objects: readonly string[]; children: ReactNode; gaze?: 'board' | 'down' | 'away'; coach?: boolean }) {
  const cfg = parseCfg(scene.spec.setting);
  const room = roomOf(scene);
  const look = COACHES[cfg.tone % COACHES.length]!;
  return (
    <div className="ec-root" data-room={room} data-side={cfg.tone % 2 ? 'left' : 'right'} data-tone={cfg.tone % 4} data-mode={cfg.mode} data-phase={phase} style={{ '--tone': cfg.tone % 4 } as CSSProperties}>
      <Layer z={-150} par={-0.8} drift="a">
        <EcRoom room={room} tone={cfg.tone} />
      </Layer>
      <Layer z={-60} par={-0.4} drift="b" lite={false}>
        <i className="ec-lamp" data-room={room} />
      </Layer>
      <Layer z={0}>
        <EcDefs names={objects} />
        <div className="ec-play">{children}</div>
      </Layer>
      {coach && (
        <Layer z={30}>
          <Coach look={look} side={cfg.tone % 2 ? 'left' : 'right'} gaze={gaze} />
        </Layer>
      )}
      <Motes n={5} colour="rgb(255 240 200 / 0.85)" />
    </div>
  );
}

/** A tag plate: dark ground so a number reads on every wall (contrast on pale rooms). */
export function Tag({ children, i = 0, className = '' }: { children: ReactNode; i?: number; className?: string }) {
  return <b className={`ec-tag ${className}`} style={{ '--i': i } as CSSProperties}>{children}</b>;
}

/** A row or block of counted objects in ONE svg (one `<use>` per object, so 72 chairs cost 73 nodes). */
export function Cluster({ g, n, cols, tint = 0, empty = 0, over, rowsTint, className = '' }: { g: string; n: number; cols?: number; tint?: number; empty?: number; over?: string; rowsTint?: boolean; className?: string }) {
  const c = cols ?? n;
  const rows = Math.ceil(n / c);
  const PIECES = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  const ref = (name: string) => `#${isOwnName(name) ? 'ec' : 'gl'}-${name}`;
  return (
    <svg className={`ec-cl ${className}`} viewBox={`0 0 ${c * 40} ${rows * 46 + 4}`} aria-hidden preserveAspectRatio="xMidYMax meet">
      {Array.from({ length: n }, (_, k) => {
        const t = rowsTint ? (Math.floor(k / c) + tint) % 6 : (k + tint) % 6;
        const x = (k % c) * 40;
        const y = Math.floor(k / c) * 46 - 2;
        const gone = k >= n - empty;
        return (
          <Fragment key={k}>
            <use href={ref(g === 'pieces' ? PIECES[(k % c) % 8]! : g)} x={x} y={y} width="40" height="50" style={TINT[t]} className={gone ? 'ec-dim' : undefined} />
            {over && !gone && <use href={ref(over)} x={x + 6} y={y - 3} width="28" height="35" style={TINT[(t + 2) % 6]} />}
          </Fragment>
        );
      })}
    </svg>
  );
}
const TINT: CSSProperties[] = [
  { '--pb': '#3a3a6e', '--pr': '#9a9be0', '--pa': '#ffb347' },
  { '--pb': '#7a3a52', '--pr': '#f0a0bb', '--pa': '#ffd36b' },
  { '--pb': '#2f5a63', '--pr': '#82d6d9', '--pa': '#ff8fa3' },
  { '--pb': '#4b4f2e', '--pr': '#cbd58a', '--pa': '#7aa9ff' },
  { '--pb': '#5b3f86', '--pr': '#d3a2e8', '--pa': '#59d0c4' },
  { '--pb': '#8a4b27', '--pr': '#f2c58c', '--pa': '#8fe0b8' },
] as unknown as CSSProperties[];
