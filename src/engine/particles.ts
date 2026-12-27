import type { Doodle } from '../understanding/types';
import { doodleBitmap, glyphBitmap, spriteBitmap } from './sprites';

/**
 * One canvas for everything that floats. Emitters are plain data; a mode is a small physics recipe.
 * When the mood changes, the old layer stops emitting and its particles fade in half a second, so
 * nothing piles up however fast someone types.
 */
export type Mode = 'rise' | 'fall' | 'drift' | 'burst' | 'twinkle' | 'rain' | 'snow' | 'chaos' | 'letters' | 'wander' | 'cross' | 'comet' | 'balloon' | 'bounce' | 'ring' | 'roll' | 'tomouth';
export type Origin = 'bubble' | 'nim' | 'bottom' | 'all';
export interface Emitter { s: string | string[]; mode: Mode; from?: Origin; rate: number; burst?: number; max: number; size: [number, number]; collide?: 'splash' | 'stick' }
export interface Box { x: number; y: number; w: number; h: number }

interface P {
  img: HTMLCanvasElement | null; mode: Mode; x: number; y: number; vx: number; vy: number; ax: number; ay: number; drag: number;
  sway: number; freq: number; seed: number; rot: number; spin: number; size: number; grow: number; age: number; life: number; alpha: number;
  color?: string; flat?: boolean; collide?: 'splash' | 'stick'; stuck?: number; hx?: number; hy?: number; target?: boolean;
}
interface Layer { fx: Emitter[]; carry: number[]; live: P[][]; age: number; ending: number; power: number; text: string; color: string; doodle?: HTMLCanvasElement }

const R = (a: number, b: number) => a + Math.random() * (b - a);
const CONFETTI = ['#ff4f7e', '#ffc92e', '#38b6ff', '#38d6b0', '#8b5cf0', '#ff7a3c'];
const MAX_TOTAL = 240;

export class ParticleEngine {
  private g: CanvasRenderingContext2D;
  private layers: Layer[] = [];
  private extras: P[] = [];
  private raf = 0; private last = 0; private w = 1; private h = 1; private slow = 0; private quality = 1;
  private pointer = { x: -9999, y: -9999, vx: 0, vy: 0 };
  private boxes: Box[] = []; private boxAge = 9;
  constructor(private canvas: HTMLCanvasElement, private surfaces: () => Box[], private anchor: (o: Origin) => Box | null, private still: () => boolean) {
    this.g = canvas.getContext('2d')!;
    this.resize();
  }
  resize = () => {
    const r = this.canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.canvas.width = this.w * d; this.canvas.height = this.h * d;
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.wake();
  };
  point(x: number, y: number) { const p = this.pointer; p.vx = x - p.x; p.vy = y - p.y; p.x = x; p.y = y; }
  get count() { return this.extras.length + this.layers.reduce((n, l) => n + l.live.reduce((a, b) => a + b.length, 0), 0); }

  fire(fx: Emitter[], opts: { power: number; text?: string; color?: string; doodle?: Doodle }) {
    this.clear();
    const layer: Layer = { fx, carry: fx.map(() => 0), live: fx.map(() => []), age: 0, ending: 0, power: opts.power, text: opts.text ?? '', color: opts.color ?? '#fff', doodle: opts.doodle && doodleBitmap(opts.doodle) };
    this.layers.push(layer);
    this.boxAge = 9;
    if (this.still()) { // Reduced motion: a few quiet, unmoving drawings instead.
      fx.forEach((e, i) => { if (e.mode !== 'rain') for (let k = 0; k < 3; k++) { const p = this.make(e, layer); Object.assign(p, { x: R(this.w * .04, this.w * .96), y: R(20, this.h * .3), vx: 0, vy: 0, ax: 0, ay: 0, sway: 0, spin: 0, grow: 0, life: 7, mode: 'twinkle', collide: undefined }); layer.live[i].push(p); } });
    } else fx.forEach((e, i) => { for (let k = 0, n = Math.round((e.burst ?? 0) * (.5 + opts.power * .7) * this.quality); k < n; k++) layer.live[i].push(this.make(e, layer, k)); });
    this.wake();
  }
  clear() { for (const l of this.layers) l.ending ||= .001; }
  /** A small one-off puff, for taps and reactions. */
  puff(sprite: string, x: number, y: number, n = 9) {
    if (this.still()) return;
    for (let i = 0; i < n && this.extras.length < 60; i++) { const a = R(0, Math.PI * 2), v = R(60, 230); this.extras.push(this.base({ img: spriteBitmap(sprite), mode: 'burst', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, ay: 420, drag: 1.4, spin: R(-4, 4), size: R(14, 28), life: R(.7, 1.2) })); }
    this.wake();
  }
  destroy() { cancelAnimationFrame(this.raf); this.raf = 0; this.layers = []; this.extras = []; }

