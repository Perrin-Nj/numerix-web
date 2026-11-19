import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Glyph, GlyphDefs } from '../../kit/glyphs';

/**
 * Echecs-only counted objects (40x50 box, feet on y=48, tinted with --pb body, --pr light, --pa accent so no two are clones).
 * Each is drawn for the thing the story names: a chair is a chair, a van is a van, a ribbon is a ribbon. Shared pieces (pawn, rook, person, chair...)
 * come from the base kit. A name that is in neither list is refused by the router, never replaced by a stand-in.
 */
const B = 'var(--pb,#3a3a6e)';
const R = 'var(--pr,#9a9be0)';
const A = 'var(--pa,#ffb347)';
const SYMS: Record<string, ReactNode> = {
  van: (
    <symbol id="ec-van" viewBox="0 0 40 50">
      <rect x="2" y="20" width="26" height="22" rx="4" fill={B} />
      <path d="M28 26 H34 L38 32 V42 H28Z" fill={B} />
      <path d="M2 20 H28 V25 H2Z" fill={R} opacity=".35" />
      <rect x="5" y="23" width="6" height="6" rx="1.5" fill="#d7efff" /><rect x="13" y="23" width="6" height="6" rx="1.5" fill="#d7efff" /><rect x="21" y="23" width="5" height="6" rx="1.5" fill="#d7efff" />
      <path d="M30 28 H34 L36 32 H30Z" fill="#d7efff" />
      <rect x="2" y="36" width="36" height="3" fill={A} />
      <circle cx="10" cy="43" r="5" fill="#2b2b3a" /><circle cx="10" cy="43" r="2" fill="#c9ccd8" />
      <circle cx="31" cy="43" r="5" fill="#2b2b3a" /><circle cx="31" cy="43" r="2" fill="#c9ccd8" />
    </symbol>
  ),
  table: (
    <symbol id="ec-table" viewBox="0 0 40 50">
      <path d="M18 30 H22 L23 46 H17Z" fill="#6d4a33" /><ellipse cx="20" cy="47" rx="9" ry="2" fill="#6d4a33" />
      <ellipse cx="20" cy="29" rx="18" ry="8" fill={B} /><ellipse cx="20" cy="27.5" rx="18" ry="7" fill={R} opacity=".5" />
      <path d="M12 25 H20 V29 H12Z M20 29 H28 V33 H20Z" fill="#f1d9b5" /><path d="M20 25 H28 V29 H20Z M12 29 H20 V33 H12Z" fill="#b58863" />
      <circle cx="16" cy="22" r="2.4" fill={A} />
    </symbol>
  ),
  set: (
    <symbol id="ec-set" viewBox="0 0 40 50">
      <rect x="4" y="24" width="32" height="21" rx="3" fill="#8d5632" /><rect x="4" y="24" width="32" height="8" rx="3" fill="#b9774b" />
      <path d="M8 34 H16 V39 H8Z M16 39 H24 V44 H16Z M24 34 H32 V39 H24Z" fill="#f1d9b5" /><path d="M16 34 H24 V39 H16Z M8 39 H16 V44 H8Z M24 39 H32 V44 H24Z" fill="#5a3a24" />
      <circle cx="20" cy="16" r="5" fill={B} /><path d="M17 22 H23 L24 25 H16Z" fill={B} /><circle cx="20" cy="14.6" r="1" fill="#fff" />
    </symbol>
  ),
  pbox: (
    <symbol id="ec-pbox" viewBox="0 0 40 50">
      <circle cx="12" cy="18" r="4.4" fill={B} /><circle cx="22" cy="15" r="4.4" fill={R} /><circle cx="31" cy="18" r="4.4" fill={A} />
      <path d="M3 22 H37 L34 46 H6Z" fill="#b9774b" /><path d="M3 22 H37 L36.4 27 H3.6Z" fill="#d7955f" /><rect x="14" y="31" width="12" height="6" rx="2" fill="#f4e3c8" />
    </symbol>
  ),
  token: (
    <symbol id="ec-token" viewBox="0 0 40 50">
      <ellipse cx="20" cy="42" rx="13" ry="4" fill="#b8841f" /><rect x="7" y="34" width="26" height="8" fill="#d9a62e" /><ellipse cx="20" cy="34" rx="13" ry="5" fill="#ffd36b" />
      <ellipse cx="20" cy="34" rx="8.4" ry="3" fill="none" stroke="#e2a92c" strokeWidth="1.2" />
    </symbol>
  ),
  badge: (
    <symbol id="ec-badge" viewBox="0 0 40 50">
      <path d="M12 30 L8 48 L15 44 L18 48 L20 32Z M28 30 L32 48 L25 44 L22 48 L20 32Z" fill={A} />
      <circle cx="20" cy="22" r="14" fill={R} /><circle cx="20" cy="22" r="10.5" fill={B} /><circle cx="20" cy="22" r="10.5" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2" />
      <path d="M20 14 L22.4 19.6 L28 20 L23.8 23.8 L25 29.4 L20 26.4 L15 29.4 L16.2 23.8 L12 20 L17.6 19.6Z" fill="#fff" />
    </symbol>
  ),
  sticker: (
    <symbol id="ec-sticker" viewBox="0 0 40 50">
      <circle cx="20" cy="30" r="14" fill="#fff" /><circle cx="20" cy="30" r="12" fill={R} />
      <circle cx="20" cy="26" r="4.6" fill={B} /><path d="M14 38 Q20 29 26 38Z" fill={B} /><path d="M33 20 Q37 22 35 28Z" fill="#fff" opacity=".7" />
    </symbol>
  ),
  board: (
    <symbol id="ec-board" viewBox="0 0 40 50">
      <path d="M3 22 L37 22 L40 44 L0 44Z" fill="#5a3a24" /><path d="M6 25 L34 25 L36.4 41 L3.6 41Z" fill="#f1d9b5" />
      <path d="M13.6 25 H20.4 L20 33 H12.4Z M26.8 25 H33.4 L34.8 33 H27.6Z M6.8 33 H12.4 L11.6 41 H5.2Z M20 33 H27.6 L28.8 41 H19.6Z" fill="#b58863" />
      <circle cx="20" cy="17" r="5" fill={B} /><path d="M17 22 H23 L24 24 H16Z" fill={B} />
    </symbol>
  ),
  trophy: (
    <symbol id="ec-trophy" viewBox="0 0 40 50">
      <path d="M13 6 H27 V20 C27 26 24 29 20 29 C16 29 13 26 13 20Z" fill="#ffd36b" /><path d="M13 9 C5 9 5 20 14 21 M27 9 C35 9 35 20 26 21" fill="none" stroke="#e2a92c" strokeWidth="2.6" />
      <path d="M17 29 H23 L24 38 H16Z" fill="#e2a92c" /><rect x="10" y="38" width="20" height="8" rx="2" fill={B} /><rect x="14" y="41" width="12" height="2.6" rx="1" fill="#ffd36b" />
      <path d="M16 10 V20" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".6" />
    </symbol>
  ),
  die: (
    <symbol id="ec-die" viewBox="0 0 40 50">
      <path d="M20 12 L36 20 L20 28 L4 20Z" fill="#fffaf0" /><path d="M4 20 L20 28 V46 L4 38Z" fill="#e9dcc6" /><path d="M36 20 L20 28 V46 L36 38Z" fill="#d6c6aa" />
      <circle cx="20" cy="20" r="2" fill={B} />
      <circle cx="9" cy="30" r="1.8" fill={B} /><circle cx="15" cy="39" r="1.8" fill={B} />
      <circle cx="26" cy="33" r="1.8" fill={B} /><circle cx="31" cy="30" r="1.8" fill={B} /><circle cx="26" cy="41" r="1.8" fill={B} /><circle cx="31" cy="38" r="1.8" fill={B} />
    </symbol>
  ),
  ribbon: (
    <symbol id="ec-ribbon" viewBox="0 0 40 50">
      <ellipse cx="20" cy="40" rx="13" ry="5" fill={B} /><rect x="7" y="22" width="26" height="18" fill={B} /><rect x="7" y="22" width="26" height="18" fill={R} opacity=".28" />
      <ellipse cx="20" cy="22" rx="13" ry="5" fill={A} /><ellipse cx="20" cy="22" rx="5" ry="2" fill="#2b2b3a" />
      <path d="M33 38 C38 40 36 46 30 46 C26 46 26 44 24 45" fill="none" stroke={A} strokeWidth="3.4" strokeLinecap="round" />
    </symbol>
  ),
  rope: (
    <symbol id="ec-rope" viewBox="0 0 40 50">
      <ellipse cx="20" cy="40" rx="15" ry="6" fill="#8d6a3a" /><ellipse cx="20" cy="36" rx="15" ry="6" fill="#c9a064" />
      <ellipse cx="20" cy="36" rx="10" ry="3.8" fill="none" stroke="#8d6a3a" strokeWidth="1.8" /><ellipse cx="20" cy="36" rx="5" ry="1.8" fill="#8d6a3a" />
      <path d="M33 33 C38 28 36 22 30 24" fill="none" stroke="#c9a064" strokeWidth="3" strokeLinecap="round" />
    </symbol>
  ),
  baguette: (
    <symbol id="ec-baguette" viewBox="0 0 40 50">
      <rect x="2" y="22" width="36" height="10" rx="2.5" fill="#c9922b" /><rect x="2" y="22" width="36" height="4" rx="2" fill="#ffe08a" /><rect x="2" y="30" width="36" height="2" fill="#8f6616" />
      <circle cx="8" cy="27.6" r="1.4" fill="#fff3c4" /><circle cx="20" cy="27.6" r="1.4" fill="#fff3c4" /><circle cx="32" cy="27.6" r="1.4" fill="#fff3c4" />
    </symbol>
  ),
};
const OWN = Object.keys(SYMS);
export const isOwn = (g: string) => OWN.includes(g);
/** Names the echecs kit draws, own and shared. The router refuses any other object word. */
export const DRAWABLE = [...OWN, 'pawn', 'rook', 'knight', 'bishop', 'queen', 'king', 'person', 'chair', 'cell'] as const;

