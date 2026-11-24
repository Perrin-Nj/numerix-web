// Solar wings of the station: rows of real panels on a mast (one instanced draw call). The reveal runs a light along the rows and shows the total.
import { BoxGeometry, CylinderGeometry, Group, Mesh } from 'three';
import type { Ctx } from '../engine';
import { tokenGeo } from '../geo';
import { colour, counted, ease, fit, mesh, plate, pop, solid, sparkles } from '../kit';
import type { BayPlan } from '../plan';

export function wing(c: Ctx, p: Extract<BayPlan, { kind: 'wing' }>) {
  const nW = p.dims.length;
  const slot = 10.4 / nW;
  const s = Math.min((slot - 1.2) / Math.max(...p.dims.map((d) => d.cols)), 4.4 / Math.max(...p.dims.map((d) => d.rows)), 1.1);
  const sp = sparkles(c);
  const panels = p.dims.map((d, w) => {
    const g = new Group();
    g.position.set(-5.2 + slot * (w + 0.5), 1.1 + (d.rows * s) / 2 + 0.4, 0.4);
    g.rotation.x = -0.18;
    c.root.add(g);
    const cx = -5.2 + slot * (w + 0.5);
    const inst = counted(c, new BoxGeometry(s * 0.92, s * 0.92, 0.1), colour(c, '#ffffff', { roughness: 0.3 }), d.rows * d.cols);
    inst.mesh.removeFromParent();
    g.add(inst.mesh);
    const mast = new Mesh(c.own(new CylinderGeometry(0.1, 0.14, d.rows * s / 2 + 1.2, 6)), colour(c, '#e8b04a'));
    mast.position.set(0, -(d.rows * s) / 2 - 0.5, -0.1);
    mast.castShadow = true;
    g.add(mast);
    g.add(plate(c, `${d.cols}`, 'n', 0, (d.rows * s) / 2 + 0.7, 0.3, 0.8));
    g.add(plate(c, `${d.rows}`, 'q', -(d.cols * s) / 2 - 0.9, 0, 0.3, 0.8));
    return { g, inst, d, cx };
  });
  if (p.sat) {
    const probe = mesh(c, tokenGeo('probe').scale(2, 2, 2), solid(c));
    probe.position.set(5.2, 4.6, 1.2);
    c.tick((a) => (probe.position.y = 4.6 + Math.sin(a.t * 1.4) * 0.15));
  }
  const base = mesh(c, new BoxGeometry(11, 0.2, 1.2), colour(c, '#5b4f78'), false);
  base.position.set(0, 0.1, 0.6);
  const totalTag = p.total !== null ? plate(c, `= ${p.total}`, 'win', 0, 0.3, 2.4, 1.6) : null; // in front of the array, under the columns' own numbers
  let fired = false;
  c.tick((a) => {
    panels.forEach(({ g, inst, d }, w) => {
      g.scale.setScalar(Math.max(pop((a.enter * 2 - 0.2 - w * 0.2) / 0.8), 0.001));
      for (let r = 0; r < d.rows; r++) {
        const lit = p.total !== null ? ease(a.e * 2.4 - r * 0.13) * (0.6 + 0.4 * Math.sin(a.t * 5 - r)) : 0;
        for (let q = 0; q < d.cols; q++) {
          const k = r * d.cols + q;
          const broken = p.broken > 0 && w === nW - 1 && d.rows * d.cols - k <= p.broken;
          inst.set(k, (q - (d.cols - 1) / 2) * s, ((d.rows - 1) / 2 - r) * s, 0, 1);
          if (broken) inst.tint(k, 0.25, 0.25, 0.3);
          else inst.tint(k, 0.25 + 0.75 * lit, 0.5 + 0.45 * lit, 1 - 0.4 * lit);
        }
      }
      inst.commit();
    });
    if (totalTag) {
      const k = ease(a.e * 2 - 0.9);
      fit(totalTag, 1.3 * k);
    }
    if (!fired && a.ok && p.total !== null && a.e > 0.85) {
      fired = true;
      sp.go(0, 5.2, 0.8);
    }
  });
}
