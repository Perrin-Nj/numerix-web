'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../Layer';
import type { ArchetypeProps } from '../registry';
import './dose-tray.css';

// Art space 400x240. The tray is a ten-frame: rows of 10 places, a small gap after every 5, filled in reading order.
const TRAY = { x: 124, y: 148, w: 252 };
const SLOT_X0 = 144;
const COL_W = 21.5;
const ROW_H = 25;
const SLOT_Y0 = 170;
const TIP = { x: 252, y: 126 }; // where the dropper releases

/** One closed ellipse as path data, so all the places are two nodes instead of forty. */
const ring = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

function slotPos(k: number) {
  const col = k % 10;
  const row = Math.floor(k / 10);
  return { x: SLOT_X0 + col * COL_W + (col >= 5 ? 9 : 0), y: SLOT_Y0 + row * ROW_H };
}

const DROP = 'M0 -10 C4.5 -3.5 8 0.5 8 4.6 A8 8 0 0 1 -8 4.6 C-8 0.5 -4.5 -3.5 0 -10 Z';

/** A drop is two nodes: a positioned group and a <use> of the shared drop art that carries the animation. */
function Drop({ k, kind, cls, delay }: { k: number; kind: 'blue' | 'gold'; cls: string; delay: number }) {
  const p = slotPos(k);
  const style = { '--fx': `${TIP.x - p.x}px`, '--fy': `${TIP.y - p.y}px`, '--n': delay } as CSSProperties;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(.92)`}>
      <use href={`#drop-${kind}`} className={cls} style={style} />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      {(['blue', 'gold'] as const).map((kind) => (
        <g key={kind} id={`drop-${kind}`}>
          <path d={DROP} fill={`url(#dp-${kind})`} />
          <path d="M-4.2 3 Q-5.5 -.5 -2.2 -4.4" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="2.6" cy="7" rx="2.6" ry="1" fill="#fff" opacity=".35" />
        </g>
      ))}
      <radialGradient id="dp-blue" cx=".35" cy=".3" r=".9">
        <stop offset="0" stopColor="#b9f1f7" />
        <stop offset=".5" stopColor="#35b4d6" />
        <stop offset="1" stopColor="#12708f" />
      </radialGradient>
      <radialGradient id="dp-gold" cx=".35" cy=".3" r=".9">
        <stop offset="0" stopColor="#fff1b8" />
        <stop offset=".5" stopColor="#ffbe45" />
        <stop offset="1" stopColor="#d77f18" />
      </radialGradient>
      <linearGradient id="tr-top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#d7ecec" />
      </linearGradient>
      <linearGradient id="tr-lip" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a9cfd2" />
        <stop offset="1" stopColor="#6c9fa6" />
      </linearGradient>
      <radialGradient id="tr-slot" cx=".5" cy=".35" r=".7">
        <stop offset="0" stopColor="#c3dcdf" />
        <stop offset="1" stopColor="#eaf6f6" />
      </radialGradient>
      <linearGradient id="pp-fur" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f7d49a" />
        <stop offset="1" stopColor="#d79c55" />
      </linearGradient>
      <linearGradient id="pp-ear" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c58a47" />
        <stop offset="1" stopColor="#8f5a27" />
      </linearGradient>
      <radialGradient id="pp-snout" cx=".4" cy=".35" r=".8">
        <stop offset="0" stopColor="#fff0cf" />
        <stop offset="1" stopColor="#f0c98c" />
      </radialGradient>
      <linearGradient id="gl-tube" x1="0" x2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".75" />
        <stop offset=".5" stopColor="#dff4f8" stopOpacity=".35" />
        <stop offset="1" stopColor="#ffffff" stopOpacity=".6" />
      </linearGradient>
      <linearGradient id="gl-bulb" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffb09a" />
        <stop offset="1" stopColor="#e2604f" />
      </linearGradient>
    </defs>
  );
}

function Backdrop() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="cl-wall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="240">
          <stop offset="0" stopColor="#2b8c92" />
          <stop offset="1" stopColor="#8fd0c8" />
        </linearGradient>
        <linearGradient id="cl-win" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7f3ff" />
          <stop offset="1" stopColor="#fff6dc" />
        </linearGradient>
        <radialGradient id="cl-sun" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff6c8" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-500" y="-200" width="1400" height="700" fill="url(#cl-wall)" />
      <rect x="258" y="18" width="110" height="94" rx="5" fill="url(#cl-win)" />
      <circle cx="330" cy="40" r="46" fill="url(#cl-sun)" />
      <path d="M258 112 Q290 78 316 96 T368 84 V112 Z" fill="#6bb88a" opacity=".55" />
      <path d="M313 18 V112 M258 65 H368" stroke="#f4fbfb" strokeWidth="4" />
      <rect x="255" y="15" width="116" height="100" rx="7" fill="none" stroke="#e8f6f6" strokeWidth="6" />
      <g>
        <rect x="14" y="98" width="110" height="5" rx="2" fill="#e8f6f6" />
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k}>
            <rect x={20 + k * 21} y={74 - (k % 2) * 6} width="15" height={24 + (k % 2) * 6} rx="3.5" fill={['#f4b24a', '#ffffff', '#7fd0c7', '#f2877a', '#c3b2f0'][k]} opacity=".9" />
            <rect x={23 + k * 21} y={82 - (k % 2) * 6} width="9" height="8" rx="1.5" fill="#fff" opacity=".7" />
          </g>
        ))}
      </g>
      <g transform="translate(176 54)" opacity=".85">
        <rect x="-5" y="-17" width="10" height="34" rx="2.5" fill="#fff" />
        <rect x="-17" y="-5" width="34" height="10" rx="2.5" fill="#fff" />
      </g>
    </svg>
  );
}

