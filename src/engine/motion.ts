/**
 * How a message moves. Each entry has a body (the bubble) and letters (its type).
 * Built on the Web Animations API, so a performance can be replayed or cancelled at any time.
 */
type KF = Keyframe[];
interface Move { body: KF; ms: number; times?: number; ease?: string; letters?: KF; lms?: number; ltimes?: number; stagger?: number; random?: boolean }
const t = (transform: string, more: Keyframe = {}): Keyframe => ({ transform, ...more });
const shake = (n: number, a: number, fade = true): KF => Array.from({ length: n + 1 }, (_, i) => { const k = i === 0 || i === n ? 0 : a * (fade ? 1 - i / n * .6 : 1); return t(`translate(${(i % 2 ? 1 : -1) * k}px,${((i * 7) % 3 - 1) * k * .5}px) rotate(${(i % 2 ? 1 : -1) * k * .22}deg)`); });

export const MOVES = {
  still: { body: [{ opacity: .4 }, { opacity: 1 }], ms: 900 },
  pop: { body: [t('scale(1)'), t('scale(1.06)'), t('scale(1)')], ms: 420, letters: [t('translateY(0)'), t('translateY(-5px)'), t('none')], lms: 420, stagger: 22 },
  droop: { body: [t('none'), t('rotate(-1deg) translateY(1px)', { offset: .3 }), t('rotate(-4.5deg) translateY(7px) scaleY(.96)', { offset: .62 }), t('rotate(-3.4deg) translateY(5px) scaleY(.98)')], ms: 3600, ease: 'cubic-bezier(.5,0,.3,1)', letters: [t('none'), t('translateY(5px) rotate(7deg)'), t('translateY(3px) rotate(4deg)')], lms: 3000, stagger: 60 },
  breathe: { body: [t('scale(1)'), t('scale(1.035,1.06)'), t('scale(1)')], ms: 3600, times: 4, ease: 'ease-in-out', letters: [t('none'), t('translateY(-2.5px)'), t('none')], lms: 3600, ltimes: 3, stagger: 70 },
  bounce: { body: [t('none'), t('translateY(-17px) scale(.97,1.05)'), t('translateY(0) scale(1.05,.93)'), t('translateY(-8px)'), t('none')], ms: 780, times: 3, letters: [t('none'), t('translateY(-9px) rotate(-7deg)'), t('none')], lms: 520, ltimes: 3, stagger: 34 },
  launch: { body: [t('none'), t('scale(1.05,.9) translateY(4px)'), t('scale(.94,1.12) translateY(-30px)'), t('scale(1.05,.95)'), t('none')], ms: 760, times: 2, letters: [t('none'), t('translateY(-13px) scale(1.2)'), t('none')], lms: 440, ltimes: 3, stagger: 28 },
  heartbeat: { body: [t('scale(1)'), t('scale(1.09)', { offset: .14 }), t('scale(1.01)', { offset: .28 }), t('scale(1.07)', { offset: .42 }), t('scale(1)', { offset: .7 }), t('scale(1)')], ms: 1050, times: 5, letters: [t('none'), t('scale(1.14)'), t('none')], lms: 1050, ltimes: 4, stagger: 26 },
  reach: { body: [t('none'), t('translateX(-17px) rotate(-1.4deg)'), t('translateX(-6px)'), t('translateX(-13px) rotate(-.8deg)'), t('none')], ms: 5200, ease: 'ease-in-out', letters: [t('none'), t('translateX(-5px)', { opacity: .6 }), t('none')], lms: 2600, ltimes: 2, stagger: 45 },
  sink: { body: [t('none'), t('translateY(9px) scaleY(.96)'), t('translateY(6px)')], ms: 2600, ease: 'ease-in-out', letters: [t('none'), t('translateY(7px)'), t('translateY(2px)')], lms: 2200, stagger: 80, random: true },
  rage: { body: shake(16, 10), ms: 900, times: 2, ease: 'linear', letters: shake(8, 3.4, false), lms: 420, ltimes: 5, random: true },
  bitten: { body: [t('none'), t('translateX(7px) rotate(1.6deg)'), t('none'), t('translateX(5px) rotate(-1.2deg)'), t('none')], ms: 760, times: 3, letters: [t('none'), t('scale(1.12,.86)'), t('none')], lms: 380, ltimes: 5, stagger: 40 },
  slosh: { body: [t('none'), t('rotate(2.2deg)'), t('rotate(-1.8deg)'), t('rotate(1deg)'), t('none')], ms: 1900, ease: 'ease-in-out', letters: [t('none'), t('translateY(-4px)'), t('translateY(2px)'), t('none')], lms: 1500, stagger: 55 },
  yawn: { body: [t('none'), t('scale(1.1,.9)'), t('scale(1.12,.88)'), t('none')], ms: 4200, ease: 'ease-in-out', letters: [t('none'), t('scaleX(1.3)'), t('none')], lms: 3400, stagger: 70 },
  patter: { body: [t('none'), t('translateY(2px)'), t('none'), t('translateY(1.4px)'), t('none')], ms: 460, times: 7, letters: [t('none'), t('translateY(4px)'), t('none')], lms: 300, ltimes: 6, random: true },
  rise: { body: [t('translateY(22px)', { opacity: .4 }), t('translateY(-3px)', { opacity: 1 }), t('none')], ms: 2000, ease: 'cubic-bezier(.2,.8,.2,1)', letters: [t('translateY(16px)', { opacity: 0 }), t('none', { opacity: 1 })], lms: 900, stagger: 70 },
  dim: { body: [{ filter: 'brightness(1.5)' }, { filter: 'brightness(.72)', offset: .7 }, { filter: 'brightness(1)' }], ms: 4200, letters: [{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }], lms: 2600, stagger: 80 },
  settle: { body: [...shake(10, 7).slice(0, -1).map((k, i) => ({ ...k, offset: i * .045 })), t('none', { offset: .55 }), t('scale(1.03)', { offset: .78 }), t('none')], ms: 5200, ease: 'ease-in-out', letters: [t('translate(9px,-13px) rotate(50deg)'), t('translate(-8px,10px) rotate(-40deg)'), t('translate(6px,5px) rotate(20deg)'), t('none')], lms: 3000, stagger: 24, random: true },
  giggle: { body: [t('none'), t('translateY(-6px) rotate(-2.4deg)'), t('translateY(0) rotate(2.4deg)'), t('none')], ms: 260, times: 10, letters: [t('none'), t('translateY(-8px) rotate(10deg)'), t('none')], lms: 260, ltimes: 8, stagger: 30 },
  tilt: { body: [t('none'), t('rotate(5deg)'), t('rotate(4deg)'), t('rotate(-3deg)'), t('none')], ms: 3200, ease: 'ease-in-out', letters: [t('none'), t('rotate(22deg)'), t('rotate(-16deg)'), t('none')], lms: 2000, stagger: 70, random: true },
  shiver: { body: shake(24, 2.8, false), ms: 760, times: 5, ease: 'linear', letters: shake(8, 1.4, false), lms: 210, ltimes: 16, random: true },
  melt: { body: [t('none'), t('scale(1.04,.93) translateY(6px)'), t('scale(1.03,.95) translateY(5px)')], ms: 3800, ease: 'ease-in', letters: [t('none'), t('translateY(9px) scaleY(1.45)'), t('translateY(3px) scaleY(1.1)')], lms: 3000, stagger: 60, random: true },
  recoil: { body: [t('none'), t('translateX(20px) scale(.86)'), t('translateX(16px) scale(.88)'), ...shake(6, 2, false).slice(1, -1).map(k => ({ transform: `translateX(12px) scale(.9) ${k.transform}` })), t('none')], ms: 2800, letters: shake(8, 1.8, false), lms: 260, ltimes: 9, random: true },
  startle: { body: [t('none'), t('scale(1.24)', { offset: .12 }), t('scale(.96)', { offset: .3 }), t('scale(1.05)', { offset: .5 }), t('none')], ms: 900, letters: [t('none'), t('translateY(-16px) scale(1.3)'), t('none')], lms: 500, stagger: 14 },
  float: { body: [t('none'), t('translateY(-7px)'), t('none')], ms: 2800, times: 3, ease: 'ease-in-out', letters: [t('none'), t('translateY(-4px) rotate(-3deg)'), t('none')], lms: 1800, ltimes: 2, stagger: 55 },
  wobble: { body: [t('none'), t('skewX(5deg)'), t('skewX(-5deg)'), t('skewX(3deg)'), t('none')], ms: 2800, ease: 'ease-in-out', letters: [t('none'), t('translateY(4px) rotate(-6deg)'), t('translateY(-3px) rotate(5deg)'), t('none')], lms: 2200, stagger: 60 },
  wave: { body: [t('none'), t('rotate(-1.8deg) translateY(-4px)'), t('none'), t('rotate(1.8deg) translateY(-4px)'), t('none')], ms: 960, times: 5, letters: [t('none'), t('translateY(-9px)'), t('none')], lms: 480, ltimes: 8, stagger: 60 },
  breeze: { body: [t('none'), t('skewX(-3deg)'), t('skewX(2deg)'), t('none')], ms: 2600, times: 2, ease: 'ease-in-out', letters: [t('none'), t('rotate(9deg) translateX(2px)'), t('rotate(-4deg)'), t('none')], lms: 1700, ltimes: 2, stagger: 45 },
  scatter: { body: [t('none'), t('scale(1.05)'), t('none')], ms: 700, letters: [t('none'), t('translateY(-20px) rotate(24deg)', { opacity: .25 }), t('none', { opacity: 1 })], lms: 900, stagger: 34 },
} satisfies Record<string, Move>;
export type MotionName = keyof typeof MOVES;

