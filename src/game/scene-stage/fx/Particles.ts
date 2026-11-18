// Light canvas 2D layer: dust motes, stars, glints, a sparkle burst for a right answer and rising fireflies for a gentle miss.
// One canvas, device pixel ratio capped at 2, at most 150 particles. Nothing flashes: alpha follows smooth curves of 1 s or more.
export type FxKind = 'dust' | 'stars' | 'glint' | 'sparkle';
type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; hue: number; kind: 'mote' | 'star' | 'glint' | 'spark' | 'fly'; phase: number };

export const MAX_PARTICLES = 150;

/** The canvas light layer: ambient motes, a sparkle burst and rising fireflies, capped at MAX_PARTICLES. */
export class Particles {
  private ps: P[] = [];
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private seed = 7;
  constructor(private canvas: HTMLCanvasElement, private fx: readonly FxKind[]) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.ambient();
  }
  /** Small deterministic generator so review frames are repeatable. */
  private rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  private add(p: P) {
    if (this.ps.length < MAX_PARTICLES) this.ps.push(p);
  }
  private ambient() {
    const star = this.fx.includes('stars');
    const n = star ? 36 : this.fx.includes('dust') ? 22 : 10;
    for (let i = 0; i < n; i++) {
      this.add({
        x: this.rnd() * this.w,
        y: this.rnd() * this.h,
        vx: star ? 0 : (this.rnd() - 0.3) * 5,
        vy: star ? 0 : -1 - this.rnd() * 4,
        life: this.rnd() * 8,
        max: 8 + this.rnd() * 6,
        r: star ? 0.6 + this.rnd() * 1.3 : 1 + this.rnd() * 2.2,
        hue: star ? 210 : 42,
        kind: star ? 'star' : 'mote',
        phase: this.rnd() * 6.28,
      });
    }
    if (this.fx.includes('glint')) {
      for (let i = 0; i < 4; i++) this.add({ x: this.rnd() * this.w, y: this.rnd() * this.h * 0.7, vx: 0, vy: 0, life: this.rnd() * 6, max: 6, r: 5 + this.rnd() * 4, hue: 48, kind: 'glint', phase: 0 });
    }
  }
  /** Warm sparkles rising from a point given as fractions of the stage (right answer). Each lives about 1.5 s with a smooth fade. */
  burst(cx: number, cy: number, n = 30) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (this.rnd() - 0.5) * 2.4;
      const s = 40 + this.rnd() * 90;
      this.add({ x: cx * this.w, y: cy * this.h, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 1.4 + this.rnd() * 0.8, r: 1.6 + this.rnd() * 2.4, hue: 38 + this.rnd() * 20, kind: 'spark', phase: this.rnd() * 6.28 });
    }
  }
  /** Slow fireflies drifting up (gentle miss): calm, few, no sparkle. */
  fireflies(cx: number, cy: number, n = 10) {
    for (let i = 0; i < n; i++) this.add({ x: cx * this.w + (this.rnd() - 0.5) * 80, y: cy * this.h, vx: (this.rnd() - 0.5) * 10, vy: -8 - this.rnd() * 10, life: 0, max: 2.6 + this.rnd(), r: 1.8 + this.rnd() * 1.6, hue: 190, kind: 'fly', phase: this.rnd() * 6.28 });
  }
  get count() {
    return this.ps.length;
  }
  tick(dtMs: number) {
    const dt = dtMs / 1000;
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    c.globalCompositeOperation = 'lighter';
    const next: P[] = [];
    for (const p of this.ps) {
      p.life += dt;
      const temp = p.kind === 'spark' || p.kind === 'fly';
      if (temp && p.life >= p.max) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'spark') {
        p.vy += 60 * dt; // soft gravity: they arc back down
        p.vx *= 1 - 0.8 * dt;
      }
      if (!temp) {
        // ambient wraps around so the layer never runs dry
        if (p.y < -6) p.y = this.h + 6;
        if (p.x > this.w + 6) p.x = -6;
        if (p.x < -6) p.x = this.w + 6;
      }
      if (p.kind === 'glint') {
        const k = Math.max(0, Math.sin((p.life / p.max) * Math.PI * 2));
        if (k > 0.02) this.glint(c, p, k * 0.7);
      } else {
        const t = temp ? p.life / p.max : (Math.sin(p.life * 0.9 + p.phase) + 1) / 2;
        const a = temp ? Math.sin(Math.PI * t) : 0.25 + 0.55 * t; // sine in, sine out: nothing pops
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `hsla(${p.hue},95%,80%,${a})`);
        g.addColorStop(1, `hsla(${p.hue},95%,70%,0)`);
        c.fillStyle = g;
        c.beginPath();
        c.arc(p.x, p.y, p.r * 3, 0, 6.2832);
        c.fill();
      }
      next.push(p);
    }
    this.ps = next;
    c.globalCompositeOperation = 'source-over';
  }
  private glint(c: CanvasRenderingContext2D, p: P, a: number) {
    c.strokeStyle = `hsla(${p.hue},100%,88%,${a})`;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(p.x - p.r, p.y);
    c.lineTo(p.x + p.r, p.y);
    c.moveTo(p.x, p.y - p.r);
    c.lineTo(p.x, p.y + p.r);
    c.stroke();
  }
  clear() {
    this.ps = [];
    this.ctx.clearRect(0, 0, this.w, this.h);
  }
}
