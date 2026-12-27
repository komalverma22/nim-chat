import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Bubble, Typing } from '../components/Bubble';
import { Nim, Sprite, type NimHandle } from '../components/Nim';
import { COLLECTABLE, PatchBook } from '../components/PatchBook';
import { atmosphere, mix, MOODS } from '../engine/moods';
import { nudge } from '../engine/motion';
import { ParticleEngine, type Box, type Emitter } from '../engine/particles';
import { blip, setSound } from '../engine/sound';
import { understandLocally } from '../understanding/local';
import { TRY } from '../understanding/replies';
import type { Doodle, MoodId, Reading } from '../understanding/types';
import { Keyboard, type KeyboardHandle } from './Keyboard';
import { useNim, type Saved } from './useNim';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sysTheme = () => { const f = document.documentElement.dataset.theme; return f === 'dark' || f === 'light' ? f : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]\.?m\.?/i, '');
/** A box relative to a canvas, since each canvas draws in its own corner of the page. */
const within = (host: HTMLElement, e: { getBoundingClientRect(): DOMRect } | null | undefined): Box | null => { if (!e) return null; const h = host.getBoundingClientRect(), r = e.getBoundingClientRect(); return { x: r.x - h.x, y: r.y - h.y, w: r.width, h: r.height }; };
/** How much charge a mood leaves you with. */
const CHARGE: Partial<Record<MoodId, number>> = { tired: .06, sleepy: .14, sick: .18, bored: .35, sad: .4, stressed: .22, coffee: .85, excited: 1, happy: 1, birthday: 1, proud: 1, morning: 1, night: .3, hot: .3 };

