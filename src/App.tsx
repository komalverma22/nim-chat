import { createElement, Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Bubble, Typing, type Msg } from './components/Bubble';
import { Composer, type ComposerHandle } from './components/Composer';
import { Nim, type NimHandle } from './components/Nim';
import { COLLECTABLE, PatchBook } from './components/PatchBook';
import { Scenes } from './components/Scenes';
import { atmosphere, MOODS } from './engine/moods';
import { nudge } from './engine/motion';
import { ParticleEngine, type Box, type Emitter } from './engine/particles';
import { blip, playMood, setSound } from './engine/sound';
import { merge, readWithClaude, warmUp } from './understanding/ai';
import { understandLocally } from './understanding/local';
import { localReply, TRY } from './understanding/replies';
import type { Doodle, MoodId, Reading } from './understanding/types';

export interface Saved { msgs?: Msg[]; draft?: string }
interface Now { mood: MoodId; second?: MoodId; beat: number }

const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const box = (e: Element | null | undefined): Box | null => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const feltAs = (r: Reading) => [r.mood, r.second].filter(Boolean).map(m => MOODS[m!].label.toLowerCase()).join(', and ');
const hello: Msg[] = [{ id: 1, from: 'nim', text: 'Hi, I’m Nim. I feel every text you send me.', plays: 0 }, { id: 2, from: 'nim', text: 'All of it. Weather included.', plays: 0 }];

