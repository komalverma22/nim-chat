import { memo, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sprite } from '../components/Nim';
import type { Mood } from '../engine/moods';
import { perform, type MotionName } from '../engine/motion';

export interface KeyboardHandle { act(m: MotionName, power: number): void }
interface Props { onKey: (k: string) => void; onReturn: () => void; onErase: () => void; caps: boolean; ready: boolean; peek: Mood | null; suggestions: string[]; onSuggest: (s: string) => void; handle: Ref<KeyboardHandle> }

const ABC = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => [...r]);
const NUM = ['1234567890', '-/:;()₹&@', '.,?!\'"#'].map(r => [...r]);
const FACES = [...new Intl.Segmenter().segment('😊😂😍😢😡😴🥱😱🤯🥳🥺😎🤔😮🤒🥶🥵😑❤️🙏🎉🎂🍕🍜☕🌧️☀️🌙⭐🌱🐞🎵🏆🔥✨👋')].map(s => s.segment);
/** Where a physical key lives on this keyboard. */
const find = (root: HTMLElement | null, key: string) => root?.querySelector<HTMLElement>(`[data-k="${CSS.escape(key === ' ' ? 'space' : key.toLowerCase())}"]`);

export const Keyboard = memo(function Keyboard({ onKey, onReturn, onErase, caps, ready, peek, suggestions, onSuggest, handle }: Props) {
  const root = useRef<HTMLDivElement>(null), stop = useRef<() => void>(() => {}), hold = useRef(0);
  const [plane, setPlane] = useState<'abc' | '123' | 'faces'>('abc'), [shift, setShift] = useState<null | boolean>(null);
  const up = shift ?? caps;

  // The keys take part: the same letter moves the bubbles use, performed by the whole board.
  useImperativeHandle(handle, () => ({
    act: (m, power) => { stop.current(); const keys = [...root.current!.querySelectorAll<HTMLElement>('.key')]; stop.current = perform(m, root.current!.querySelector<HTMLElement>('.stillness')!, keys, power); },
  }));
  useEffect(() => () => { stop.current(); clearInterval(hold.current); }, []);
  // Real key presses light up their twin.
  useEffect(() => {
    const down = (e: KeyboardEvent) => find(root.current, e.key)?.setAttribute('data-down', ''), off = (e: KeyboardEvent) => { const el = find(root.current, e.key); if (el) setTimeout(() => el.removeAttribute('data-down'), 70); }, all = () => root.current?.querySelectorAll('[data-down]').forEach(k => k.removeAttribute('data-down'));
    addEventListener('keydown', down); addEventListener('keyup', off); addEventListener('blur', all);
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', off); removeEventListener('blur', all); };
  }, []);

  const press = (k: string) => { onKey(plane === 'abc' && up ? k.toUpperCase() : k); setShift(null); };
  const erase = { onPointerDown: () => { onErase(); clearInterval(hold.current); hold.current = window.setTimeout(() => { hold.current = window.setInterval(onErase, 70); }, 380); }, onPointerUp: () => clearInterval(hold.current), onPointerLeave: () => clearInterval(hold.current), onPointerCancel: () => clearInterval(hold.current) };
  const rows = plane === '123' ? NUM : ABC;
  return (
    <div ref={root} className="keyboard" role="group" aria-label="On-screen keyboard" onPointerDown={e => e.preventDefault()} onMouseDown={e => e.preventDefault()}>
      <span className="stillness" />
      <div className="predict">{suggestions.map(s => <button key={s} type="button" onClick={() => onSuggest(s)}><span>{s}</span></button>)}</div>
      {plane === 'faces' ? <div className="faces">{FACES.map(f => <button key={f} type="button" tabIndex={-1} onClick={() => onKey(f)}>{f}</button>)}</div>
        : rows.map((r, i) => <div key={i} className={`keys k${i}`}>
          {i === 2 && (plane === 'abc' ? <button type="button" tabIndex={-1} className="key wide" data-k="shift" aria-label="Shift" aria-pressed={up} onClick={() => setShift(!up)}><svg viewBox="0 0 24 24"><path d="M12 4L3.500 12.500H8V19H16V12.500H20.500Z" fill={up ? 'currentColor' : 'none'} /></svg></button> : <i className="wide" />)}
          {r.map(k => <button key={k} type="button" tabIndex={-1} className="key" data-k={k} onClick={() => press(k)}>{plane === 'abc' && up ? k.toUpperCase() : k}</button>)}
          {i === 2 && <button type="button" tabIndex={-1} className="key wide" data-k="backspace" aria-label="Delete" {...erase}><svg viewBox="0 0 24 24"><path d="M8 5.500H21V18.500H8L2.500 12ZM12 9.500l5 5M17 9.500l-5 5" fill="none" /></svg></button>}
        </div>)}
      <div className="keys last">
        <button type="button" tabIndex={-1} className="key mode" onClick={() => setPlane(p => p === 'abc' ? '123' : 'abc')}>{plane === 'abc' ? '123' : 'ABC'}</button>
        <button type="button" tabIndex={-1} className="key mode face" aria-label="Emoji" aria-pressed={plane === 'faces'} onClick={() => setPlane(p => p === 'faces' ? 'abc' : 'faces')}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" /><path d="M8 14Q12 18.500 16 14M9 9V10M15 9V10" fill="none" /></svg></button>
        <button type="button" tabIndex={-1} className="key space" data-k="space" aria-label="Space" onClick={() => onKey(' ')}>space</button>
        <button type="button" tabIndex={-1} className="key return" data-k="enter" data-ready={ready} aria-label="Send" onClick={onReturn}>
          <AnimatePresence mode="popLayout" initial={false}>{peek ? <motion.span key={peek.sprite} initial={{ y: 22, scale: .4 }} animate={{ y: 0, scale: 1 }} exit={{ y: -22, scale: .4 }}><Sprite name={peek.sprite} /></motion.span> : <motion.span key="r" initial={{ y: 22 }} animate={{ y: 0 }} exit={{ y: -22 }}><svg viewBox="0 0 24 24"><path d="M20 6V12.500H5M9.500 8L5 12.500L9.500 17" fill="none" /></svg></motion.span>}</AnimatePresence>
        </button>
      </div>
    </div>
  );
});