  private base(p: Partial<P>): P { return { img: null, mode: 'rise', x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, drag: 0, sway: 0, freq: 1, seed: R(0, 9), rot: 0, spin: 0, size: 20, grow: 0, age: 0, life: 4, alpha: 1, ...p }; }

  private make(e: Emitter, l: Layer, k = 0): P {
    const { w, h } = this, size = R(...e.size), name = Array.isArray(e.s) ? e.s[Math.floor(Math.random() * e.s.length)] : e.s;
    const box = this.anchor(e.from ?? 'all') ?? { x: 0, y: 0, w, h };
    const x = box.x + R(0, box.w), y = box.y + R(0, box.h);
    const confetti = name === 'confetti';
    const img = confetti || name === 'rain' || name === 'letters' ? null : name === 'doodle' && l.doodle ? l.doodle : spriteBitmap(name);
    const b = (p: Partial<P>) => this.base({ img, mode: e.mode, size, collide: e.collide, ...(confetti ? { color: CONFETTI[Math.floor(R(0, 6))], flat: Math.random() < .3 } : {}), ...p });
    switch (e.mode) {
      case 'rise': return b({ x: e.from === 'nim' ? box.x + box.w * R(.5, .85) : x, y: e.from === 'nim' ? box.y + box.h * R(.1, .35) : e.from === 'bottom' ? h + 20 : y, vy: -R(34, 90) * (e.from === 'bottom' ? 2 : 1), vx: e.from === 'nim' ? R(6, 24) : R(-14, 14), sway: R(10, 26), freq: R(.7, 1.5), rot: R(-.25, .25), grow: e.from === 'nim' ? .16 : 0, life: R(3, 5.5), alpha: name === 'haze' ? .7 : 1 });
      case 'fall': return b({ x: R(-20, w), y: -40, vy: R(50, 110), vx: R(4, 30), sway: R(16, 40), freq: R(.6, 1.2), spin: R(-1.6, 1.6), rot: R(0, 6), life: 14 });
      case 'snow': return b({ x: R(-60, w), y: -20, vy: R(34, 80) * (.5 + size / 22), vx: R(4, 26), sway: R(10, 34), freq: R(.4, 1), spin: R(-.8, .8), life: 20, alpha: .95 });
      case 'rain': return b({ x: R(-60, w + 30), y: -30, vy: R(620, 880), vx: -70, life: 3, alpha: R(.35, .75) });
      case 'drift': return b({ x: e.from === 'bubble' ? x : -30, y: e.from === 'bubble' ? y : R(h * .05, h * .8), vx: e.from === 'bubble' ? -R(40, 90) : R(24, 60), vy: e.from === 'bubble' ? -R(20, 60) : R(-6, 8), sway: R(12, 34), freq: R(.4, 1), spin: name === 'paperplane' ? 0 : R(-.7, .7), rot: name === 'paperplane' ? -1.1 : R(-.5, .5), life: R(7, 12) });
      case 'burst': { const a = R(-Math.PI * .95, -Math.PI * .05), v = R(180, 720) * (.7 + l.power * .5); return b({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 560, drag: 1.5, spin: R(-8, 8), rot: R(0, 6), sway: 14, freq: R(1, 2.4), life: R(3.4, 6) }); }
      case 'bounce': return b({ x, y: y - 20, vx: R(-150, 60), vy: -R(260, 560), ay: 900, spin: R(-3, 3), life: R(3, 4.6) });
      case 'twinkle': return b({ x: R(0, w), y: R(0, h * .72), vx: 0, life: R(1.6, 4), spin: R(-.3, .3) });
      case 'comet': return b({ x: R(-100, w * .4), y: R(0, h * .25), vx: R(480, 680), vy: R(130, 210), rot: .28, life: 1.6 });
      case 'cross': return b({ x: -50, y: R(h * .06, h * .4), vx: R(60, 120), sway: 16, freq: 1.2, life: 16 });
      case 'balloon': return b({ x: R(20, w - 20), y: h + 70, vy: -R(60, 120), sway: R(16, 34), freq: R(.5, .9), life: 18 });
      case 'roll': return b({ x: -60, y: h - size * .55 - 8, vx: R(70, 110), spin: 3, life: 20 });
      case 'ring': return b({ x: box.x + box.w / 2, y: box.y + box.h / 2, life: .9 + k * .28, grow: 4.5 + k, alpha: .8 });
      case 'wander': return b({ x: e.from === 'nim' ? box.x + box.w * R(.1, .9) : R(0, w), y: e.from === 'nim' ? box.y + R(-30, 60) : R(h * .08, h * .85), vx: R(-34, 34), vy: e.from === 'nim' ? -R(14, 40) : R(-24, 24), sway: R(16, 40), freq: R(.4, 1.1), life: R(6, 10), rot: R(-.3, .3) });
      case 'chaos': return b({ x: R(0, w), y: R(0, h), hx: w * ((k % 7) + .5) / 7, hy: h * (.14 + .13 * Math.floor(k / 7)), vx: R(-240, 240), vy: R(-240, 240), spin: R(-7, 7), life: 11 });
      case 'tomouth': { const left = Math.random() < .5; return b({ x: left ? -40 : w * R(.2, .8), y: left ? R(h * .1, h * .6) : -40, vx: 0, vy: 0, target: true, spin: R(-1.6, 1.6), life: 3.6 }); }
      case 'letters': { const cs = [...l.text].filter(c => /[\p{L}\p{N}\p{Extended_Pictographic}?!&]/u.test(c)); const c = cs[k % Math.max(1, cs.length)] ?? '?'; const a = R(-Math.PI, 0); return b({ img: glyphBitmap(c, l.color), x: box.x + box.w * ((k % Math.max(1, cs.length)) + .5) / Math.max(1, cs.length), y: box.y + box.h / 2, vx: Math.cos(a) * R(20, 130), vy: -R(50, 170), drag: .55, sway: R(14, 36), freq: R(.4, 1.1), spin: R(-1.3, 1.3), life: R(4.5, 8) }); }
    }
  }

