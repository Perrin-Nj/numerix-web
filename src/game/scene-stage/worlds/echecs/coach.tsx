import type { CSSProperties } from 'react';

/**
 * The reacting character of the echecs scenes: a friendly coach or a young player (about 30 nodes, hand drawn, never a stock figure).
 * Everything is mood in CSS keyed on the stage phase (echecs.css): idle breathes and blinks, looks at the key object (`look`), leans in
 * at the hook; right answer: crouch (anticipation), jump with overshoot, arms up, happy eyes, whistle swing (follow-through);
 * wrong answer: kind head tilt, raised brow, a pointing hand toward the objects, never a shake and never red. The objects stay visible.
 */
export type CoachLook = { skin: string; hair: string; top: string; trim: string; kind: 'coach' | 'kid' };
export const COACHES: readonly CoachLook[] = [
  { skin: '#e9b98f', hair: '#3b2a22', top: '#2f5a8a', trim: '#ffd36b', kind: 'coach' },
  { skin: '#8a5a3c', hair: '#1c1412', top: '#c4573a', trim: '#fff1c9', kind: 'kid' },
  { skin: '#f3cfae', hair: '#b5652a', top: '#3f8f6b', trim: '#ffd36b', kind: 'coach' },
  { skin: '#c68a5f', hair: '#2a1a14', top: '#7a65b8', trim: '#ffe9a3', kind: 'kid' },
  { skin: '#f0c19c', hair: '#8c8c96', top: '#a24a62', trim: '#fff1c9', kind: 'coach' },
];

export function Coach({ look, side = 'right', gaze = 'board' }: { look: CoachLook; side?: 'left' | 'right'; gaze?: 'board' | 'down' | 'away' }) {
  const st = { '--sk': look.skin, '--hr': look.hair, '--tp': look.top, '--tr': look.trim } as CSSProperties;
  const kid = look.kind === 'kid';
  return (
    <div className="ec-coach" data-side={side} data-gaze={gaze} data-kind={look.kind} style={st}>
      <div className="ec-flip">
        <div className="ec-hop">
          <svg viewBox="0 0 60 100" aria-hidden className="ec-svg">
            <ellipse cx="30" cy="97" rx="19" ry="3.2" fill="#000" opacity=".25" />
            <rect x="19" y="72" width="8.6" height="22" rx="4" fill="#2b2d44" /><rect x="32.4" y="72" width="8.6" height="22" rx="4" fill="#2b2d44" />
            <ellipse cx="23" cy="95" rx="7" ry="3" fill="#f4f1ea" /><ellipse cx="37" cy="95" rx="7" ry="3" fill="#f4f1ea" />
            <g className="ec-arm ec-arm-l"><rect x="6.5" y="44" width="9" height="26" rx="4.5" fill="var(--tp)" /><circle cx="11" cy="71" r="4.6" fill="var(--sk)" /></g>
            <path d="M14 46 Q14 40 22 40 H38 Q46 40 46 46 V76 Q46 80 42 80 H18 Q14 80 14 76Z" fill="var(--tp)" />
            <path d="M14 46 Q14 40 22 40 H30 V80 H18 Q14 80 14 76Z" fill="#fff" opacity=".1" />
            <path d="M14 68 H46 V72 H14Z" fill="var(--tr)" opacity=".9" />
            {!kid && <path className="ec-whistle" d="M26 41 L30 56 L34 41 M30 56 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0" fill="none" stroke="var(--tr)" strokeWidth="1.4" />}
            {kid && <path d="M22 41 L30 48 L38 41Z" fill="var(--tr)" />}
            <g className="ec-arm ec-arm-r"><rect x="44.5" y="44" width="9" height="26" rx="4.5" fill="var(--tp)" /><circle cx="49" cy="71" r="4.6" fill="var(--sk)" /></g>
            <g className="ec-head">
              <rect x="26" y="34" width="8" height="8" rx="3" fill="var(--sk)" />
              <ellipse cx="14.5" cy="26" rx="3" ry="4" fill="var(--sk)" /><ellipse cx="45.5" cy="26" rx="3" ry="4" fill="var(--sk)" />
              <circle cx="30" cy="24" r={kid ? 15.5 : 14.5} fill="var(--sk)" />
              {kid ? (
                <path d="M14 22 C13 8 24 6 31 6 C42 6 48 12 46 23 C44 16 38 13 30 14 C23 14 17 16 14 22Z M42 12 C50 12 52 22 47 28 C47 22 46 16 42 12Z" fill="var(--hr)" />
              ) : (
                <>
                  <path d="M15 20 C15 8 24 7 30 7 C38 7 45 9 45 20 C40 15 20 15 15 20Z" fill="var(--hr)" />
                  <path d="M14 17 C16 6 44 6 46 17 Q30 12 14 17Z M33 13 L50 16 Q48 20 36 17Z" fill="var(--tr)" />
                </>
              )}
              <g className="ec-eyes nx-blink" style={{ '--d': '1.4s', '--bd': '4.8s' } as CSSProperties}>
                <ellipse cx="24" cy="25" rx="3.4" ry="3.9" fill="#fffaf0" /><ellipse cx="36" cy="25" rx="3.4" ry="3.9" fill="#fffaf0" />
                <path className="nx-pupil ec-pupil" d="M24.2 25.4h.1M36.2 25.4h.1" stroke="#22160f" strokeWidth="3.3" strokeLinecap="round" />
                <path d="M23.2 24.2h.1M35.2 24.2h.1" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
              </g>
              <path className="ec-hap" d="M20.6 26 q3.4 -5 6.8 0 M32.6 26 q3.4 -5 6.8 0" fill="none" stroke="#22160f" strokeWidth="1.9" strokeLinecap="round" />
              <path className="ec-brow" d="M20.5 19.4 q3.5 -2.2 7 -.4 M32.5 19 q3.5 -1.8 7 .4" fill="none" stroke="var(--hr)" strokeWidth="1.6" strokeLinecap="round" />
              <path className="ec-m ec-m-smile" d="M25.4 31.6 Q30 35 34.6 31.6" fill="none" stroke="#8a3d2f" strokeWidth="1.7" strokeLinecap="round" />
              <path className="ec-m ec-m-big" d="M24.6 30.6 Q30 38.6 35.4 30.6Z" fill="#8a3d2f" /><path className="ec-m ec-m-big" d="M26.4 33 Q30 35 33.6 33 Q30 34.4 26.4 33Z" fill="#fff" />
              <ellipse className="ec-m ec-m-o" cx="30" cy="32.6" rx="2.2" ry="2.6" fill="#8a3d2f" />
              <path d="M18.6 29.6h.1M41.4 29.6h.1" stroke="#ff9db6" strokeOpacity=".65" strokeWidth="4" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
