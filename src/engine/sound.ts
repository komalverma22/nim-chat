import type { Mood } from './moods';
/** Every mood has a five-note-or-less signature, synthesised on the spot. */
let ctx: AudioContext | null = null;
let on = false;
export const setSound = (v: boolean) => { on = v; if (v) { ctx ??= new AudioContext(); void ctx.resume().catch(() => {}); } };
function note(midi: number, at: number, len: number, type: OscillatorType, gain: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  f.type = 'lowpass'; f.frequency.value = type === 'sine' ? 4000 : 1500;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + len);
  o.connect(f).connect(g).connect(ctx.destination); o.start(at); o.stop(at + len + .05);
}
let quietUntil = 0;
export function playMood(m: Mood, power: number) {
  if (!on || !ctx || ctx.currentTime < quietUntil) return;
  quietUntil = ctx.currentTime + .25;
  const t = ctx.currentTime + .02, g = (m.voice === 'square' || m.voice === 'sawtooth' ? .035 : .1) * (.6 + power * .5);
  m.notes.forEach((n, i) => note(n, t + i * m.pace, Math.max(.24, m.pace * 2.4), m.voice, g));
}
export const blip = (midi = 76) => { if (on && ctx) note(midi, ctx.currentTime, .09, 'sine', .05); };