  private wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }

  private step(p: P, dt: number): boolean {
    p.age += dt;
    if (p.age > p.life) return false;
    if (p.stuck !== undefined) { p.stuck += dt; return p.stuck < 3.4; }
    if (p.mode === 'chaos') { // Noise first, then every scrap finds its place in a tidy row.
      const calm = Math.min(1, Math.max(0, (p.age - 2.2) / 3.4)), e = calm * calm * (3 - 2 * calm);
      p.vx += R(-1500, 1500) * dt * (1 - e); p.vy += R(-1500, 1500) * dt * (1 - e);
      p.vx += (p.hx! - p.x) * 7 * e * dt - p.vx * (1 + 3.4 * e) * dt; p.vy += (p.hy! - p.y) * 7 * e * dt - p.vy * (1 + 3.4 * e) * dt;
      if (p.x < 0 || p.x > this.w) p.vx *= -1; if (p.y < 0 || p.y > this.h) p.vy *= -1;
      p.x = Math.max(0, Math.min(this.w, p.x)); p.y = Math.max(0, Math.min(this.h, p.y));
      p.spin *= 1 - 1.4 * e * dt; p.rot += p.spin * dt; if (e > .5) p.rot *= 1 - 3 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; return true;
    }
    if (p.target) { // Food flies to Nim's mouth and is eaten.
      const m = this.anchor('nim'); if (!m) return false;
      const t = p.age / p.life, tx = m.x + m.w * .5, ty = m.y + m.h * .52, k = 2.4 * t * t * 3 * dt;
      p.x += (tx - p.x) * k + Math.sin(p.age * 3 + p.seed) * .8; p.y += (ty - p.y) * k + Math.cos(p.age * 2.4 + p.seed) * .8 + (1 - t) * 34 * dt; p.x += (1 - t) * 40 * dt; p.rot += p.spin * dt;
      if (Math.hypot(tx - p.x, ty - p.y) < 26) { for (let i = 0; i < 3; i++) this.extras.push(this.base({ img: spriteBitmap('cookie'), mode: 'burst', x: tx, y: ty, vx: R(-120, 120), vy: -R(60, 200), ay: 700, size: R(4, 8), life: .6 })); return false; }
      return true;
    }
    p.vx += p.ax * dt; p.vy += p.ay * dt;
    if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; if (p.vy < 0 || p.mode !== 'burst') p.vy *= f; else p.vy = Math.min(p.vy, 210); }
    // The cursor stirs the air.
    const dx = p.x - this.pointer.x, dy = p.y - this.pointer.y, d2 = dx * dx + dy * dy;
    if (d2 < 8100 && p.mode !== 'rain') { const f = (1 - Math.sqrt(d2) / 90) * 380 * dt, d = Math.sqrt(d2) || 1; p.x += dx / d * f; p.y += dy / d * f; }
    const oy = p.y;
    p.x += p.vx * dt + Math.cos(p.age * p.freq * 3 + p.seed) * p.sway * dt; p.y += p.vy * dt; p.rot += p.spin * dt; p.size += p.size * p.grow * dt;
    if (p.mode === 'bounce' && p.y > this.h - 20) { p.y = this.h - 20; p.vy *= -.62; }
    if (p.collide && p.vy > 0) for (const b of this.boxes) if (oy <= b.y + 3 && p.y >= b.y && p.x > b.x + 6 && p.x < b.x + b.w - 6) {
      if (p.collide === 'stick') { if (Math.random() < .7) { p.y = b.y + 1; p.stuck = 0; } else p.collide = undefined; return true; }
      if (this.extras.length < 70) for (let i = 0; i < 2; i++) this.extras.push(this.base({ mode: 'rain', x: p.x, y: b.y, vx: R(-70, 70), vy: -R(40, 130), ay: 600, size: 3, life: .34, alpha: .8, flat: true }));
      return false;
    }
    return p.y < this.h + 120 && p.y > -140 && p.x < this.w + 140 && p.x > -140;
  }

  private draw(p: P, fade: number) {
    const g = this.g;
    let a = p.alpha * fade * Math.min(1, p.age * (p.mode === 'twinkle' ? 2 : 7)) * Math.min(1, (p.life - p.age) * (p.mode === 'ring' ? 1.2 : 2));
    if (p.stuck !== undefined) a *= Math.min(1, (3.4 - p.stuck) * 1.2);
    if (a <= .01) return;
    g.globalAlpha = a;
    if (p.mode === 'rain') {
      if (p.flat) { g.fillStyle = '#8cc4ea'; g.beginPath(); g.arc(p.x, p.y, 1.7, 0, 7); g.fill(); return; }
      g.strokeStyle = '#7db4da'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.size * .1, p.y - p.size); g.stroke(); return;
    }
    let { size } = p, flip = 1;
    if (p.mode === 'twinkle' && !this.still()) size *= .6 + .4 * Math.abs(Math.sin(p.age * 2 + p.seed));
    const img = p.img;
    g.save(); g.translate(p.x, p.y); g.rotate(p.mode === 'balloon' || p.mode === 'cross' ? Math.sin(p.age * 1.4 + p.seed) * .1 : p.rot);
    if (p.mode === 'cross') flip = .55 + .45 * Math.abs(Math.sin(p.age * 7));
    if (p.color) { g.scale(1, p.stuck === undefined ? Math.cos(p.age * 6 + p.seed) : .5); g.fillStyle = p.color; if (p.flat) { g.beginPath(); g.arc(0, 0, size * .36, 0, 7); g.fill(); } else g.fillRect(-size * .3, -size * .5, size * .6, size); }
    else if (img) { if (img === spriteBitmap('butterfly')) g.scale(.35 + .65 * Math.abs(Math.sin(p.age * 8 + p.seed)), 1); g.scale(1, flip); g.drawImage(img, -size / 2, -size / 2, size, size); }
    g.restore();
  }

  private tick = (now: number) => {
    const raw = (now - this.last) / 1000, dt = Math.min(.034, raw); this.last = now;
    // If frames run long, spawn less.
    this.slow = this.slow * .95 + (raw > .03 ? .05 : 0); this.quality = this.slow > .5 ? .45 : 1;
    this.boxAge += dt; if (this.boxAge > .3) { this.boxes = this.surfaces(); this.boxAge = 0; }
    this.g.clearRect(0, 0, this.w, this.h);
    let total = this.count;
    for (const l of this.layers) {
      l.age += dt;
      if (l.ending) l.ending += dt;
      const fade = l.ending ? Math.max(0, 1 - l.ending / .55) : 1;
      // A strong first act, then a light trickle so the room keeps its weather.
      const flow = (l.age < 8 ? 1 : .35) * (.55 + l.power * .6) * this.quality;
      l.fx.forEach((e, i) => {
        if (!l.ending && e.rate && !this.still()) {
          l.carry[i] += e.rate * flow * dt;
          while (l.carry[i] >= 1) { l.carry[i]--; if (l.live[i].length < e.max && total < MAX_TOTAL) { l.live[i].push(this.make(e, l)); total++; } }
        }
        l.live[i] = l.live[i].filter(p => this.step(p, dt));
        for (const p of l.live[i]) this.draw(p, fade);
      });
    }
    this.layers = this.layers.filter(l => !l.ending || l.ending < .55);
    this.extras = this.extras.filter(p => this.step(p, dt));
    for (const p of this.extras) this.draw(p, 1);
    this.g.globalAlpha = 1;
    const busy = this.extras.length || this.layers.some(l => l.ending || l.live.some(a => a.length) || l.fx.some(e => e.rate && !this.still()));
    this.raf = busy ? requestAnimationFrame(this.tick) : 0;
  };
}
