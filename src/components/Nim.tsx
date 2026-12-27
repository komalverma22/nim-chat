import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { MOODS, REST, type Gesture, type Pose, type Topper } from '../engine/moods';
import { SPRITES } from '../engine/sprites';
import type { MoodId } from '../understanding/types';

export function Sprite({ name, ...p }: { name: string } & React.SVGProps<SVGSVGElement>) {
  return <svg viewBox="-4 -4 72 72" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round" {...p}>{(SPRITES[name] ?? []).map(([d, fill, stroke, w], i) => <path key={i} d={d} fill={fill} fillRule="evenodd" stroke={stroke} strokeWidth={stroke ? w : undefined} />)}</svg>;
}

const S = Math.sin, wob = (t: number, f: number, p = 0) => S(t * f * Math.PI * 2 + p), pulse = (t: number, every: number, len: number) => { const k = (t % every) / len; return k < 1 ? S(k * Math.PI) : 0; };
/** Gestures add to the pose, so breathing never fights a mood change. */
const GESTURES: Record<Gesture, (t: number) => Partial<Pose>> = {
  breathe: t => ({ h: wob(t, .16) * 7, w: -wob(t, .16) * 5 }),
  doze: t => { const n = pulse(t, 5, 3.4); return { h: wob(t, .14) * 8, w: -wob(t, .14) * 6, rot: -n * 5, lean: -n * 10, mo: wob(t, .14) * 3 + 2 }; },
  yawn: t => { const y = pulse(t, 6, 2.6); return { mo: y * 44, mw: -y * 1, open: -y * .3, h: wob(t, .15) * 5 + y * 14, ba: -y * 5, by: -y * 7, tears: y * .4 }; },
  hop: t => { const k = Math.abs(wob(t, .95)); const land = Math.max(0, 1 - k * 3); return { y: -k * 34, h: k * 10 - land * 24, w: -k * 6 + land * 26, ly: wob(t, 1.9) * 13, ry: -wob(t, 1.9) * 13, rot: wob(t, .475) * 3 }; },
  beat: t => { const p = t % 1.05, b = Math.exp(-((p - .12) ** 2) * 130) + .7 * Math.exp(-((p - .4) ** 2) * 130); return { w: b * 17, h: b * 11, rot: wob(t, .2) * 2.6 }; },
  weep: t => ({ h: wob(t, .2) * 4 - pulse(t, 2.7, .5) * 9, w: pulse(t, 2.7, .5) * 6, rot: wob(t, .1) * 1.4 }),
  fume: t => ({ rot: wob(t, 9) * .9, w: wob(t, 1.4) * 9, h: wob(t, 1.4) * -5, lean: wob(t, 11) * 1.6, ly: wob(t, 4) * 8, ry: -wob(t, 4) * 8 }),
  chew: t => ({ mo: wob(t, 1.7) * 13, h: wob(t, 1.7) * 4, w: -wob(t, 1.7) * 4, ry: wob(t, .85) * 12, py: -2 + wob(t, .4) * 3, px: wob(t, .3) * 6 }),
  look: t => ({ px: wob(t, .11) * 9 + wob(t, .27) * 3, rot: wob(t, .1) * 2.6, h: wob(t, .15) * 5, lean: wob(t, .11) * 7 }),
  shiver: t => ({ lean: wob(t, 11) * 2.4, rot: wob(t, 13) * .8, mo: Math.abs(wob(t, 8)) * 4, w: wob(t, 12) * 2.4 }),
  melt: t => ({ sag: wob(t, .12) * 8, h: wob(t, .12) * -9, w: wob(t, .12) * 9, rx: wob(t, 1.6) * 13, rot: wob(t, .08) * 1.6 }),
  sway: t => ({ rot: wob(t, .2) * 4.4, lean: wob(t, .2) * 8, h: wob(t, .4) * 3 }),
  startle: t => { const k = Math.exp(-t * 1.6); return { y: -k * 56 * Math.abs(S(t * 6)), h: k * 30 + wob(t, .2) * 4, w: -k * 20, eye: k * .25 }; },
  giggle: t => ({ y: -Math.abs(wob(t, 2.3)) * 9, h: wob(t, 4.6) * 9, w: -wob(t, 4.6) * 9, rot: wob(t, .5) * 5, mo: wob(t, 4.6) * 5 }),
  wave: t => ({ rx: wob(t, 1.3) * 18, ry: Math.abs(wob(t, 1.3)) * 9, rot: wob(t, .3) * 2.6, h: wob(t, .2) * 5 }),
  fret: t => { const k = Math.max(.15, 1 - t / 8); return { lean: wob(t, 7) * 3 * k, px: wob(t, 1.1) * 12 * k, lx: wob(t, 3) * 5 * k, rx: -wob(t, 3) * 5 * k, eye: wob(t, 2) * .05 * k, h: wob(t, .16) * 7 * (1 - k) }; },
  dance: t => ({ rot: wob(t, .95) * 7, lean: wob(t, .95) * 13, y: -Math.abs(wob(t, .95)) * 13, h: Math.abs(wob(t, .95)) * -13 + 6, ly: wob(t, .95) * 24, ry: -wob(t, .95) * 24 }),
  sip: t => { const s = pulse(t, 4.6, 2); return { ry: -s * 26, rx: -s * 22, open: -s * .5, h: wob(t, .15) * 5, cheek: s * .3, mw: -s * 6 }; },
};

