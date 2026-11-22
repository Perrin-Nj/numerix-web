'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../../Layer';
import { ClockFace, Hand } from '../../kit/espace';
import { Glyph, GlyphDefs } from '../../kit/glyphs';
import { Motes } from '../../kit/Sprite';
import { Backdrop } from '../../kit/worlds';
import type { ArchetypeProps } from '../../registry';
import '../../archetypes/control-clock.css';
import './waiting-room.css';
import { Vet } from './vet';

/** The setting string carries the ambient choices (never a counted object): `clinic-waiting-queue-<pets>-<vet look>-<kind.kind...>`; the room says `room`. */
export function parseQueue(setting: string) {
  const m = /queue-(\d)-(\d)-([a-z.]+)/.exec(setting);
  const e = /-e(\d+):(\d+)/.exec(setting);
  return { pets: m ? Number(m[1]) : 3, look: m ? Number(m[2]) : 0, kinds: (m?.[3] ?? 'dog.cat').split('.'), end: e ? { h: Number(e[1]), m: Number(e[2]) } : null, dress: Number(/-d(\d)$/.exec(setting)?.[1] ?? 0) };
}

/**
 * medecine.waiting-room: the clinic waiting room for every clock question. The wall clock is the hero (about half the stage height, hands wound to the
 * question's hour and minute, nothing time-like typed); animals wait on a bench in a line and each one idles in its own rhythm; a vet by the consulting-room
 * door looks at the clock. Right: the hour hand glows, a chime ring leaves the clock, the pets hop in turn, the vet waves. Gentle miss: the long hand pulses,
 * the hour is ringed, the vet tilts her head kindly and the pets lean towards the clock.
 */
export default function WaitingRoom({ scene }: ArchetypeProps) {
  const hour = scene.values.hour;
  const minute = scene.values.minute ?? 0;
  if (hour === undefined) throw new Error('medecine.waiting-room needs an hour');
  const { pets, look, kinds, end, dress } = parseQueue(scene.spec.setting);
  // a "what time does it end" question: the hands wind on to the answer at the reveal and the chip shows that time
  const sweep = !!end && scene.revealed;
  const [sh, sm] = sweep && end ? [end.h, end.m] : [hour, minute];
  const hourA = ((sh % 12) + sm / 60) * 30;
  const minA = sm * 6;
  const t = ((sh % 12) * 30 * Math.PI) / 180;
  const numStyle = { left: `${50 + Math.sin(t) * 31}%`, top: `${50 - Math.cos(t) * 31}%` } as CSSProperties;
  const line = Array.from({ length: pets }, (_, k) => kinds[k % kinds.length]!);
  return (
    <div className="wr-root" data-dress={dress}>
      <Layer z={-150} par={-0.8} drift="a">
        <Backdrop world="medecine" requires={(scene.spec.requires ?? []).filter((r) => r !== 'clock')} room="waiting" />
        <i className="wr-door" />
        <i className="wr-sign" />
        <i className="wr-dress" />
      </Layer>
      <Layer z={0}>
        <GlyphDefs names={[...new Set(line)]} />
        <div className="wr-clock-wrap">
          <i className="nx-shadow wr-clock-shadow" />
          <div className={`ck-clock wr-clock${sweep ? ' wr-sweep' : ''}`}>
            <ClockFace />
            <div className="nx-gloss ck-gloss" />
            <i className="mv-ring ck-ring" style={{ '--i': 0 } as CSSProperties} />
            <i className="mv-ring ck-ring" style={{ '--i': 1 } as CSSProperties} />
            <i className="ck-num" style={numStyle} />
            <Hand kind="hour" angle={hourA} />
            <Hand kind="min" angle={minA} />
            <i className="ck-cap" />
          </div>
          {scene.revealed && (
            <b className="wr-digital">
              {sh}:{String(sm).padStart(2, '0')}
            </b>
          )}
        </div>
        <div className="wr-vet">
          <Vet look={look} lx={-1.6} ly={-1.2} />
        </div>
        <div className="wr-bench">
          <i className="wr-seat" />
          {line.map((k, i) => (
            <div key={i} className="wr-pet nx-anim" style={{ '--i': i, '--n': pets } as CSSProperties}>
              <div className="wr-pet-in nx-anim">
                <Glyph g={k} i={i + look} />
              </div>
            </div>
          ))}
        </div>
        <Motes n={4} colour="rgb(255 245 210 / 0.9)" />
      </Layer>
    </div>
  );
}
