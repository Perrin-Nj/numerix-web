// Language kit, part 2: canvas textures with real letters. The font stack renders accents (é è ê à ç) in every browser the stage runs on.
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Ctx } from '../../../gl3d/engine';

export const FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, system-ui, sans-serif';

/** A rounded card face with centred text, shrunk to fit its width. w and h are texture pixels. */
export function faceTexture(c: Ctx, text: string, o: { w?: number; h?: number; bg?: string; fg?: string; border?: string; size?: number } = {}) {
  const w = o.w ?? 256;
  const h = o.h ?? 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d')!;
  g.fillStyle = o.bg ?? '#fff7e0';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = o.border ?? 'rgba(60,40,70,0.55)';
  g.lineWidth = Math.round(h * 0.035);
  g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
  let size = o.size ?? Math.round(h * 0.7);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `bold ${size}px ${FONT}`;
  const wide = g.measureText(text).width;
  if (wide > w * 0.88) {
    size = Math.floor((size * w * 0.88) / wide);
    g.font = `bold ${size}px ${FONT}`;
  }
  g.fillStyle = o.fg ?? '#2d2140';
  g.fillText(text, w / 2, h / 2 + size * 0.04, w);
  const t = c.own(new CanvasTexture(cv));
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