const bodyPath = (w: number, h: number, lean: number, sag: number) =>
  `M0 0C${-w * .36} 0 ${-w * .5 - sag} ${-h * .03} ${-w * .5 - sag * .5} ${-h * .3}C${-w * .5} ${-h * .74} ${lean - w * .33} ${-h} ${lean} ${-h}C${lean + w * .33} ${-h} ${w * .5} ${-h * .74} ${w * .5 + sag * .5} ${-h * .3}C${w * .5 + sag} ${-h * .03} ${w * .36} 0 0 0Z`;

const TOP: Record<Topper, React.ReactNode> = {
  none: null,
  sprout: <><path d="M0 6C-2-10 1-20 0-30" fill="none" stroke="#3f9a55" strokeWidth="8" strokeLinecap="round" /><path d="M0-28C-8-54-34-56-46-48C-40-28-18-20 0-28Z" fill="#62c36c" /><path d="M0-28C2-58 26-68 44-62C42-38 20-24 0-28Z" fill="#48ab5c" /></>,
  flower: <><path d="M0 6C-3-6 2-14 0-24" fill="none" stroke="#3f9a55" strokeWidth="8" strokeLinecap="round" />{[0, 72, 144, 216, 288].map(a => <circle key={a} cx={Math.sin(a * Math.PI / 180) * 17} cy={-42 - Math.cos(a * Math.PI / 180) * 17} r="13" fill="#fff" />)}<circle cy="-42" r="11" fill="#ffc92e" /></>,
  party: <g transform="rotate(8)"><path d="M-40 10L2-78L42 8Q0 22-40 10Z" fill="#8b5cf0" /><path d="M-29-13L24-29L32-11L-37 4ZM-16-41L10-59L16-45L-22-29Z" fill="#ffd23f" /><circle cx="2" cy="-80" r="12" fill="#ff4f7e" /></g>,
  beanie: <><path d="M-66 16C-66-48 66-48 66 16Z" fill="#e8483f" /><path d="M-40-26Q0-6 40-26" fill="none" stroke="#fff" strokeWidth="9" /><rect x="-74" y="4" width="148" height="25" rx="12.5" fill="#fff" /><circle cy="-42" r="17" fill="#fff" /></>,
  nightcap: <><path d="M-62 14C-52-54 20-70 76-26C92-12 98 14 96 34C84 8 66 4 62 14Z" fill="#5d57c9" /><path d="M-40-22L-28-32M-2-38L10-42M38-24L50-20M4-10L16-14" stroke="#ffe99a" strokeWidth="6" strokeLinecap="round" /><rect x="-70" y="4" width="140" height="22" rx="11" fill="#f4f1ff" /><circle cx="95" cy="40" r="14" fill="#f4f1ff" /></>,
  flame: <g className="flick"><path d="M0 20C-46 16-46-22-26-46C-24-28-12-34-10-78C16-62 14-40 24-54C46-26 44 16 0 20Z" fill="#ff7a1a" /><path d="M0 18C-24 14-22-10-8-28C-2-18 6-22 8-34C24-14 22 14 0 18Z" fill="#ffe04a" /></g>,
  crown: <path d="M-46 14L-54-38L-24-14L0-54L24-14L54-38L46 14Q0 26-46 14Z" fill="#ffd23f" stroke="#e0a100" strokeWidth="5" strokeLinejoin="round" />,
  phones: <><path d="M-96 74C-104-34 104-34 96 74" fill="none" stroke="#2b1640" strokeWidth="15" /><rect x="-118" y="52" width="36" height="62" rx="17" fill="#ff4f9a" /><rect x="82" y="52" width="36" height="62" rx="17" fill="#ff4f9a" /></>,
  icepack: <><path d="M-46 12C-62-8-40-36-14-34L-8-48H14L18-32C48-34 62-6 46 14Q0 28-46 12Z" fill="#6cc6ee" /><path d="M-28-8Q-20-22-6-20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><rect x="-13" y="-56" width="33" height="13" rx="6" fill="#fff" /></>,
  cloud: <g className="bob"><path d="M-44-22a22 22 0 0 1 14-38a30 30 0 0 1 54-2a24 24 0 0 1 24 40Z" fill="#6b5b70" /><path d="M2-20L-10 2H4L-4 22" fill="none" stroke="#ffd23f" strokeWidth="7" strokeLinejoin="round" /></g>,
  chef: <><path d="M-40 6C-78-8-66-54-34-48C-26-80 28-80 36-48C68-54 78-8 42 6Z" fill="#fff" /><rect x="-42" y="0" width="86" height="22" rx="6" fill="#ece6f0" /></>,
};
const HELD: Record<string, { s: string; size: number; dx?: number; dy?: number }> = { heart: { s: 'heart', size: 96, dx: -34 }, coffee: { s: 'cup', size: 84 }, umbrella: { s: 'umbrella', size: 190, dy: -62, dx: 0 }, burger: { s: 'burger', size: 90 }, letter: { s: 'letter', size: 80, dx: -26 }, trophy: { s: 'trophy', size: 86, dy: -28 }, fan: { s: 'fan', size: 88, dy: -30 }, gift: { s: 'gift', size: 80 } };