const TINTS: [string, string, string][] = [['#3a3a6e', '#9a9be0', '#ffb347'], ['#7a3a52', '#f0a0bb', '#ffd36b'], ['#2f5a63', '#82d6d9', '#ff8fa3'], ['#4b4f2e', '#cbd58a', '#7aa9ff'], ['#5b3f86', '#d3a2e8', '#59d0c4'], ['#8a4b27', '#f2c58c', '#8fe0b8']];

export function EcDefs({ names }: { names: readonly string[] }) {
  const own = [...new Set(names)].filter(isOwn);
  return (
    <>
      <GlyphDefs names={names.filter((n) => !isOwn(n))} />
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
        <defs>{own.map((n) => <Fragment key={n}>{SYMS[n]}</Fragment>)}</defs>
      </svg>
    </>
  );
}

/** One counted object; `i` picks its own tint (scarf, wood, ribbon colour) so a row of twelve is twelve characters. */
export function Ob({ g, i = 0 }: { g: string; i?: number }) {
  if (!isOwn(g)) return <Glyph g={g} i={i} />;
  const t = TINTS[i % TINTS.length]!;
  return (
    <svg viewBox="0 0 40 50" className="gl" style={{ '--pb': t[0], '--pr': t[1], '--pa': t[2] } as CSSProperties} aria-hidden>
      <use href={`#ec-${g}`} />
    </svg>
  );
}
