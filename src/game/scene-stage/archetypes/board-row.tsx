'use client';
import { Layer } from '../Layer';
import type { ArchetypeProps } from '../registry';
import './board-row.css';

// Board geometry in the 400x240 art space: a lacquered board seen low and from the front, top face narrower far away.
const TOP = { y: 120, x0: 42, x1: 358 };
const BOT = { y: 166, x0: 12, x1: 388 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Sq = { i: number; pts: string; cx: number; cy: number; dark: boolean };
function squares(cols: number): Sq[] {
  return Array.from({ length: cols }, (_, i) => {
    const xt0 = lerp(TOP.x0, TOP.x1, i / cols);
    const xt1 = lerp(TOP.x0, TOP.x1, (i + 1) / cols);
    const xb0 = lerp(BOT.x0, BOT.x1, i / cols);
    const xb1 = lerp(BOT.x0, BOT.x1, (i + 1) / cols);
    return { i, pts: `${xt0},${TOP.y} ${xt1},${TOP.y} ${xb1},${BOT.y} ${xb0},${BOT.y}`, cx: (xt0 + xt1 + xb0 + xb1) / 4, cy: lerp(TOP.y, BOT.y, 0.4), dark: i % 2 === 0 };
  });
}

/** One friendly black pawn standing on its square. Origin at the foot, up is negative. Kept to about 17 nodes: the plan caps a scene at 250. */
function Pawn({ x, y, i, curious }: { x: number; y: number; i: number; curious: boolean }) {
  const st = { '--i': i } as React.CSSProperties;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.38)`}>
      <ellipse cx="0" cy="2.5" rx="15" ry="4.6" fill="#120a1f" opacity=".42" />
      <g className="bp-in" style={st}>
        <g className="bp-act" style={st}>
          <g className="nx-breathe" style={{ '--d': `${1.7 + i * 0.41}s` } as React.CSSProperties}>
            <path d="M-14 0 Q-14 -7 -9.5 -8.5 L9.5 -8.5 Q14 -7 14 0 Z M-9.4 -8.4 C-8 -18 -5.6 -24 -4.4 -28.4 L4.4 -28.4 C5.6 -24 8 -18 9.4 -8.4 Z" fill="url(#bp-body)" stroke="#b9a6e8" strokeOpacity=".4" strokeWidth=".7" />
            <ellipse cx="0" cy="-29" rx="9.4" ry="3.2" fill="url(#bp-collar)" />
            <g className={curious ? 'bp-curious' : undefined}>
              <circle cx="0" cy="-38.5" r="9.6" fill="url(#bp-head)" />
              <ellipse cx="-3.6" cy="-43" rx="3" ry="1.7" fill="#fff" opacity=".5" transform="rotate(-28 -3.6 -43)" />
              <g className="nx-blink" style={{ '--d': `${2 + i * 0.83}s`, '--bd': `${4.6 + (i % 3) * 0.9}s` } as React.CSSProperties}>
                <path d="M-5.2 -38a1.7 2.1 0 1 0 3.4 0a1.7 2.1 0 1 0 -3.4 0M1.8 -38a1.7 2.1 0 1 0 3.4 0a1.7 2.1 0 1 0 -3.4 0" fill="#fffaf0" />
                <path d="M-3.2 -37.6h.1M3.8 -37.6h.1" stroke="#2a1a40" strokeWidth="2" strokeLinecap="round" />
                <path d="M-2.9 -38.2h.1M4.1 -38.2h.1" stroke="#fff" strokeWidth=".8" strokeLinecap="round" />
              </g>
              <path d="M-2.6 -33.8 Q0 -31.6 2.6 -33.8" fill="none" stroke="#ffc9a8" strokeWidth="1" strokeLinecap="round" />
              <path d="M-6.3 -35.4h.1M6.3 -35.4h.1" stroke="#ff9db6" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="bp-body" x1="0" x2="1">
        <stop offset="0" stopColor="#8d78c4" />
        <stop offset=".45" stopColor="#53407f" />
        <stop offset="1" stopColor="#261a44" />
      </linearGradient>
      <linearGradient id="bp-collar" x1="0" x2="1">
        <stop offset="0" stopColor="#8f7cc0" />
        <stop offset="1" stopColor="#2f2348" />
      </linearGradient>
      <radialGradient id="bp-head" cx=".34" cy=".3" r=".85">
        <stop offset="0" stopColor="#a590d6" />
        <stop offset=".55" stopColor="#59458a" />
        <stop offset="1" stopColor="#25193f" />
      </radialGradient>
      <linearGradient id="sq-light" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f7e4bd" />
        <stop offset="1" stopColor="#e9c78d" />
      </linearGradient>
      <linearGradient id="sq-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c98f58" />
        <stop offset="1" stopColor="#a6713f" />
      </linearGradient>
      <linearGradient id="bd-front" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7a4a2a" />
        <stop offset="1" stopColor="#4a2a18" />
      </linearGradient>
      <linearGradient id="bd-gloss" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".28" />
        <stop offset=".35" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="free-glow" cx=".5" cy=".5" r=".6">
        <stop offset="0" stopColor="#ffe9a3" stopOpacity=".95" />
        <stop offset="1" stopColor="#ffc857" stopOpacity=".35" />
      </radialGradient>
      <radialGradient id="badge" cx=".35" cy=".3" r=".9">
        <stop offset="0" stopColor="#fff3c4" />
        <stop offset="1" stopColor="#f2b134" />
      </radialGradient>
    </defs>
  );
}

function Backdrop() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="bk-wall" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="240">
          <stop offset="0" stopColor="#2c2046" />
          <stop offset=".6" stopColor="#58375c" />
          <stop offset="1" stopColor="#8a5058" />
        </linearGradient>
        <linearGradient id="bk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c4f9a" />
          <stop offset="1" stopColor="#f6b072" />
        </linearGradient>
        <radialGradient id="bk-lamp" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-500" y="-200" width="1400" height="700" fill="url(#bk-wall)" />
      <rect x="236" y="22" width="112" height="92" rx="4" fill="url(#bk-sky)" />
      <path d="M236 98 L262 80 L282 94 L306 70 L348 100 L348 114 L236 114 Z" fill="#3a2a62" opacity=".7" />
      <g className="nx-twinkle" style={{ '--d': '0s' } as React.CSSProperties}>
        <circle cx="262" cy="42" r="1.4" fill="#fff" opacity=".8" />
        <circle cx="300" cy="34" r="1" fill="#fff" opacity=".7" />
        <circle cx="330" cy="52" r="1.2" fill="#fff" opacity=".7" />
      </g>
      <path d="M292 22 V114 M236 68 H348" stroke="#2a1a3a" strokeWidth="4" />
      <rect x="232" y="18" width="120" height="100" rx="6" fill="none" stroke="#3f2a52" strokeWidth="6" />
      <circle cx="60" cy="52" r="70" fill="url(#bk-lamp)" />
      <g opacity=".5">
        <circle cx="132" cy="38" r="9" fill="#ffd8a0" opacity=".35" />
        <circle cx="176" cy="70" r="6" fill="#ffb3c8" opacity=".3" />
        <circle cx="200" cy="30" r="12" fill="#ffe3b8" opacity=".25" />
        <circle cx="30" cy="96" r="8" fill="#ffd8a0" opacity=".3" />
      </g>
      <g>
        <rect x="12" y="104" width="86" height="5" rx="1.5" fill="#3a2418" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <rect key={k} x={16 + k * 11} y={80 - (k % 3) * 4} width="9" height={24 + (k % 3) * 4} rx="1.4" fill={['#b4524a', '#4a7aa8', '#d79a3a', '#6a8a5a'][k % 4]} opacity=".85" />
        ))}
      </g>
    </svg>
  );
}

function Table() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="tb-wood" gradientUnits="userSpaceOnUse" x1="0" y1="116" x2="0" y2="240">
          <stop offset="0" stopColor="#7b4b2b" />
          <stop offset="1" stopColor="#3f2314" />
        </linearGradient>
        <radialGradient id="tb-light" cx=".5" cy=".3" r=".7">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-500" y="116" width="1400" height="400" fill="url(#tb-wood)" />
      <g stroke="#2e1810" strokeOpacity=".35" strokeWidth=".8" fill="none">
        <path d="M-500 140 Q120 134 220 142 T900 138" />
        <path d="M-500 172 Q100 180 240 170 T900 176" />
        <path d="M-500 204 Q140 196 260 206 T900 200" />
      </g>
      <rect x="-300" y="116" width="1000" height="400" fill="url(#tb-light)" />
    </svg>
  );
}

function Board({ scene }: ArchetypeProps) {
  const cols = scene.values.cols ?? 8;
  const pawns = scene.props.pawns;
  const sq = squares(cols);
  const covered = new Set((pawns?.cells ?? []).map((c) => c.x - 1));
  const free = sq.filter((s) => !covered.has(s.i));
  const lastCovered = Math.max(...covered);
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <Defs />
      <ellipse cx="200" cy="190" rx="186" ry="13" fill="#1a0e0a" opacity=".5" />
      <polygon points={`${BOT.x0},${BOT.y} ${BOT.x1},${BOT.y} ${BOT.x1 + 1},${BOT.y + 15} ${BOT.x0 - 1},${BOT.y + 15}`} fill="url(#bd-front)" />
      <polygon points={`${TOP.x0 - 8},${TOP.y - 4} ${TOP.x1 + 8},${TOP.y - 4} ${BOT.x1 + 4},${BOT.y} ${BOT.x0 - 4},${BOT.y}`} fill="#4d2c1a" />
      {sq.map((s) => (
        <polygon key={s.i} points={s.pts} fill={s.dark ? 'url(#sq-dark)' : 'url(#sq-light)'} stroke="#5a3320" strokeOpacity=".45" strokeWidth=".8" />
      ))}
      <polygon points={`${TOP.x0},${TOP.y} ${TOP.x1},${TOP.y} ${BOT.x1},${BOT.y} ${BOT.x0},${BOT.y}`} fill="url(#bd-gloss)" />
      {/* reveal: the free squares light up with their count, 1, 2, 3 */}
      {free.map((s, k) => (
        <g key={`f${s.i}`} className="fsq" style={{ '--k': k } as React.CSSProperties}>
          <polygon points={s.pts} fill="url(#free-glow)" className="fsq-glow" />
          <g transform={`translate(${s.cx.toFixed(1)} ${lerp(TOP.y, BOT.y, 0.78).toFixed(1)})`}>
            <g className="fsq-badge">
              <circle r="8.6" fill="url(#badge)" stroke="#fff6d8" strokeWidth="1" />
              <text y="3.6" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5a3600" style={{ fontFamily: 'var(--font-display, system-ui)' }}>
                {k + 1}
              </text>
            </g>
          </g>
        </g>
      ))}
      {sq.filter((s) => covered.has(s.i)).map((s, k) => (
        <Pawn key={s.i} x={s.cx} y={s.cy} i={k} curious={s.i === lastCovered} />
      ))}
    </svg>
  );
}

function King() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="kg" x1="0" x2="1">
          <stop offset="0" stopColor="#7a68a8" />
          <stop offset="1" stopColor="#1a1030" />
        </linearGradient>
      </defs>
      <g transform="translate(-6 252) scale(2.6)" fill="url(#kg)" opacity=".95">
        <path d="M-16 0 Q-16 -9 -10 -11 L10 -11 Q16 -9 16 0 Z" />
        <path d="M-10 -11 C-9 -26 -6 -34 -5 -42 L5 -42 C6 -34 9 -26 10 -11 Z" />
        <ellipse cx="0" cy="-43" rx="9" ry="3" />
        <path d="M-8 -45 Q-10 -58 0 -58 Q10 -58 8 -45 Z" />
        <path d="M-1.4 -58 V-70 M-5.5 -65 H5.5" stroke="url(#kg)" strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

/** echecs.board-row: one row of a chessboard with friendly pawns; counts and cells come from the question. */
export default function BoardRow(props: ArchetypeProps) {
  const rows = props.scene.visual?.data?.rows;
  if (typeof rows === 'number' && rows !== 1) throw new Error('echecs.board-row draws one row; use a grid archetype for more');
  return (
    <div className="bp-root">
      <Layer z={-150} blur>
        <Backdrop />
      </Layer>
      <Layer z={-45}>
        <Table />
      </Layer>
      <Layer z={0}>
        <Board {...props} />
      </Layer>
      <Layer z={90} blur lite={false}>
        <King />
      </Layer>
    </div>
  );
}