const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Perform a mood on a bubble. Returns a function that stops it cleanly. */
export function perform(name: MotionName, body: HTMLElement, letters: HTMLElement[], power: number): () => void {
  const m: Move = MOVES[name];
  const running: Animation[] = [];
  if (quiet()) return () => {};
  running.push(body.animate(m.body, { duration: m.ms * (name === 'rage' || name === 'bounce' ? 1.2 - power * .3 : 1), iterations: m.times ?? 1, easing: m.ease ?? 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }));
  if (m.letters) letters.forEach((el, i) => running.push(el.animate(m.letters!, { duration: m.lms, iterations: m.ltimes ?? 1, delay: m.random ? Math.random() * 320 : Math.min(1400, i * (m.stagger ?? 30)), easing: 'ease-in-out', fill: 'forwards' })));
  return () => running.forEach(a => a.cancel());
}
/** The same move, at low volume, for the header and the text field. */
export function nudge(name: MotionName, el: HTMLElement | null, amount = .5) {
  if (!el || quiet()) return;
  el.getAnimations().forEach(a => a.id === 'nudge' && a.cancel());
  const m: Move = MOVES[name];
  // A turn that suits a small bubble is far too much on something this wide.
  const k = Math.min(1, 110 / Math.max(110, el.offsetWidth));
  const soft = m.body.map(f => ({ ...f, transform: typeof f.transform === 'string' ? f.transform.replace(/(rotate|skewX)\((-?[\d.]+)deg\)/g, (_, n, v) => `${n}(${+v * k}deg)`) : 'none' }));
  el.animate(soft, { id: 'nudge', duration: m.ms, iterations: Math.min(2, m.times ?? 1), easing: m.ease ?? 'ease-out', composite: 'replace', iterationComposite: 'replace' } as KeyframeAnimationOptions).playbackRate = amount > .7 ? 1.1 : 1;
}