export default function PhoneApp({ saved }: { saved: Saved }) {
  const phone = useRef<HTMLDivElement>(null), screen = useRef<HTMLDivElement>(null), near = useRef<HTMLCanvasElement>(null), far = useRef<HTMLCanvasElement>(null), field = useRef<HTMLTextAreaElement>(null), shell = useRef<HTMLDivElement>(null), thread = useRef<HTMLDivElement>(null);
  const engines = useRef<{ near: ParticleEngine; far: ParticleEngine } | null>(null), nim = useRef<NimHandle>(null), keys = useRef<KeyboardHandle>(null), bubbles = useRef(new Map<number, HTMLElement>()), source = useRef<HTMLElement | null>(null), caret = useRef<number | null>(null);
  const [open, setOpen] = useState<number | null>(null), [book, setBook] = useState(false), [sound, setSoundOn] = useState(false), [own, setOwn] = useState<'light' | 'dark' | null>(null), [host, setHost] = useState(sysTheme), [time, setTime] = useState(clock), [island, setIsland] = useState(false);

  const act = (r: Reading, id: number | null, text: string, doodle?: Doodle) => {
    const m = MOODS[r.mood], s = r.second && MOODS[r.second];
    source.current = id === null ? null : bubbles.current.get(id) ?? null;
    const fx: Emitter[] = [...m.fx];
    if (s) fx.push(...s.fx.slice(0, 1).map(e => ({ ...e, rate: e.rate * .6, burst: e.burst && Math.round(e.burst * .45), max: Math.round(e.max * .55) })));
    if (r.mood !== 'care') {
      const drawn = r.things.filter(t => !m.fx.some(e => [e.s].flat().includes(t)));
      if (drawn.length) fx.push({ s: drawn, mode: 'wander', from: 'bubble', burst: 5, rate: .8, max: 8, size: [26, 44] });
      if (doodle) fx.push({ s: 'doodle', mode: 'wander', from: 'bubble', burst: 5, rate: 1, max: 9, size: [34, 58] });
    }
    const opts = { power: r.intensity, text, color: m.bubble[0], doodle };
    // Inside the phone at a gentler volume; outside, the same weather around it.
    engines.current?.near.fire(fx.map(e => ({ ...e, rate: e.rate * .6, burst: e.burst && Math.round(e.burst * .6), max: Math.round(e.max * .6), size: [e.size[0] * .8, e.size[1] * .8] })), opts);
    engines.current?.far.fire(fx.filter(e => e.mode !== 'tomouth' && e.mode !== 'ring'), opts);
    if (innerWidth > 500) nudge(m.motion, phone.current, r.intensity); // on a real phone the frame is the hand holding it
    nudge(m.motion, shell.current, r.intensity);
    keys.current?.act(m.motion, r.intensity);
  };
  const { msgs, draft, setDraft, now, typing, found, send, replay, tapback, feel } = useNim(saved, act);
  const mood = MOODS[now.mood], theme = own ?? host, dark = theme === 'dark' || !!mood.dark;

  useEffect(() => {
    const f = () => setHost(sysTheme()), mq = matchMedia('(prefers-color-scheme: dark)'), mo = new MutationObserver(f), id = setInterval(() => setTime(clock()), 5000);
    mq.addEventListener('change', f); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { mq.removeEventListener('change', f); mo.disconnect(); clearInterval(id); };
  }, []);
  useEffect(() => {
    const el = document.documentElement, v = atmosphere(now.mood, now.second, theme), a = v['--sky-a'], b = v['--sky-b'];
    const calm = now.beat === 0; // Before the first text everything is plain white.
    const paper = dark ? '#0c0b10' : '#ffffff';
    Object.assign(v, {
      '--sheet': calm ? paper : mix(paper, a, dark ? .14 : .035), '--wash': calm ? paper : mix(paper, mix(a, b, .35), dark ? .34 : .24),
      '--page-a': calm ? (dark ? '#17161c' : '#f7f7f8') : mix(dark ? '#0b0a10' : '#ffffff', a, dark ? .38 : .3), '--page-b': calm ? (dark ? '#17161c' : '#f7f7f8') : mix(dark ? '#0b0a10' : '#ffffff', b, dark ? .34 : .3),
      '--board': calm ? (dark ? '#1f1e25' : '#e6e7ec') : mix(dark ? '#1f1e25' : '#e6e7ec', a, dark ? .16 : .12), '--key': dark ? mix('#4a4853', a, .12) : '#ffffff',
    });
    for (const k in v) el.style.setProperty(k, v[k]);
    el.style.colorScheme = dark ? 'dark' : 'light';
  }, [now, theme]);

  useEffect(() => {
    const n = near.current!, f = far.current!;
    const inner = new ParticleEngine(n, () => [...[...bubbles.current.values()].slice(-5), shell.current].map(e => within(n, e)).filter((b): b is Box => !!b && b.y > 70),
      o => o === 'nim' ? within(n, { getBoundingClientRect: () => nim.current!.box() }) : o === 'bubble' ? within(n, source.current?.isConnected ? source.current : shell.current) : null, still);
    const outer = new ParticleEngine(f, () => [within(f, phone.current)!], o => (o === 'bubble' || o === 'nim') ? within(f, phone.current) : null, still);
    engines.current = { near: inner, far: outer };
    const move = (e: PointerEvent) => { const a = n.getBoundingClientRect(); inner.point(e.clientX - a.x, e.clientY - a.y); outer.point(e.clientX, e.clientY); };
    // The phone is drawn at one size and scaled to fit the window.
    const ro = new ResizeObserver(() => { document.documentElement.style.setProperty('--s', String(Math.min(1.15, (innerHeight - 40) / 884, (innerWidth - 32) / 430))); inner.resize(); outer.resize(); }); ro.observe(n); ro.observe(f);
    addEventListener('pointermove', move, { passive: true });
    if (matchMedia('(hover: hover)').matches) field.current?.focus({ preventScroll: true });
    return () => { ro.disconnect(); removeEventListener('pointermove', move); inner.destroy(); outer.destroy(); };
  }, []);

  useEffect(() => { if (!now.beat) return; setIsland(true); const id = setTimeout(() => setIsland(false), 2800); return () => clearTimeout(id); }, [now.beat]);
  useEffect(() => { const t = thread.current!; t.scrollTo({ top: t.scrollHeight, behavior: still() ? 'auto' : 'smooth' }); }, [msgs.length, typing]);
  useEffect(() => { const t = field.current!; t.style.height = 'auto'; t.style.height = `${Math.min(92, t.scrollHeight)}px`; if (caret.current !== null) { t.setSelectionRange(caret.current, caret.current); caret.current = null; } t.scrollTop = t.scrollHeight; }, [draft]);

  const edit = useCallback((text: string | null) => {
    const t = field.current!, v = t.value; let a = t.selectionStart ?? v.length; const b = t.selectionEnd ?? v.length;
    if (text === null && a === b) { const before = [...new Intl.Segmenter().segment(v.slice(0, a))]; a -= before.at(-1)?.segment.length ?? 0; }
    const next = (v.slice(0, a) + (text ?? '') + v.slice(b)).slice(0, 600);
    caret.current = Math.min(next.length, a + (text?.length ?? 0)); t.value = next; t.setSelectionRange(caret.current, caret.current); setDraft(next);
  }, []);
  const erase = useCallback(() => edit(null), [edit]);
  const go = useCallback((s: string) => { setOpen(null); setBook(false); void send(s); }, [send]);
  const sendField = useCallback(() => go(field.current!.value), [go]);
  const tap = useCallback((id: number) => { setOpen(o => o === id ? null : id); replay(id); }, [replay]);
  const react = useCallback((id: number, s: string, el: HTMLElement) => { const b = within(near.current!, el)!; engines.current?.near.puff(s, b.x + b.w / 2, b.y + b.h / 2); blip(84); tapback(id, s); setOpen(null); }, [tapback]);
  const register = useCallback((id: number, el: HTMLElement | null) => { if (el) bubbles.current.set(id, el); else bubbles.current.delete(id); }, []);
  const poke = () => { nim.current?.poke(); blip(62 + Math.random() * 12); const b = within(near.current!, { getBoundingClientRect: () => nim.current!.box() })!; engines.current?.near.puff(mood.sprite, b.x + b.w / 2, b.y + b.h / 2, 7); };

  const [peek, setPeek] = useState<MoodId | null>(null);
  useEffect(() => { const id = setTimeout(() => { const r = draft.trim() ? understandLocally(draft) : null; setPeek(r && r.confidence > .3 && r.mood !== 'care' ? r.mood : null); }, 140); return () => clearTimeout(id); }, [draft]);
  const pk = peek ? MOODS[peek] : null;
  const suggestions = useMemo(() => {
    if (!now.beat) return ['I’m so tired…', 'I just woke up', 'touch some grass'];
    const fresh = TRY.filter(([m]) => !found.has(m)), pool = fresh.length >= 3 ? fresh : TRY.filter(([m]) => m !== now.mood);
    return [0, 1, 2].map(i => pool[(now.beat * 2 + i) % pool.length][1]);
  }, [found, now.beat]);
  const lastMine = msgs.findLast(m => m.from === 'me'), charge = CHARGE[now.mood] ?? .75;
  const felt = `${mood.label}${now.second ? `, ${MOODS[now.second].label.toLowerCase()}` : ''}`;

  return (
    <MotionConfig reducedMotion="user">
      <main className="page" data-mood={now.mood}>
        <canvas ref={far} className="far" aria-hidden="true" />
        <div className="fit"><div ref={phone} className="phone">
          <i className="side a" /><i className="side b" /><i className="side c" /><i className="side d" />
          <div ref={screen} className="screen">
            <div className="wash" />
            <canvas ref={near} className="near" aria-hidden="true" />

            <div className="status" aria-hidden="true"><b>{time}</b>
              <span><svg viewBox="0 0 20 14"><rect x="0" y="9" width="3.600" height="5" rx="1" /><rect x="5.400" y="6" width="3.600" height="8" rx="1" /><rect x="10.800" y="3" width="3.600" height="11" rx="1" /><rect x="16.200" y="0" width="3.600" height="14" rx="1" /></svg>
                <svg viewBox="0 0 28 14"><rect x=".7" y=".7" width="23.600" height="12.600" rx="4" fill="none" stroke="currentColor" strokeOpacity=".4" strokeWidth="1.300" /><path d="M26 5v4q1.600-.7 1.600-2T26 5Z" opacity=".5" /><motion.rect x="2.400" y="2.400" height="9.200" rx="2.400" initial={false} animate={{ width: 20.200 * charge }} transition={{ duration: 1.2 }} fill={charge < .2 ? '#ff3b30' : 'currentColor'} /></svg></span></div>
            <motion.div className="island" initial={false} animate={{ width: island ? 190 : 118, height: island ? 44 : 34 }} transition={{ type: 'spring', stiffness: 380, damping: 27 }}>
              <AnimatePresence>{island && <motion.div key={now.beat} initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .7 }} transition={{ duration: .22 }}><Sprite name={mood.sprite} /><span>{felt}</span></motion.div>}</AnimatePresence></motion.div>
            <span className="sr-only" role="status">{now.beat ? `Felt as ${felt}` : ''}</span>

            <header className="contact">
              <button type="button" className="round" aria-label={theme === 'dark' ? 'Use light colours' : 'Use dark colours'} onClick={() => setOwn(theme === 'dark' ? 'light' : 'dark')}><svg viewBox="0 0 24 24">{theme === 'dark' ? <><circle cx="12" cy="12" r="4.200" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400" /></> : <path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700Z" />}</svg></button>
              <div className="face"><div className="porthole" /><div className="peeker"><Nim handle={nim} mood={now.mood} second={now.second} asleep={false} beat={now.beat} onPoke={poke} /></div>
                <button type="button" className="name" onClick={() => setBook(true)} aria-label={`Nim. ${found.size} of ${COLLECTABLE.length} feelings found. Open the collection.`}><h1>Nim</h1><svg viewBox="0 0 8 14"><path d="M1.500 1.500L6.500 7L1.500 12.500" /></svg></button></div>
              <button type="button" className="round" aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { const v = !sound; setSound(v); setSoundOn(v); }}><svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" />{sound ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}</svg></button>
            </header>

            <div className="talk" ref={thread} onClick={e => { if (!(e.target as Element).closest('button')) setOpen(null); }}><ol aria-live="polite">
              {msgs.map((m, i) => <Fragment key={m.id}>
                <Bubble msg={m} live={m.id === lastMine?.id} last={msgs[i + 1]?.from !== m.from} open={open === m.id} onTap={tap} onReact={react} register={register} />
                {m.id === lastMine?.id && <motion.li className="delivered" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45 }}>Delivered</motion.li>}
              </Fragment>)}
              <AnimatePresence>{typing && <Typing key="t" sprite={mood.sprite} motion={mood.gesture} />}</AnimatePresence>
            </ol></div>

            <form className="write" onSubmit={e => { e.preventDefault(); sendField(); }}>
              <button type="button" className="round" onClick={() => setBook(true)} aria-label="Pick a feeling"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg></button>
              <div ref={shell} className="field" data-peek={!!pk} style={pk ? { '--peek': pk.bubble[0], '--peek2': pk.bubble[1] } as React.CSSProperties : undefined}>
                <textarea ref={field} id="message" rows={1} value={draft} maxLength={600} placeholder={now.mood === 'birthday' ? 'Make a wish' : now.beat ? mood.placeholder : 'Text Nim'} aria-label="Message" enterKeyHint="send" autoComplete="off" onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); sendField(); } }} />
                <AnimatePresence>{draft.trim() && <motion.button type="submit" className="go" aria-label="Send" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} whileTap={{ scale: .8 }} transition={{ type: 'spring', stiffness: 520, damping: 22 }}><svg viewBox="0 0 24 24"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500" /></svg></motion.button>}</AnimatePresence>
              </div>
            </form>

            <Keyboard handle={keys} onKey={edit} onErase={erase} onReturn={sendField} caps={!draft || /[.!?]\s$/.test(draft)} ready={!!draft.trim()} peek={pk} suggestions={suggestions} onSuggest={go} />
            <i className="home" />
            <AnimatePresence>{book && <PatchBook found={found} onClose={() => { setBook(false); }} onPlay={m => { setBook(false); feel(m); }} />}</AnimatePresence>
          </div>
        </div></div>
      </main>
    </MotionConfig>
  );
}
