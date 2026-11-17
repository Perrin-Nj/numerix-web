'use client';
import type { CSSProperties } from 'react';
import { Layer } from '../Layer';
import type { ArchetypeProps } from '../registry';
import './control-clock.css';

// Art space 400x240. The clock is the question's own picture: its hands come from the visual data, never from the spec.
const C = { x: 128, y: 116, r: 72 };

const pt = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C.x + Math.cos(a) * r, y: C.y + Math.sin(a) * r };
};

function ticks() {
  let minor = '';
  let major = '';
  for (let m = 0; m < 60; m++) {
    const a = m * 6;
    const big = m % 5 === 0;
    const p0 = pt(a, big ? 60 : 64.5);
    const p1 = pt(a, 68);
    const seg = `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)}L${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    if (big) major += seg;
    else minor += seg;
  }
  return { minor, major };
}

function Defs() {
  return (
    <defs>
      <linearGradient id="ck-bezel" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4f7ff" />
        <stop offset=".3" stopColor="#9aa7d8" />
        <stop offset=".6" stopColor="#4a5690" />
        <stop offset="1" stopColor="#c7d0f4" />
      </linearGradient>
      <radialGradient id="ck-face" cx=".4" cy=".32" r=".85">
        <stop offset="0" stopColor="#2c3f86" />
        <stop offset=".7" stopColor="#141c4a" />
        <stop offset="1" stopColor="#0a1034" />
      </radialGradient>
      <linearGradient id="ck-hour" x1="0" x2="1">
        <stop offset="0" stopColor="#ffe9a8" />
        <stop offset="1" stopColor="#f0a83a" />
      </linearGradient>
      <linearGradient id="ck-min" x1="0" x2="1">
        <stop offset="0" stopColor="#f2fdff" />
        <stop offset="1" stopColor="#7fd6ee" />
      </linearGradient>
      <radialGradient id="rb-body" cx=".35" cy=".25" r=".95">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".6" stopColor="#d9d4f7" />
        <stop offset="1" stopColor="#9a93d6" />
      </radialGradient>
    </defs>
  );
}

function BackdropDefs() {
  return (
    <defs>
      <linearGradient id="bk-space" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="240">
        <stop offset="0" stopColor="#070b26" />
        <stop offset="1" stopColor="#262a68" />
      </linearGradient>
      <radialGradient id="bk-neb" cx=".5" cy=".5" r=".5">
        <stop offset="0" stopColor="#8a5ad6" stopOpacity=".45" />
        <stop offset="1" stopColor="#8a5ad6" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pl-body" cx=".35" cy=".3" r=".85">
        <stop offset="0" stopColor="#ffd2a1" />
        <stop offset=".6" stopColor="#e9837a" />
        <stop offset="1" stopColor="#8a3f77" />
      </radialGradient>
      <radialGradient id="pl-shade" cx=".3" cy=".3" r=".9">
        <stop offset=".45" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#10062a" stopOpacity=".65" />
      </radialGradient>
      <clipPath id="pl-clip">
        <circle cx="318" cy="84" r="40" />
      </clipPath>
    </defs>
  );
}

function Backdrop() {
  const stars = [
    [30, 30, 1.2], [70, 70, 0.9], [110, 24, 1.4], [150, 52, 1], [210, 18, 1.1], [250, 60, 0.8], [200, 96, 1.2], [370, 24, 1.1],
    [380, 150, 1], [20, 130, 1.2], [60, 180, 0.9], [240, 40, 1.4], [290, 18, 0.9], [350, 130, 0.8],
  ];
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <BackdropDefs />
      <rect x="-500" y="-200" width="1400" height="700" fill="url(#bk-space)" />
      <circle cx="90" cy="60" r="90" fill="url(#bk-neb)" />
      <circle cx="360" cy="190" r="70" fill="url(#bk-neb)" opacity=".7" />
      <g className="nx-twinkle" style={{ '--d': '0s' } as CSSProperties}>
        {stars.slice(0, 7).map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".85" />
        ))}
      </g>
      <g className="nx-twinkle" style={{ '--d': '1.7s' } as CSSProperties}>
        {stars.slice(7).map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#dfe8ff" opacity=".85" />
        ))}
      </g>
      <g className="pl-spin" style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
        <ellipse cx="318" cy="88" rx="74" ry="14" fill="none" stroke="#f3c68a" strokeOpacity=".5" strokeWidth="5" transform="rotate(-16 318 88)" />
        <circle cx="318" cy="84" r="40" fill="url(#pl-body)" />
        <g clipPath="url(#pl-clip)">
          <g className="pl-bands">
            <path d="M250 66 Q300 56 380 68 L380 76 Q310 66 250 76 Z" fill="#fff1d8" opacity=".35" />
            <path d="M250 88 Q310 80 390 92 L390 102 Q320 92 250 100 Z" fill="#7a3a7a" opacity=".3" />
            <path d="M250 108 Q320 100 390 110 L390 118 Q320 108 250 116 Z" fill="#ffd9ae" opacity=".28" />
          </g>
          <circle cx="318" cy="84" r="40" fill="url(#pl-shade)" />
        </g>
        <path d="M262 98 Q318 112 376 80" fill="none" stroke="#f3c68a" strokeOpacity=".65" strokeWidth="5" strokeLinecap="round" transform="rotate(-16 318 88)" clipPath="inset(50% 0 0 0)" />
      </g>
      <circle cx="226" cy="122" r="9" fill="#d9dcef" />
      <circle cx="222.5" cy="119" r="3" fill="#b9bddb" opacity=".7" />
    </svg>
  );
}

function Bulkhead() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="bh" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="240">
          <stop offset="0" stopColor="#3a4684" />
          <stop offset="1" stopColor="#1c2350" />
        </linearGradient>
      </defs>
      <path d="M-500 -200 H900 V500 H-500 Z M26 26 V190 Q26 196 32 196 H368 Q374 196 374 190 V26 Q374 20 368 20 H32 Q26 20 26 26 Z" fillRule="evenodd" fill="url(#bh)" />
      <path d="M26 26 V190 Q26 196 32 196 H368 Q374 196 374 190 V26 Q374 20 368 20 H32 Q26 20 26 26 Z" fill="none" stroke="#9aa7e0" strokeOpacity=".55" strokeWidth="2.5" />
      <rect x="-500" y="196" width="1400" height="300" fill="#161c44" />
      <rect x="-500" y="196" width="1400" height="3" fill="#7d8ad0" opacity=".6" />
      {[40, 70, 100, 330, 360].map((x, i) => (
        <circle key={x} cx={x} cy="214" r="3.4" fill={['#7ff0d0', '#ffd36b', '#9cc8ff', '#ff9fb2', '#7ff0d0'][i]} className="nx-twinkle" style={{ '--d': `${i * 0.9}s` } as CSSProperties} />
      ))}
      {[22, 380].map((x) => [26, 188].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#aab4e6" opacity=".7" />))}
    </svg>
  );
}

function Hand({ a, kind }: { a: number; kind: 'hour' | 'min' }) {
  const style = { '--a': `${a}deg`, transformBox: 'view-box', transformOrigin: `${C.x}px ${C.y}px` } as CSSProperties;
  const d = kind === 'hour' ? 'M0 -40 L5 -8 L3 10 L-3 10 L-5 -8 Z' : 'M0 -61 L3 -6 L2.2 11 L-2.2 11 L-3 -6 Z';
  return (
    <g className={`ck-hand ck-${kind}`} style={style}>
      <g transform={`translate(${C.x} ${C.y})`}>
        <path d={d} fill="#000" opacity=".32" transform="translate(2.4 3.4)" />
        <path className={`ck-glow ck-glow-${kind}`} d={d} fill="none" stroke={kind === 'hour' ? '#ffd36b' : '#8fe9ff'} strokeWidth="6" strokeLinejoin="round" />
        <path d={d} fill={kind === 'hour' ? 'url(#ck-hour)' : 'url(#ck-min)'} stroke="#fff" strokeOpacity=".55" strokeWidth=".6" />
      </g>
    </g>
  );
}

function Clock({ hour, minute }: { hour: number; minute: number }) {
  const t = ticks();
  const hourA = ((hour % 12) + minute / 60) * 30;
  const minA = minute * 6;
  const hp = pt((hour % 12) * 30, 52);
  return (
    <>
      <ellipse cx={C.x + 4} cy={C.y + C.r + 8} rx="62" ry="6" fill="#000" opacity=".35" />
      <circle className="ck-ring" cx={C.x} cy={C.y} r={C.r + 4} fill="none" stroke="#ffd36b" strokeWidth="2" />
      <circle className="ck-ring ck-ring2" cx={C.x} cy={C.y} r={C.r + 4} fill="none" stroke="#8fe9ff" strokeWidth="1.6" />
      <circle cx={C.x} cy={C.y} r={C.r + 5} fill="url(#ck-bezel)" />
      <circle cx={C.x} cy={C.y} r={C.r - 1} fill="#0a1034" />
      <circle cx={C.x} cy={C.y} r={C.r - 3} fill="url(#ck-face)" />
      <path d={t.minor} stroke="#b9c6f5" strokeWidth="1" strokeLinecap="round" opacity=".7" />
      <path d={t.major} stroke="#fff3d0" strokeWidth="2.4" strokeLinecap="round" />
      {Array.from({ length: 12 }, (_, i) => {
        const n = i === 0 ? 12 : i;
        const p = pt(n * 30, 50);
        return (
          <text key={n} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="800" fill="#fff3d0" style={{ fontFamily: 'var(--font-display, system-ui)' }}>
            {n}
          </text>
        );
      })}
      <circle className="ck-num" cx={hp.x} cy={hp.y} r="9.5" fill="none" stroke="#ffd36b" strokeWidth="2" />
      <Hand a={hourA} kind="hour" />
      <Hand a={minA} kind="min" />
      <circle cx={C.x} cy={C.y} r="5.2" fill="url(#ck-hour)" stroke="#fff" strokeOpacity=".6" strokeWidth=".8" />
      <circle cx={C.x} cy={C.y} r="1.8" fill="#6b3d00" />
      <path d={`M${pt(-52, 63).x} ${pt(-52, 63).y} A63 63 0 0 1 ${pt(8, 63).x} ${pt(8, 63).y}`} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

function Robot() {
  return (
    <g transform="translate(318 214) scale(1.12)">
      <ellipse cx="0" cy="3" rx="26" ry="5" fill="#000" opacity=".35" />
      <g className="rb-hop">
        <g className="nx-float" style={{ '--d': '0.2s' } as CSSProperties}>
          <ellipse cx="0" cy="-3" rx="15" ry="5" fill="#3b4686" />
          <ellipse className="nx-twinkle" cx="0" cy="1" rx="11" ry="3" fill="#7ff0d0" opacity=".5" style={{ '--d': '0.5s' } as CSSProperties} />
          <g className="nx-breathe" style={{ '--d': '0.3s' } as CSSProperties}>
            <g className="rb-arm rb-arm-l">
              <rect x="-29" y="-42" width="9" height="24" rx="4.5" fill="#cfc9f2" />
            </g>
            <g className="rb-arm rb-arm-r">
              <rect x="20" y="-42" width="9" height="24" rx="4.5" fill="#cfc9f2" />
            </g>
            <rect x="-21" y="-46" width="42" height="40" rx="18" fill="url(#rb-body)" />
            <circle className="nx-twinkle" cx="0" cy="-28" r="4.2" fill="#7ff0d0" style={{ '--d': '1.2s' } as CSSProperties} />
            <rect x="-9" y="-19" width="18" height="2.6" rx="1.3" fill="#9a93d6" />
          </g>
          <g className="rb-head">
            <line x1="0" y1="-78" x2="0" y2="-90" stroke="#9a93d6" strokeWidth="2" />
            <circle className="rb-bulb" cx="0" cy="-92" r="3.6" fill="#ffd36b" />
            <rect x="-23" y="-80" width="46" height="36" rx="17" fill="url(#rb-body)" />
            <circle cx="-24" cy="-62" r="4.2" fill="#9a93d6" />
            <circle cx="24" cy="-62" r="4.2" fill="#9a93d6" />
            <rect x="-17" y="-73" width="34" height="22" rx="10" fill="#141a3e" />
            <path d="M-13 -69 Q-8 -72 -2 -70" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round" />
            <g className="rb-eyes">
              <g className="nx-blink" style={{ '--d': '1.1s', '--bd': '4.8s' } as CSSProperties}>
                <ellipse cx="-8.6" cy="-62" rx="3.2" ry="4.6" fill="#8ff5ff" />
                <ellipse cx="5.4" cy="-62" rx="3.2" ry="4.6" fill="#8ff5ff" />
                <circle cx="-9.4" cy="-63.6" r="1.1" fill="#fff" />
                <circle cx="4.6" cy="-63.6" r="1.1" fill="#fff" />
              </g>
            </g>
            <g className="rb-happy" fill="none" stroke="#8ff5ff" strokeWidth="2.4" strokeLinecap="round">
              <path d="M-12 -60 Q-8.6 -66 -5 -60" />
              <path d="M2 -60 Q5.4 -66 9 -60" />
            </g>
            <path d="M-5 -56 Q-1.5 -53 2 -56" fill="none" stroke="#8ff5ff" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Main({ scene }: ArchetypeProps) {
  const hour = scene.values.hour ?? 12;
  const minute = scene.values.minute ?? 0;
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <Defs />
      <Clock hour={hour} minute={minute} />
      <Robot />
    </svg>
  );
}

function Rail() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="rl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5560a8" />
          <stop offset="1" stopColor="#1a2150" />
        </linearGradient>
      </defs>
      <path d="M-10 262 L-10 226 Q60 214 130 226 L130 262 Z" fill="url(#rl)" />
      <circle cx="40" cy="226" r="7" fill="#7ff0d0" opacity=".9" />
      <path d="M410 262 L410 232 Q350 222 300 232 L300 262 Z" fill="url(#rl)" />
      <circle cx="372" cy="232" r="6" fill="#ffd36b" opacity=".9" />
    </svg>
  );
}

/** espace.control-clock: the control centre clock, a planet window and a small robot; the hands come from the question's clock data. */
export default function ControlClock(props: ArchetypeProps) {
  if (props.scene.values.hour === undefined) throw new Error('espace.control-clock needs an hour');
  return (
    <div className="ck-root">
      <Layer z={-170} blur>
        <Backdrop />
      </Layer>
      <Layer z={-70}>
        <Bulkhead />
      </Layer>
      <Layer z={0}>
        <Main {...props} />
      </Layer>
      <Layer z={95} blur lite={false}>
        <Rail />
      </Layer>
    </div>
  );
}
