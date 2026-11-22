'use client';
import type { CSSProperties } from 'react';
import './vet.css';

const LOOKS = [
  { hair: '#5a3a24', skin: '#f2c9a0', scrubs: '#4fb5a8' },
  { hair: '#2a1d18', skin: '#b87a52', scrubs: '#6aa7e8' },
  { hair: '#c9772f', skin: '#f6d6b8', scrubs: '#e58fb0' },
  { hair: '#1f1a2e', skin: '#8a5a3c', scrubs: '#8fb85a' },
];

/**
 * A friendly vet, three promoted layers like the puppy (body, head, waving arm) so every idle and reaction is compositor-only:
 * idle breathing, blinking, the eye line follows `--lx` and `--ly` (look at the clock or the vial), a wave and a smile when the answer is right,
 * a kind head tilt with a raised brow when it is not, an anticipation lean on entrance. `look` (0 to 3) picks hair, skin and scrubs so two scenes never share a vet.
 */
export function Vet({ look = 0, lx = 0, ly = 0 }: { look?: number; lx?: number; ly?: number }) {
  const c = LOOKS[look % LOOKS.length]!;
  return (
    <div className="vt" style={{ '--hair': c.hair, '--skin': c.skin, '--sc': c.scrubs, '--lx': lx, '--ly': ly } as CSSProperties} aria-hidden>
      <div className="vt-l vt-body nx-anim">
        <svg viewBox="0 0 100 150">
          <path d="M20 148 L22 78 Q50 62 78 78 L80 148Z" fill="#fff" />
          <path d="M38 76 L50 104 L62 76 Q50 70 38 76Z" fill="var(--sc)" />
          <path d="M50 104 L50 148" stroke="#d9e4e8" strokeWidth="1.6" />
          <rect x="60" y="100" width="12" height="8" rx="2" fill="#e6f4f1" stroke="#9fc9c2" strokeWidth=".8" />
          <circle cx="66" cy="104" r="2" fill="#ff8fa3" />
          <path d="M22 80 Q10 100 18 128 L28 126 L30 84Z M78 80 Q90 100 82 128 L72 126 L70 84Z" fill="#f4f8f9" />
          <circle cx="23" cy="130" r="6" fill="var(--skin)" />
        </svg>
      </div>
      <div className="vt-l vt-arm nx-anim">
        <svg viewBox="0 0 100 150">
          <path d="M72 80 Q92 70 92 44 L82 42 Q80 62 68 70Z" fill="#f4f8f9" />
          <circle cx="87" cy="38" r="7" fill="var(--skin)" />
        </svg>
      </div>
      <div className="vt-l vt-head nx-anim">
        <svg viewBox="0 0 100 150">
          <rect x="43" y="62" width="14" height="14" rx="5" fill="var(--skin)" />
          <circle cx="50" cy="42" r="26" fill="var(--skin)" />
          <path d="M23 40 Q22 12 50 12 Q78 12 77 40 Q70 24 50 24 Q32 24 23 40Z" fill="var(--hair)" />
          <circle cx="23" cy="44" r="6" fill="var(--hair)" />
          <circle cx="77" cy="44" r="6" fill="var(--hair)" />
          <ellipse cx="38" cy="52" rx="4" ry="2.6" fill="#ff9db6" opacity=".45" />
          <ellipse cx="62" cy="52" rx="4" ry="2.6" fill="#ff9db6" opacity=".45" />
          <g className="nx-blink vt-eyes" style={{ '--d': '1.4s', '--bd': '5.2s' } as CSSProperties}>
            <ellipse cx="39" cy="42" rx="5.4" ry="6.2" fill="#fff" />
            <ellipse cx="61" cy="42" rx="5.4" ry="6.2" fill="#fff" />
            <g className="nx-pupil vt-pupils">
              <circle cx="39.6" cy="43" r="3.4" fill="#2a1a10" />
              <circle cx="61.6" cy="43" r="3.4" fill="#2a1a10" />
              <circle cx="40.6" cy="41.4" r="1.2" fill="#fff" />
              <circle cx="62.6" cy="41.4" r="1.2" fill="#fff" />
            </g>
          </g>
          <path className="vt-happy" d="M33 44 Q39 36 45 44 M55 44 Q61 36 67 44" fill="none" stroke="#2a1a10" strokeWidth="2.6" strokeLinecap="round" />
          <path className="vt-brow" d="M33 31 Q39 27 45 30 M55 30 Q61 27 67 31" fill="none" stroke="var(--hair)" strokeWidth="2.2" strokeLinecap="round" />
          <path className="vt-smile" d="M41 56 Q50 63 59 56" fill="none" stroke="#8a4a3a" strokeWidth="2.2" strokeLinecap="round" />
          <path className="vt-grin" d="M40 55 Q50 70 60 55Z" fill="#8a2f2f" />
        </svg>
      </div>
    </div>
  );
}
