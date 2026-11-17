import type { CSSProperties, ReactNode } from 'react';

export const PERSPECTIVE = 900;

/**
 * One depth lane of the rig. `z` in px (negative is far): the lane is pushed back and scaled up by the same
 * factor so it keeps its on-screen size, and only parallax (camera drift, tilt) shows the depth.
 * `blur` draws one static soft focus (foreground or far backdrop). `lite={false}` drops the lane in the lite tier.
 */
export function Layer({ z, blur, lite = true, children, className }: { z: number; blur?: boolean; lite?: boolean; children: ReactNode; className?: string }) {
  const style = { '--z': `${z}px`, '--s': ((PERSPECTIVE - z) / PERSPECTIVE).toFixed(4) } as CSSProperties;
  return (
    <div aria-hidden className={`nx-layer ${className ?? ''}`} style={style} data-blur={blur ? '1' : undefined} data-lite={lite ? undefined : '0'}>
      {children}
    </div>
  );
}
