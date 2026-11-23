// Fuel and water in litres as real glass tanks: add and sub (the level moves), steps (down then up), two (two tanks poured into a third), cmp (two tanks and their gap).
import { BoxGeometry, type Group, Mesh } from 'three';
import type { Ctx } from '../engine';
import { PAL, colour, ease, plate, pop, sparkles } from '../kit';
import type { BayPlan } from '../plan';
import { tankKit } from './bay';

export function gauge(c: Ctx, p: Extract<BayPlan, { kind: 'gauge' }>) {
  const mk = tankKit(c);
  const sp = sparkles(c);
  const { a, b, cap } = p;
  const two = p.mode === 'two' || p.mode === 'cmp';
  const t1 = mk(PAL.amber);
  const t2 = two ? mk(PAL.teal) : null;
  const t3 = p.mode === 'two' && p.end !== null ? mk(PAL.gold) : null;
  const px = p.mode === 'two' ? [-4.6, -1.6, 3.4] : p.mode === 'cmp' ? [-2.4, 2.4, 0] : [0, 0, 0];
  t1.g.position.x = px[0]!;
  if (t2) t2.g.position.x = px[1]!;
  if (t3) t3.g.position.x = px[2]!;
  const hose = new Mesh(c.own(new BoxGeometry(0.16, 0.16, 1)), colour(c, p.mode === 'add' ? PAL.teal : PAL.red, { emissive: 0.5 }));
  c.root.add(hose);
  plate(c, `${a} L`, 'q', px[0]!, 5.2, 0.8);
  if (two) plate(c, `${b} L`, 'q', px[1]!, 5.2, 0.8);
  else plate(c, `${p.mode === 'add' ? '+' : '−'} ${b} L`, p.mode === 'add' ? 'q' : 'out', 3.4, 3.4, 1.2, 0.9);
  if (p.mode === 'steps') plate(c, `+ ${p.c} L`, 'q', 3.4, 2.1, 1.2, 0.9);
  const endTag = p.label ? plate(c, p.label, 'win', p.mode === 'two' ? px[2]! : p.mode === 'cmp' ? 0 : px[0]!, p.mode === 'two' ? 5.6 : p.mode === 'cmp' ? 6.2 : 6.4, 0.8, 1.2) : null;
  let fired = false;
  c.tick((anim) => {
    const big = two ? 1 : 1.3;
    const grow = (g: Group, k: number) => g.scale.setScalar(Math.max(pop((anim.enter * 2 - 0.2 - k * 0.2) / 0.7), 0.001) * big);
    grow(t1.g, 0);
    if (t2) grow(t2.g, 1);
    const f = ease(anim.e * 1.4 - 0.25);
    const fill = ease(anim.enter * 2 - 0.5);
    let lvl1 = a / cap;
    if (!two) {
      const end = p.end ?? a;
      const mid = p.mode === 'steps' ? a - b : end;
      const v = p.mode === 'steps' ? (f < 0.5 ? a + (mid - a) * ease(f * 2) : mid + (end - mid) * ease(f * 2 - 1)) : a + (end - a) * f;
      lvl1 = v / cap;
      hose.visible = p.end !== null && f > 0.02 && f < 0.98; // the hose glows while the level moves
      hose.position.set(2.0, 3.6 - lvl1 * 1.5, 0.8);
      hose.scale.z = 2.2;
      hose.rotation.y = Math.PI / 2;
    } else hose.visible = false;
    t1.l.scale.y = Math.max(0.02, lvl1 * fill * 0.92);
    if (t2) t2.l.scale.y = Math.max(0.02, (b / cap) * fill * 0.92);
    if (t3 && p.end !== null) {
      t3.g.scale.setScalar(Math.max(pop(anim.e * 2.2 - 0.3), 0.001) * 1.2);
      t3.l.scale.y = Math.max(0.02, (p.end / (cap * 1.4)) * ease(anim.e * 1.4 - 0.45) * 0.92);
    }
    if (endTag) {
      const k = ease(anim.e * 2 - 0.6);
      endTag.scale.set(1.6 * 1.2 * k, 0.8 * 1.2 * k, 1);
    }
    if (!fired && anim.ok && anim.e > 0.8) {
      fired = true;
      sp.go(px[p.mode === 'two' ? 2 : 0]!, 4.4, 0.8);
    }
  });
}