function useTheme() {
  const read = () => { const f = document.documentElement.dataset.theme; return f === 'dark' || f === 'light' ? f : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
  const [host, setHost] = useState<'light' | 'dark'>(read), [own, setOwn] = useState<'light' | 'dark' | null>(null);
  useEffect(() => {
    const f = () => { setHost(read()); }, mq = matchMedia('(prefers-color-scheme: dark)'), mo = new MutationObserver(f);
    mq.addEventListener('change', f); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { mq.removeEventListener('change', f); mo.disconnect(); };
  }, []);
  const theme = own ?? host;
  return [theme, () => setOwn(theme === 'dark' ? 'light' : 'dark')] as const;
}

export default function App({ saved }: { saved: Saved }) {
  const [msgs, setMsgs] = useState<Msg[]>(saved.msgs?.length ? saved.msgs.map(m => ({ ...m, plays: 0 })) : hello);
  const [draft, setDraft] = useState(saved.draft ?? '');
  const [now, setNow] = useState<Now>({ mood: 'hello', beat: 0 });
  const [typing, setTyping] = useState(false), [asleep, setAsleep] = useState(false), [open, setOpen] = useState<number | null>(null), [book, setBook] = useState(false), [sound, setSoundOn] = useState(false);
  const [theme, flipTheme] = useTheme();
  const [found, setFound] = useState<Set<MoodId>>(() => new Set((store.get('nim-found') ?? 'hello').split(',').filter((x): x is MoodId => COLLECTABLE.includes(x as MoodId))));

  const canvas = useRef<HTMLCanvasElement>(null), engine = useRef<ParticleEngine | null>(null), nim = useRef<NimHandle>(null), composer = useRef<ComposerHandle>(null), title = useRef<HTMLHeadingElement>(null), thread = useRef<HTMLDivElement>(null);
  const bubbles = useRef(new Map<number, HTMLElement>()), source = useRef<HTMLElement | null>(null), latest = useRef(msgs), nextId = useRef(Math.max(...msgs.map(m => m.id)) + 1);
  const turn = useRef(0), stopAsk = useRef<AbortController | null>(null), pokes = useRef<number[]>([]);
  latest.current = msgs;
  const mood = MOODS[now.mood], shown = asleep ? MOODS.sleepy : mood;

  // ---- the room --------------------------------------------------------
  useEffect(() => {
    const vars = atmosphere(now.mood, now.second, theme), el = document.documentElement;
    for (const k in vars) el.style.setProperty(k, vars[k]);
    el.style.colorScheme = theme === 'dark' || mood.dark ? 'dark' : 'light';
  }, [now, theme]);

  useEffect(() => {
    warmUp();
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const e = engine.current = new ParticleEngine(canvas.current!,
      () => { const live = [...bubbles.current.values()].slice(-5).map(box); return [...live, box(composer.current?.el())].filter((b): b is Box => !!b && b.y > 60); },
      o => o === 'nim' ? box({ getBoundingClientRect: () => nim.current!.box() } as Element) : o === 'bubble' ? box(source.current?.isConnected ? source.current : composer.current?.el()) : { x: 0, y: 0, w: innerWidth, h: innerHeight },
      () => mq.matches);
    const move = (ev: PointerEvent) => e.point(ev.clientX, ev.clientY);
    const ro = new ResizeObserver(e.resize); ro.observe(canvas.current!);
    addEventListener('pointermove', move, { passive: true });
    e.fire(MOODS.hello.fx, { power: .5 });
    if (import.meta.env.DEV || location.hash === '#debug') (window as any).nim = { engine: e };
    return () => { ro.disconnect(); removeEventListener('pointermove', move); e.destroy(); };
  }, []);

  /** The one place a reading turns into a reaction. */
  const react = useCallback((r: Reading, from: HTMLElement | null, text: string, doodle?: Doodle) => {
    const m = MOODS[r.mood], s = r.second && MOODS[r.second];
    source.current = from;
    setAsleep(false);
    setNow(n => ({ mood: r.mood, second: r.second, beat: n.beat + 1 }));
    const fx: Emitter[] = [...m.fx];
    if (s) fx.push(...s.fx.slice(0, 1).map(e => ({ ...e, rate: e.rate * .6, burst: e.burst && Math.round(e.burst * .45), max: Math.round(e.max * .55) })));
    if (r.mood !== 'care') {
      const drawn = r.things.filter(t => !m.fx.some(e => [e.s].flat().includes(t)));
      if (drawn.length) fx.push({ s: drawn, mode: 'wander', from: 'bubble', burst: 5, rate: .9, max: 9, size: [30, 52] });
      if (doodle) fx.push({ s: 'doodle', mode: 'wander', from: 'bubble', burst: 6, rate: 1.1, max: 11, size: [38, 68] });
    }
    engine.current?.fire(fx, { power: r.intensity, text, color: m.bubble[0], doodle });
    composer.current?.kick(m.motion, r.intensity); nudge(m.motion, title.current, r.intensity);
    playMood(m, r.intensity);
    if (r.mood !== 'care') setFound(f => { const n = new Set(f).add(r.mood); if (r.second && r.second !== 'care') n.add(r.second); if (n.size === f.size) return f; store.set('nim-found', [...n].join(',')); return n; });
  }, []);

  // ---- the conversation ------------------------------------------------
  const send = useCallback(async (raw: string) => {
    const text = raw.trim(); if (!text) return;
    const mine = ++turn.current, id = nextId.current++;
    stopAsk.current?.abort(); // only the newest text gets an answer
    const ctl = stopAsk.current = new AbortController();
    const history = latest.current.map(m => ({ from: m.from, text: m.text }));
    const first = understandLocally(text);
    setDraft(''); setOpen(null); setBook(false);
    setMsgs(l => [...l.slice(-118), { id, from: 'me', text, reading: first, plays: 1 }]);
    requestAnimationFrame(() => { if (mine === turn.current) react(first, bubbles.current.get(id) ?? null, text); });
    setTyping(true);
    const giveUp = setTimeout(() => ctl.abort(), 14000);
    const [ai] = await Promise.all([first.mood === 'care' ? null : readWithClaude(text, history, ctl.signal), wait(1100 + Math.min(900, text.length * 14))]);
    clearTimeout(giveUp);
    if (mine !== turn.current) return;
    const final = ai ? merge(first, ai) : first;
    // Claude heard something the quick reading missed: the room changes its mind.
    if (ai && (ai.mood !== first.mood || ai.second !== first.second || ai.doodle)) {
      const same = ai.mood === first.mood && ai.second === first.second;
      setMsgs(l => l.map(m => m.id === id ? { ...m, reading: final, plays: m.plays + (same ? 0 : 1) } : m));
      react(final, bubbles.current.get(id) ?? null, text, ai.doodle);
    }
    setTyping(false);
    setMsgs(l => [...l, { id: nextId.current++, from: 'nim', text: ai && final.mood !== 'care' ? ai.reply : localReply(final), plays: 0 }]);
    blip(MOODS[final.mood].notes[0]);
  }, [react]);

  const tap = useCallback((id: number, el: HTMLElement) => {
    setOpen(o => (o === id ? null : id));
    const m = latest.current.find(x => x.id === id);
    if (m?.from === 'me' && m.reading) { setMsgs(l => l.map(x => x.id === id ? { ...x, plays: x.plays + 1 } : x)); react(m.reading, el, m.text); }
  }, [react]);
  const tapback = useCallback((id: number, sprite: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect(); engine.current?.puff(sprite, r.x + r.width / 2, r.y + r.height / 2); blip(84);
    setMsgs(l => l.map(m => m.id === id ? { ...m, tap: m.tap === sprite ? undefined : sprite } : m)); setOpen(null);
  }, []);
  const register = useCallback((id: number, el: HTMLElement | null) => { if (el) bubbles.current.set(id, el); else bubbles.current.delete(id); }, []);
  const poke = () => {
    nim.current?.poke(); blip(60 + Math.random() * 12);
    const b = nim.current!.box(); engine.current?.puff(shown.sprite, b.x + b.width / 2, b.y + b.height * .2, 7);
    if (asleep) return setAsleep(false);
    const t = Date.now(); pokes.current = [...pokes.current.filter(p => t - p < 2600), t];
    if (pokes.current.length >= 5) { pokes.current = []; react({ mood: 'confused', intensity: .8, lang: 'en', things: [], confidence: 1, source: 'local' }, null, '???'); setMsgs(l => [...l, { id: nextId.current++, from: 'nim', text: 'Okay. Now there are three of you.', plays: 0 }]); }
  };

  useEffect(() => { const t = thread.current!; t.scrollTo({ top: t.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [msgs.length, typing]);
  // Left alone for a minute, Nim nods off. Anything wakes it.
  useEffect(() => { if (now.mood === 'care') return; const id = setTimeout(() => setAsleep(true), 70000); setAsleep(false); return () => clearTimeout(id); }, [draft, msgs.length, now.beat]);
  useEffect(() => { (window as any).claude?.hot?.snapshot?.(() => ({ msgs: latest.current, draft })); }, [draft, msgs]);

  // ---- reading along while they type -----------------------------------
  const [peek, setPeek] = useState<MoodId | null>(null);
  useEffect(() => { const id = setTimeout(() => { const r = draft.trim() ? understandLocally(draft) : null; setPeek(r && r.confidence > .3 && r.mood !== 'care' ? r.mood : null); }, 140); return () => clearTimeout(id); }, [draft]);
  const suggestions = useMemo(() => { const fresh = TRY.filter(([m]) => !found.has(m)), pool = fresh.length >= 3 ? fresh : TRY.filter(([m]) => m !== now.mood); const k = fresh.length === TRY.length - 1 ? 0 : now.beat * 2; return [0, 1, 2].map(i => pool[(k + i) % pool.length][1]); }, [found, now.beat]);

  const lastMine = msgs.findLast(m => m.from === 'me');
  const status = asleep ? 'dozed off waiting for you' : typing ? 'typing…' : mood.status;
  const words = mood.label.split(' '), widest = Math.max(...words.map(w => w.length));
  const lines = now.second ? `${mood.label}, and ${MOODS[now.second].label.toLowerCase()}` : mood.label;
  return (
    <MotionConfig reducedMotion="user">
      <main className="room" data-mood={now.mood}>
        <div className="sky" />
        <div className="stage">
          <AnimatePresence mode="popLayout">
            <motion.p key={now.mood} className="word-in-sky" aria-hidden="true" style={{ '--n': widest * Math.max(.82, mood.type[1] / 100) * (mood.type[0] > 700 ? 1.1 : 1), '--lines': words.length, fontWeight: mood.type[0], fontStretch: `${mood.type[1]}%`, fontStyle: mood.type[2] ? `oblique ${-mood.type[2]}deg` : undefined } as React.CSSProperties}
              initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} transition={{ duration: .8, ease: [.2, .8, .2, 1] }}>{words.map(w => <span key={w}>{w}</span>)}</motion.p>
          </AnimatePresence>
          <Scenes ids={mood.scenes} />
        </div>
        <svg className="hill" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 76C190 4 420 22 610 62S880 96 1000 40V200H0Z" fill="var(--ground-2)" /><path d="M0 116C230 34 440 44 640 104S900 118 1000 96V200H0Z" fill="var(--ground)" /></svg>
        <div className="stage front">
          <Nim handle={nim} mood={now.mood} second={now.second} asleep={asleep} beat={now.beat} onPoke={poke} />
          <Scenes ids={mood.scenes} front />
        </div>
        <div className="dimmer" />
        <div className="paper" />
        <canvas ref={canvas} aria-hidden="true" />

        <section className="sheet" aria-label="Conversation with Nim">
          <header className="bar">
            <div className="who"><h1 ref={title}>Nim</h1><p key={status}>{status}</p></div>
            <span className="sr-only" role="status">{now.beat ? `Mood: ${lines}` : ''}</span>
            <button type="button" className="count" onClick={() => setBook(b => !b)} aria-expanded={book} aria-label={`Feelings found: ${found.size} of ${COLLECTABLE.length}`}><motion.span key={found.size} initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{found.size}</motion.span><small>/{COLLECTABLE.length}</small></button>
            <button type="button" className="icon" aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} onClick={() => { const v = !sound; setSound(v); setSoundOn(v); if (v) playMood(mood, .6); }}><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500Z" />{sound ? <path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}</svg></button>
            <button type="button" className="icon" aria-label={theme === 'dark' ? 'Use light colours' : 'Use dark colours'} onClick={flipTheme}><svg viewBox="0 0 24 24">{theme === 'dark' ? <><circle cx="12" cy="12" r="4.200" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400" /></> : <path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700Z" />}</svg></button>
            {createElement('claude-share')}
          </header>
          <div className="thread" ref={thread} onClick={e => { if (e.target === e.currentTarget) setOpen(null); }}>
            <ol aria-live="polite">
              {msgs.map((m, i) => <Fragment key={m.id}>
                <Bubble msg={m} live={m.id === lastMine?.id} last={msgs[i + 1]?.from !== m.from} open={open === m.id} onTap={tap} onReact={tapback} register={register} />
                {m.id === lastMine?.id && m.reading && <motion.li className="felt-as" initial={{ opacity: 0 }} animate={{ opacity: .72 }} transition={{ delay: .5 }}>{m.reading.mood === 'care' ? 'Delivered' : `Felt as ${feltAs(m.reading)}`}</motion.li>}
              </Fragment>)}
              <AnimatePresence>{typing && <Typing key="t" sprite={now.mood === 'care' ? 'heart2' : mood.sprite} motion={mood.gesture} />}</AnimatePresence>
            </ol>
          </div>
          <Composer handle={composer} value={draft} onChange={setDraft} onSend={send} placeholder={mood.placeholder} peek={peek ? MOODS[peek] : null} suggestions={suggestions} />
          <AnimatePresence>{book && <PatchBook found={found} onClose={() => setBook(false)} onPlay={m => { setBook(false); react({ mood: m, intensity: .75, lang: 'en', things: [], confidence: 1, source: 'local' }, null, MOODS[m].label); }} />}</AnimatePresence>
        </section>
      </main>
    </MotionConfig>
  );
}