export interface NimHandle { box(): DOMRect; poke(): void }

export function Nim({ mood, second, asleep, beat, onPoke, handle }: { mood: MoodId; second?: MoodId; asleep: boolean; beat: number; onPoke: () => void; handle: Ref<NimHandle> }) {
  const svg = useRef<SVGSVGElement>(null), root = useRef<SVGGElement>(null), body = useRef<SVGPathElement>(null), clip = useRef<SVGPathElement>(null), fuzz = useRef<SVGPathElement>(null), fuzz2 = useRef<SVGPathElement>(null);
  const facing = useRef<SVGGElement>(null), topper = useRef<SVGGElement>(null), armL = useRef<SVGPathElement>(null), armR = useRef<SVGPathElement>(null), held = useRef<SVGGElement>(null), shadow = useRef<SVGEllipseElement>(null);
  const eyes = useRef<(SVGGElement | null)[]>([]), lids = useRef<(SVGPathElement | null)[]>([]), hearts = useRef<SVGGElement>(null), brows = useRef<(SVGPathElement | null)[]>([]);
  const mouth = useRef<SVGPathElement>(null), mouthClip = useRef<SVGPathElement>(null), cheeks = useRef<SVGGElement>(null), tears = useRef<SVGGElement>(null);
  const pose = useRef<Pose>({ ...REST, ...MOODS.hello.pose });
  const squash = useRef({ v: 0 });
  const gest = useRef<{ now: Gesture; old: Gesture; t0: number; told: number; k: number }>({ now: 'wave', old: 'wave', t0: 0, told: 0, k: 1 });
  const [show, setShow] = useState<MoodId>(mood);

  useImperativeHandle(handle, () => ({
    box: () => body.current!.getBoundingClientRect(),
    poke: () => { gsap.killTweensOf(squash.current); gsap.fromTo(squash.current, { v: 1 }, { v: 0, duration: 1.1, ease: 'elastic.out(1.1,.28)' }); },
  }));

  // Two feelings: Nim shows one, then the other, then the first again.
  useEffect(() => {
    setShow(mood);
    if (!second || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let flip = false;
    const id = setInterval(() => { flip = !flip; setShow(flip ? second : mood); }, 3800);
    return () => clearInterval(id);
  }, [mood, second, beat]);

  const id: MoodId = asleep ? 'sleepy' : show;
  const m = MOODS[id];
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, g = gest.current, now = performance.now() / 1000;
    g.old = g.now; g.told = g.t0; g.now = m.gesture; g.t0 = now; g.k = still ? 1 : 0;
    const quick = ['startle', 'fume', 'hop', 'giggle'].includes(m.gesture);
    const a = gsap.to(pose.current, { ...REST, ...m.pose, duration: still ? 0 : quick ? .7 : 1.4, ease: quick ? 'back.out(1.9)' : 'power2.inOut', overwrite: true });
    const b = gsap.to(g, { k: 1, duration: .8, overwrite: true });
    return () => { a.kill(); b.kill(); };
  }, [id, beat]);

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let blink = 2, last = 0;
    const move = (e: PointerEvent) => {
      const r = svg.current?.getBoundingClientRect(); if (!r) return;
      look.tx = Math.max(-1, Math.min(1, (e.clientX - r.x - r.width / 2) / 420)); look.ty = Math.max(-1, Math.min(1, (e.clientY - r.y - r.height * .55) / 420));
    };
    addEventListener('pointermove', move, { passive: true });
    const draw = () => {
      const now = performance.now() / 1000, dt = Math.min(.05, now - last); last = now;
      const g = gest.current, p: Pose = { ...pose.current };
      if (!still.matches) {
        const add = (d: Partial<Pose>, k: number) => { for (const key in d) p[key as keyof Pose] += d[key as keyof Pose]! * k; };
        if (g.k < 1) add(GESTURES[g.old](now - g.told), 1 - g.k);
        add(GESTURES[g.now](now - g.t0), g.k);
        look.x += (look.tx - look.x) * Math.min(1, dt * 6); look.y += (look.ty - look.y) * Math.min(1, dt * 6);
        p.px += look.x * 9; p.py += look.y * 6; p.lean += look.x * 5;
        if (now > blink) { const k = (now - blink) / .17; if (k < 1) p.open *= Math.abs(1 - 2 * k); else blink = now + 2 + Math.random() * 3.6; }
      }
      const sq = squash.current.v; p.h *= 1 - sq * .3; p.w *= 1 + sq * .22;
      const { w, h, lean } = p, d = bodyPath(w, h, lean, p.sag);
      for (const r of [body, clip, fuzz, fuzz2]) r.current!.setAttribute('d', d);
      root.current!.setAttribute('transform', `translate(0 ${p.y}) rotate(${p.rot})`);
      shadow.current!.setAttribute('rx', String(w * .54 + p.y * .5)); shadow.current!.style.opacity = String(Math.max(.08, .26 + p.y * .003));
      const fx = lean * .55 + p.px * .6, fy = -h * .56 + p.py * .6;
      facing.current!.setAttribute('transform', `translate(${fx} ${fy})`);
      topper.current!.setAttribute('transform', `translate(${lean} ${-h + 5}) rotate(${p.top + (still.matches ? 0 : wob(now, .3) * 4)})`);
      const gap = Math.min(47, w * .185);
      [-1, 1].forEach((s, i) => {
        const e = eyes.current[i]!, closed = p.open < .16;
        e.setAttribute('transform', `translate(${s * gap + p.px * .5} ${p.py * .5}) scale(${p.eye} ${p.eye * Math.max(.05, p.open)})`); e.style.opacity = closed || p.hearts > .5 ? '0' : '1';
        const l = lids.current[i]!; l.style.opacity = closed && p.hearts <= .5 ? '1' : '0'; l.setAttribute('d', `M${s * gap - 15} ${p.lid * 5}Q${s * gap} ${-p.lid * 14} ${s * gap + 15} ${p.lid * 5}`);
        const b = brows.current[i]!; b.style.opacity = String(p.brow); b.setAttribute('d', `M${s * (gap - 17)} ${-31 + p.by + p.ba}L${s * (gap + 17)} ${-31 + p.by - p.ba}`);
        // Shoulders ride the body; the hand is the pose.
        const sx = s * w * .43 + lean * .2, sy = -h * .4, hx = sx + (i ? p.rx : p.lx), hy = sy + (i ? p.ry : p.ly), arm = i ? armR : armL;
        arm.current!.setAttribute('d', `M${sx} ${sy}Q${(sx + hx) / 2 + s * 17} ${(sy + hy) / 2 + 9} ${hx} ${hy}`);
        if (i) held.current!.setAttribute('transform', `translate(${hx} ${hy})`);
      });
      hearts.current!.style.opacity = p.hearts > .5 ? '1' : '0'; hearts.current!.setAttribute('transform', `scale(${still.matches ? 1 : 1 + wob(now, .95) * .07})`);
      const mw = Math.max(3, p.mw), mo = Math.max(0, p.mo), c = p.mc, my = 31;
      const md = `M${-mw} ${my}C${-mw * .6} ${my + c * 1.2 - mo * .16} ${mw * .6} ${my + c * 1.2 - mo * .16} ${mw} ${my}C${mw * .92} ${my + c * 1.2 + mo * 1.24} ${-mw * .92} ${my + c * 1.2 + mo * 1.24} ${-mw} ${my}Z`;
      mouth.current!.setAttribute('d', md); mouthClip.current!.setAttribute('d', md);
      cheeks.current!.style.opacity = String(p.cheek); cheeks.current!.setAttribute('transform', `translate(0 20)`);
      (cheeks.current!.children[0] as SVGElement).setAttribute('cx', String(-gap - 26)); (cheeks.current!.children[1] as SVGElement).setAttribute('cx', String(gap + 26));
      tears.current!.style.opacity = p.tears > .3 ? '1' : '0';
      [...tears.current!.children].forEach((c, i) => { const t = still.matches ? .3 : ((now * .55 + i * .5) % 1); c.setAttribute('transform', `translate(${(i ? 1 : -1) * (gap + 6 + t * 9)} ${9 + t * t * 84}) scale(${.22 + Math.min(t, .5) * .3})`); (c as SVGElement).style.opacity = String(t > .8 ? (1 - t) * 5 : 1); });
    };
    gsap.ticker.add(draw); draw();
    return () => { gsap.ticker.remove(draw); removeEventListener('pointermove', move); };
  }, []);

  const h = m.held && m.held !== 'none' ? HELD[m.held] : null;
  return (
    <button type="button" className="nim" onClick={onPoke} aria-label={`Nim, ${m.status}. Tap to poke.`}>
      <svg ref={svg} viewBox="-230 -372 460 392" aria-hidden="true">
        <defs>
          <clipPath id="nb"><path ref={clip} /></clipPath><clipPath id="nm"><path ref={mouthClip} /></clipPath>
          <radialGradient id="ng" cx=".34" cy=".2" r=".95"><stop offset="0" stopColor="var(--body-3)" /><stop offset=".42" stopColor="var(--body)" /><stop offset="1" stopColor="var(--body-2)" /></radialGradient>
          <pattern id="felt" width="96" height="96" patternUnits="userSpaceOnUse">{Array.from({ length: 46 }, (_, i) => { const x = (i * 37) % 96, y = (i * 61) % 96, a = i * 2.4; return <path key={i} d={`M${x} ${y}q${Math.cos(a) * 5} ${Math.sin(a) * 5} ${Math.cos(a + .7) * 9} ${Math.sin(a + .7) * 9}`} stroke={i % 2 ? '#fff' : '#30103a'} strokeOpacity={i % 2 ? .16 : .045} strokeWidth="1.3" fill="none" />; })}</pattern>
        </defs>
        <ellipse ref={shadow} cy="3" ry="11" fill="#10091c" />
        <g ref={root}>
          <path ref={fuzz2} fill="none" stroke="var(--body)" strokeOpacity=".16" strokeWidth="17" />
          <path ref={fuzz} fill="none" stroke="var(--body)" strokeOpacity=".34" strokeWidth="8" />
          <path ref={armL} className="arm" />
          <path ref={body} fill="url(#ng)" />
          <g clipPath="url(#nb)"><rect x="-230" y="-330" width="460" height="340" fill="url(#felt)" /><ellipse cx="0" cy="4" rx="150" ry="34" fill="var(--body-2)" opacity=".5" /></g>
          <g ref={topper}><AnimatePresence mode="popLayout" initial={false}><motion.g key={m.topper} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 30 }} transition={{ type: 'spring', stiffness: 320, damping: 17 }} style={{ originX: .5, originY: 1 }}>{TOP[m.topper]}</motion.g></AnimatePresence></g>
          <g ref={facing}>
            <g ref={cheeks}><ellipse rx="15" ry="9" fill="#ff5a7d" opacity=".55" /><ellipse rx="15" ry="9" fill="#ff5a7d" opacity=".55" /></g>
            {[0, 1].map(i => <g key={i} ref={e => { eyes.current[i] = e; }}><ellipse rx="13" ry="17.5" fill="#221528" /><circle cx="-4" cy="-7" r="5" fill="#fff" /><circle cx="4.4" cy="6" r="2.4" fill="#fff" opacity=".7" /></g>)}
            {[0, 1].map(i => <path key={i} ref={e => { lids.current[i] = e; }} fill="none" stroke="#221528" strokeWidth="6.5" strokeLinecap="round" />)}
            {[0, 1].map(i => <path key={i} ref={e => { brows.current[i] = e; }} stroke="#221528" strokeWidth="7" strokeLinecap="round" />)}
            <g ref={hearts}>{[-1, 1].map(s => <path key={s} transform={`translate(${s * 44} 0) scale(.72) translate(-32 -34)`} d={SPRITES.heart[0][0]} fill="#e81f55" />)}</g>
            <path ref={mouth} fill="#5b1426" stroke="#221528" strokeWidth="6" strokeLinejoin="round" />
            <g clipPath="url(#nm)"><ellipse cy="73" rx="26" ry="23" fill="#ff7b8f" /></g>
            <g ref={tears}><path d="M0-30C12-12 18-4 18 6A18 18 0 0 1-18 6C-18-4-12-12 0-30Z" fill="#5cc0ff" /><path d="M0-30C12-12 18-4 18 6A18 18 0 0 1-18 6C-18-4-12-12 0-30Z" fill="#5cc0ff" /></g>
          </g>
          <path ref={armR} className="arm" />
          <g ref={held}><AnimatePresence>{h && <motion.g key={h.s} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16 }}><Sprite name={h.s} x={-h.size / 2 + (h.dx ?? 0)} y={-h.size / 2 - 14 + (h.dy ?? 0)} width={h.size} height={h.size} /></motion.g>}</AnimatePresence></g>
        </g>
      </svg>
    </button>
  );
}