function Counter() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="ct" gradientUnits="userSpaceOnUse" x1="0" y1="138" x2="0" y2="240">
          <stop offset="0" stopColor="#efe0c4" />
          <stop offset="1" stopColor="#c49c68" />
        </linearGradient>
      </defs>
      <rect x="-500" y="138" width="1400" height="400" fill="url(#ct)" />
      <rect x="-500" y="138" width="1400" height="5" fill="#fff" opacity=".45" />
      <g stroke="#9a7442" strokeOpacity=".3" fill="none" strokeWidth=".8">
        <path d="M-500 170 Q140 164 240 172 T900 168" />
        <path d="M-500 206 Q120 214 250 204 T900 210" />
      </g>
    </svg>
  );
}

function Pup() {
  return (
    <g transform="translate(64 214)">
      <ellipse cx="2" cy="2" rx="44" ry="7" fill="#3f2a14" opacity=".28" />
      <g className="pup-hop">
        <g className="pup-tail" style={{ transformBox: 'fill-box', transformOrigin: '10% 90%' }}>
          <path d="M26 -18 C46 -22 56 -40 47 -54" fill="none" stroke="#c98d49" strokeWidth="10" strokeLinecap="round" />
          <path d="M26 -20 C45 -24 54 -40 46 -53" fill="none" stroke="#f0c07c" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        </g>
        <g className="nx-breathe" style={{ '--d': '0.4s' } as CSSProperties}>
          <ellipse cx="12" cy="-16" rx="27" ry="20" fill="url(#pp-fur)" />
          <ellipse cx="-2" cy="-34" rx="30" ry="34" fill="url(#pp-fur)" />
          <ellipse cx="8" cy="-28" rx="16" ry="24" fill="#fff0d0" opacity=".9" />
          <rect x="6" y="-28" width="12" height="28" rx="6" fill="url(#pp-fur)" />
          <rect x="-12" y="-26" width="12" height="26" rx="6" fill="#e9b672" />
          <ellipse cx="12" cy="0" rx="10" ry="4.6" fill="#f7dcaa" />
          <ellipse cx="-6" cy="0" rx="9" ry="4.2" fill="#eec68a" />
        </g>
        <g className="pup-head" style={{ transformBox: 'fill-box', transformOrigin: '50% 90%' }}>
          <g className="pup-ear-b" style={{ transformBox: 'fill-box', transformOrigin: '50% 8%' }}>
            <ellipse cx="22" cy="-100" rx="8" ry="15" fill="url(#pp-ear)" transform="rotate(22 22 -100)" />
          </g>
          <circle cx="4" cy="-80" r="25" fill="url(#pp-fur)" />
          <g className="pup-ear-f" style={{ transformBox: 'fill-box', transformOrigin: '50% 6%' }}>
            <ellipse cx="-17" cy="-82" rx="11" ry="21" fill="url(#pp-ear)" transform="rotate(10 -17 -82)" />
            <ellipse cx="-19" cy="-86" rx="3.5" ry="9" fill="#fff" opacity=".18" transform="rotate(10 -19 -86)" />
          </g>
          <ellipse cx="25" cy="-72" rx="15" ry="11" fill="url(#pp-snout)" />
          <ellipse cx="36" cy="-76" rx="5" ry="3.8" fill="#3a2418" />
          <ellipse cx="34.6" cy="-77.4" rx="1.7" ry="1" fill="#fff" opacity=".8" />
          <path d="M30 -69 Q34 -64 38 -69" fill="none" stroke="#6a4020" strokeWidth="1.5" strokeLinecap="round" />
          <path className="pup-tongue" d="M32.5 -67.5 Q34.5 -60 37 -67.5 Z" fill="#ff8fa3" />
          <g className="nx-blink" style={{ '--d': '1.6s', '--bd': '5.6s' } as CSSProperties}>
            <ellipse cx="12" cy="-84" rx="4.3" ry="5.2" fill="#2a1a10" />
            <ellipse cx="26" cy="-83" rx="3.8" ry="4.7" fill="#2a1a10" />
            <circle cx="13.2" cy="-86" r="1.6" fill="#fff" />
            <circle cx="26.9" cy="-85" r="1.4" fill="#fff" />
          </g>
          <path d="M6 -92 Q11 -96 17 -92" fill="none" stroke="#b8803f" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="2" cy="-73" rx="4.6" ry="2.6" fill="#ff9db6" opacity=".45" />
        </g>
      </g>
    </g>
  );
}

