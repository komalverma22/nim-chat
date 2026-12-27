import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import type { SceneId } from '../engine/moods';

const slow = { duration: 1.5, ease: [.2, .8, .2, 1] as const };
const rnd = (i: number) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5; return v - Math.floor(v); };

function Sun({ kind }: { kind: 'sun' | 'dawn' | 'bigsun' }) {
  return <motion.div className={`scene sun ${kind}`} initial={{ y: kind === 'dawn' ? '95%' : '45%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '75%', opacity: 0 }} transition={kind === 'dawn' ? { duration: 3.2, ease: [.2, .7, .2, 1] } : slow}>
    <svg viewBox="-150 -150 300 300"><circle r="146" fill="#fff" opacity=".13" /><circle r="112" fill="#fff" opacity=".18" /><g className="turn">{Array.from({ length: 14 }, (_, i) => <path key={i} transform={`rotate(${i * 360 / 14})`} d={i % 2 ? 'M-14-72Q0-122 14-72Z' : 'M-16-72Q0-146 16-72Z'} fill={kind === 'bigsun' ? '#ff4a1f' : '#ffb01f'} />)}</g><circle r="78" fill={kind === 'bigsun' ? '#ff5a24' : kind === 'dawn' ? '#ffdf6b' : '#ffd23f'} /><path d="M-54-22A60 60 0 0 1-14-58" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="9" strokeLinecap="round" /></svg>
  </motion.div>;
}
function Moon() {
  return <motion.div className="scene moon" initial={{ y: '70%', opacity: 0, rotate: -30 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: '-50%', opacity: 0 }} transition={{ ...slow, duration: 2.2 }}>
    <svg viewBox="-110 -110 220 220"><circle r="106" fill="#fff" opacity=".07" /><path d="M22-76A78 78 0 1 0 74 34A64 64 0 0 1 22-76Z" fill="#ffefb8" /><circle cx="-36" cy="6" r="10" fill="#ecd68d" /><circle cx="-14" cy="42" r="6" fill="#ecd68d" /></svg>
  </motion.div>;
}
const CLOUD = 'M30 92a30 30 0 0 1 4-60a44 44 0 0 1 82-12a34 34 0 0 1 52 22a26 26 0 0 1 2 50Z';
function Clouds({ grey }: { grey?: boolean }) {
  return <motion.div className={`scene clouds ${grey ? 'grey' : ''}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
    {(grey ? [[-4, 1, 1.5], [26, 8, 1.15], [55, -1, 1.6], [82, 7, 1.1]] : [[4, 26, .75], [66, 10, 1], [40, 33, .5]]).map(([l, t, s], i) => <svg key={i} viewBox="0 0 200 100" style={{ left: `${l}%`, top: `${t}%`, width: `clamp(${70 * s}px, ${15 * s}vw, ${230 * s}px)`, animationDelay: `${-i * 5}s` }}><path d={CLOUD} fill={grey ? ['#5e7485', '#7b909f', '#6a808f', '#8a9ca8'][i] : '#fff'} opacity={grey ? .95 : .85} /></svg>)}
  </motion.div>;
}
function Cup() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const c = gsap.context(() => {
      gsap.fromTo('.lvl', { attr: { y: 210 } }, { attr: { y: 88 }, duration: 2.2, ease: 'power2.out', delay: .5 });
      gsap.fromTo('.steam', { strokeDashoffset: 130, opacity: 0 }, { strokeDashoffset: -130, opacity: .9, duration: 3.4, repeat: -1, stagger: .7, ease: 'none', delay: 1.3 });
    }, ref);
    return () => c.revert();
  }, []);
  return <motion.div className="scene cup" initial={{ y: '110%', rotate: 8 }} animate={{ y: 0, rotate: 0 }} exit={{ y: '120%' }} transition={{ type: 'spring', stiffness: 110, damping: 14 }}>
    <svg ref={ref} viewBox="0 0 240 230"><defs><clipPath id="cupc"><path d="M30 70H180V150A56 56 0 0 1 124 206H86A56 56 0 0 1 30 150Z" /></clipPath></defs>
      {[74, 105, 136].map(x => <path key={x} className="steam" d={`M${x} 62C${x - 22} 44 ${x + 20} 30 ${x} 4`} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeDasharray="60 200" />)}
      <path d="M178 96H196A30 30 0 0 1 196 156H172" fill="none" stroke="#fff" strokeWidth="15" /><path d="M30 70H180V150A56 56 0 0 1 124 206H86A56 56 0 0 1 30 150Z" fill="#fffdf8" />
      <g clipPath="url(#cupc)"><rect className="lvl" x="30" width="150" height="130" y="88" fill="#6b3a1c" /><path d="M150 60V210H190V60Z" fill="#c9a27c" opacity=".28" /></g>
      <path d="M105 150C78 132 84 112 96 114C102 115 105 121 105 124C105 121 108 115 114 114C126 112 132 132 105 150Z" fill="#fff" opacity=".9" /><ellipse cx="105" cy="214" rx="98" ry="10" fill="#fff" /></svg>
  </motion.div>;
}
function Cake() {
  const [out, setOut] = useState([false, false, false, false, false]);
  const blow = (i: number) => setOut(o => o.map((v, k) => v || Math.abs(k - i) < 1));
  return <motion.div className="scene cake" initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '120%' }} transition={{ type: 'spring', stiffness: 130, damping: 13 }}>
    <svg viewBox="0 0 260 230" role="group" aria-label="Birthday cake">
      {[62, 96, 130, 164, 198].map((x, i) => <g key={x} className="candle" role="button" tabIndex={0} aria-label={out[i] ? 'Candle, blown out' : 'Blow out candle'} onClick={() => blow(i)} onPointerEnter={e => e.pointerType === 'mouse' && blow(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blow(i); } }}>
        <rect x={x - 16} y="10" width="32" height="88" fill="transparent" /><rect x={x - 5} y="56" width="10" height="44" rx="4" fill={['#38b6ff', '#ffd23f', '#38d6b0', '#ff7a3c', '#8b5cf0'][i]} />
        {out[i] ? <path className="smoke" d={`M${x} 50C${x - 9} 40 ${x + 9} 32 ${x} 18`} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /> : <g className="flick" style={{ animationDelay: `${i * -.13}s` }}><path d={`M${x} 22C${x + 13} 40 ${x + 9} 54 ${x} 54C${x - 9} 54 ${x - 13} 40 ${x} 22Z`} fill="#ffb01f" /><path d={`M${x} 36C${x + 6} 45 ${x + 4} 53 ${x} 53C${x - 4} 53 ${x - 6} 45 ${x} 36Z`} fill="#fff6c0" /></g>}</g>)}
      <rect x="32" y="96" width="196" height="66" rx="16" fill="#fff" /><path d="M32 112Q32 96 48 96H212Q228 96 228 112V126Q218 146 208 126Q196 154 184 126Q172 142 160 126Q148 160 134 126Q122 142 110 126Q98 152 86 126Q74 144 62 126Q50 148 32 126Z" fill="#ff6fa5" />
      <rect x="10" y="158" width="240" height="60" rx="16" fill="#fff3dd" /><path d="M10 180H250" stroke="#8a3fe0" strokeWidth="8" strokeDasharray="2 18" strokeLinecap="round" /><rect x="0" y="212" width="260" height="14" rx="7" fill="#fff" /></svg>
  </motion.div>;
}
function Flames() {
  return <motion.div className="scene flames" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: .7 }}>
    {[0, 1].map(row => <div key={row} className={`row r${row}`}>{Array.from({ length: 16 }, (_, i) => <svg key={i} viewBox="0 0 64 64" preserveAspectRatio="none" style={{ animationDelay: `${-rnd(i + row * 20) * 1.4}s`, height: `${62 + rnd(i * 3 + row) * 38}%` }}><path d="M32 2C40 18 58 28 58 64H6C6 38 20 34 20 14C28 20 32 14 32 2Z" fill={row ? '#ffc02e' : '#ff5414'} /></svg>)}</div>)}
  </motion.div>;
}
function Frost() {
  const fern = useMemo(() => { let d = ''; for (let b = 0; b < 9; b++) { const a = b * 11 * Math.PI / 180, L = 120 + rnd(b) * 150; d += `M0 0L${Math.cos(a) * L} ${Math.sin(a) * L}`; for (let k = 1; k < 7; k++) { const r = L * k / 7, l = (L - r) * .3; for (const s of [-1, 1]) d += `M${Math.cos(a) * r} ${Math.sin(a) * r}l${Math.cos(a + s * .8) * l} ${Math.sin(a + s * .8) * l}`; } } return d; }, []);
  return <motion.div className="scene frost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.8 }}>{['tl', 'tr'].map(c => <svg key={c} className={c} viewBox="0 0 280 280"><path d={fern} pathLength={1} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".9" /></svg>)}</motion.div>;
}
function Grass() {
  return <motion.div className="scene grass" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
    <svg viewBox="0 0 900 110" preserveAspectRatio="xMidYMax slice">{Array.from({ length: 130 }, (_, i) => { const x = i * 7, h = 34 + rnd(i) * 62, b = (rnd(i + 200) - .5) * 34; return <path key={i} className={i % 5 === 0 ? 'blade' : ''} d={`M${x - 5} 112Q${x + b * .2} ${112 - h * .6} ${x + b} ${112 - h}Q${x + 5 + b * .3} ${112 - h * .5} ${x + 6} 112Z`} fill={['#5fa03a', '#7dbb4a', '#4b8a34', '#97cc5c'][i % 4]} />; })}</svg>
    <svg className="bug" viewBox="0 0 60 40"><path d="M8 30A22 20 0 0 1 48 30Z" fill="#e2362b" /><circle cx="50" cy="26" r="8" fill="#221528" /><circle cx="20" cy="22" r="3.6" fill="#221528" /><circle cx="33" cy="19" r="3.6" fill="#221528" /><path d="M14 30V36M27 30V36M40 30V36M54 19L59 12" stroke="#221528" strokeWidth="3" strokeLinecap="round" /></svg>
  </motion.div>;
}
/** One line: a hopeless knot that becomes a slow wave. */
function Tangle() {
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    const N = 90, s = { k: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0 };
    const draw = () => {
      const t = performance.now() / 1000; const pts: [number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, a = u * 34 + t * .5, r = 90 + 70 * Math.sin(u * 47 + 1) , kx = 450 + Math.cos(a) * r * 1.6 + Math.sin(u * 83) * 70, ky = 120 + Math.sin(a * 1.31) * r * .62 + Math.cos(u * 61) * 26;
        const e = Math.min(1, Math.max(0, s.k * 1.7 - Math.abs(u - .5) * 1.4)), wx = u * 940 - 20, wy = 120 + Math.sin(u * 13 + t * .9) * 24;
        pts.push([kx + (wx - kx) * e, ky + (wy - ky) * e]);
      }
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < N; i++) d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1)} ${((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1)}`;
      path.current?.setAttribute('d', d);
    };
    const tw = gsap.to(s, { k: 1, duration: 6.5, delay: 1.4, ease: 'power2.inOut' });
    gsap.ticker.add(draw); draw();
    return () => { tw.kill(); gsap.ticker.remove(draw); };
  }, []);
  return <motion.div className="scene tangle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .6 }}><svg viewBox="0 0 900 240"><path ref={path} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></svg></motion.div>;
}
function Rainbow() {
  return <motion.div className="scene rainbow" exit={{ opacity: 0 }}><svg viewBox="0 0 600 310">{['#ff5d6c', '#ff9d3c', '#ffd84a', '#6fce6a', '#4db8ff', '#8b7cf0'].map((c, i) => <motion.path key={c} d={`M${30 + i * 19} 310A${270 - i * 19} ${270 - i * 19} 0 0 1 ${570 - i * 19} 310`} fill="none" stroke={c} strokeWidth="19.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.7, delay: i * .11, ease: 'easeInOut' }} />)}</svg></motion.div>;
}
function Bars() {
  return <motion.div className="scene bars" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: .7 }}>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ height: `${36 + rnd(i) * 64}%`, animationDelay: `${-rnd(i + 9) * 2}s`, animationDuration: `${.52 + (i % 3) * .26}s`, background: ['#ffd23f', '#38d6d0', '#ff4f9a', '#ff8f3c'][i % 4] }} />)}</motion.div>;
}
function Eyes() {
  return <motion.div className="scene eyes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>{[[12, 30, 1], [74, 18, .7], [40, 12, .5], [86, 48, 1.1], [58, 38, .6]].map(([l, t, s], i) => <svg key={i} viewBox="0 0 80 40" style={{ left: `${l}%`, top: `${t}%`, width: 62 * s, animationDelay: `${-i * 1.3}s` }}><ellipse cx="20" cy="20" rx="15" ry="17" fill="#ffe98a" /><ellipse cx="60" cy="20" rx="15" ry="17" fill="#ffe98a" /><ellipse cx="22" cy="21" rx="4" ry="11" fill="#150c28" /><ellipse cx="58" cy="21" rx="4" ry="11" fill="#150c28" /></svg>)}</motion.div>;
}

const pick = (id: SceneId) => {
  switch (id) {
    case 'sun': case 'dawn': case 'bigsun': return <Sun key="sun" kind={id} />;
    case 'moon': return <Moon key={id} />; case 'clouds': return <Clouds key={id} />; case 'greyclouds': return <Clouds key={id} grey />;
    case 'cup': return <Cup key={id} />; case 'cake': return <Cake key={id} />; case 'flames': return <Flames key={id} />; case 'frost': return <Frost key={id} />;
    case 'grass': return <Grass key={id} />; case 'tangle': return <Tangle key={id} />; case 'rainbow': return <Rainbow key={id} />; case 'bars': return <Bars key={id} />; case 'eyes': return <Eyes key={id} />;
  }
};
const FRONT: SceneId[] = ['cup', 'cake', 'grass'];
/** Scenes are shared between moods, so a sun that is already up simply stays up. */
export function Scenes({ ids, front }: { ids: SceneId[]; front?: boolean }) {
  return <AnimatePresence>{ids.filter(i => FRONT.includes(i) === !!front).map(pick)}</AnimatePresence>;
}
