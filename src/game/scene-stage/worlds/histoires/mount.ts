// The histoires 3D scenes (one lazy chunk per world).
import { mountWith } from '../../gl3d/mount-core';
import { histScene } from './scene';

export const mountScene = mountWith((c, p) => {
  if (p.kind === 'hist') histScene(c, p);
});