function Dropper() {
  return (
    <g className="gl-dropper">
      <g transform="translate(262 52) rotate(10)">
        <g className="nx-float" style={{ '--d': '0.6s' } as CSSProperties}>
          <g className="gl-bulb" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            <path d="M-8 18 C-14 -4 -9 -18 0 -18 C9 -18 14 -4 8 18 Z" fill="url(#gl-bulb)" />
            <path d="M-5.5 12 C-8 0 -6 -10 -3 -13" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
          </g>
          <rect x="-9" y="17" width="18" height="6" rx="2" fill="#f6fbfb" />
          <path d="M-6 23 H6 V62 L1.4 76 H-1.4 L-6 62 Z" fill="url(#gl-tube)" stroke="#ffffff" strokeOpacity=".8" strokeWidth="1" />
          <path d="M-4.6 47 H4.6 V62 L1.1 73 H-1.1 L-4.6 62 Z" fill="#35b4d6" opacity=".75" />
          <path d="M-3.4 26 V58" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".8" />
        </g>
      </g>
    </g>
  );
}

function Scene({ scene }: ArchetypeProps) {
  const total = scene.values.total ?? 0;
  const given = scene.values.given ?? 0;
  const left = Math.max(0, total - given);
  const rows = Math.max(1, Math.ceil(total / 10));
  const trayH = 20 + rows * ROW_H + 8;
  const slots = Array.from({ length: total }, (_, k) => k);
  // the gold drops are the missing ones; their count is bound to the answer at reveal, and also derived: total - given
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet" style={{ '--left': left } as CSSProperties}>
      <Defs />
      <ellipse cx={TRAY.x + TRAY.w / 2} cy={TRAY.y + trayH + 6} rx={TRAY.w / 2 + 6} ry="8" fill="#5a3d1c" opacity=".3" />
      <rect x={TRAY.x} y={TRAY.y + 8} width={TRAY.w} height={trayH} rx="10" fill="url(#tr-lip)" />
      <rect x={TRAY.x} y={TRAY.y} width={TRAY.w} height={trayH} rx="10" fill="url(#tr-top)" />
      <rect x={TRAY.x + 3} y={TRAY.y + 3} width={TRAY.w - 6} height="5" rx="2.5" fill="#fff" opacity=".8" />
      <path d={slots.map((k) => ring(slotPos(k).x, slotPos(k).y + 1, 9, 10.4)).join('')} fill="#dcecee" stroke="#9fc4c8" strokeWidth=".9" />
      <path d={slots.filter((k) => k >= given).map((k) => ring(slotPos(k).x, slotPos(k).y + 1, 6.6, 7.6)).join('')} fill="none" stroke="#7fb0b5" strokeWidth=".8" strokeDasharray="2 2.4" opacity=".8" />
      <Dropper />
      {slots.filter((k) => k < given).map((k) => (
        <Drop key={`d${k}`} k={k} kind="blue" cls="dr-taken" delay={k} />
      ))}
      {slots.filter((k) => k >= given).map((k) => (
        <g key={`a${k}`}>
          <ellipse className="dr-ring" cx={slotPos(k).x} cy={slotPos(k).y + 1} rx="9" ry="10" fill="none" stroke="#ffd36b" strokeWidth="1.6" style={{ '--n': k - given } as CSSProperties} />
          <Drop k={k} kind="gold" cls="dr-add" delay={k - given} />
        </g>
      ))}
      <g transform={`translate(${TRAY.x + TRAY.w - 20} ${TRAY.y - 14})`}>
        <g className="dr-badge" style={{ '--n': left } as CSSProperties}>
          <circle r="14" fill="url(#dp-gold)" stroke="#fff6d8" strokeWidth="1.4" />
          <text y="5.4" textAnchor="middle" fontSize="16" fontWeight="800" fill="#5a3200" style={{ fontFamily: 'var(--font-display, system-ui)' }}>
            {left || ''}
          </text>
        </g>
      </g>
      <Pup />
    </svg>
  );
}

function Leaves() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <g fill="#2f8f6a" opacity=".92">
        <path d="M410 -10 C396 24 372 44 346 50 C354 26 372 4 410 -10 Z" />
        <path d="M410 -10 C384 -2 360 6 336 26 Z" fill="#46b184" />
        <path d="M410 -10 C412 26 396 54 372 66 C372 32 384 6 410 -10 Z" fill="#1f7a5a" />
      </g>
    </svg>
  );
}

/** medecine.dose-tray: a puppy, a dropper and a ten-frame tray; places and drops come from the question's numbers. */
export default function DoseTray(props: ArchetypeProps) {
  const total = props.scene.values.total ?? 0;
  if (total > 30) throw new Error('medecine.dose-tray holds up to 30 places; use a vial archetype for more');
  return (
    <div className="dt-root">
      <Layer z={-150} blur>
        <Backdrop />
      </Layer>
      <Layer z={-45}>
        <Counter />
      </Layer>
      <Layer z={0}>
        <Scene {...props} />
      </Layer>
      <Layer z={90} blur lite={false}>
        <Leaves />
      </Layer>
    </div>
  );
}
