import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { mix, MOODS, type Skin } from '../engine/moods';
import { perform } from '../engine/motion';
import type { Reading } from '../understanding/types';
import { BubbleSkin } from './BubbleSkin';
import { Sprite } from './Nim';

export interface Msg { id: number; from: 'me' | 'nim'; text: string; reading?: Reading; plays: number; tap?: string }
export const TAPS: [sprite: string, label: string][] = [['heart', 'Love'], ['laughface', 'Funny'], ['bang', 'Wow'], ['drop', 'Aw'], ['star', 'Nice'], ['question2', 'Huh']];

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
/** Words stay whole for line breaks. Joined scripts (Hindi, Arabic) move word by word, never split. */
function Letters({ text }: { text: string }) {
  const long = text.length > 90;
  return <>{text.split(/(\s+)/).map((word, i) => /^\s*$/.test(word) ? word : (
    <span className="word" key={i}>{long || /[\p{Script=Devanagari}\p{Script=Arabic}\p{Script=Bengali}\p{Script=Tamil}]/u.test(word) ? <span className="ltr">{word}</span> : [...graphemes.segment(word)].map((g, k) => <span className="ltr" key={k}>{g.segment}</span>)}</span>))}</>;
}

interface Props { msg: Msg; live: boolean; last: boolean; open: boolean; onTap: (id: number, el: HTMLElement) => void; onReact: (id: number, sprite: string, el: HTMLElement) => void; register: (id: number, el: HTMLElement | null) => void }

export const Bubble = memo(function Bubble({ msg, live, last, open, onTap, onReact, register }: Props) {
  const box = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const mine = msg.from === 'me', r = msg.reading, mood = r && mine ? MOODS[r.mood] : null, two = r?.second && MOODS[r.second];

  useLayoutEffect(() => {
    const el = box.current!; register(msg.id, el);
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight })); ro.observe(el);
    return () => { ro.disconnect(); register(msg.id, null); };
  }, []);
  useEffect(() => {
    if (!mood || !r || !msg.plays) return;
    const letters = [...box.current!.querySelectorAll<HTMLElement>('.ltr')];
    const stop = [perform(mood.motion, box.current!, letters, r.intensity)];
    // The second feeling gets its turn once the first has been heard.
    const later = two ? setTimeout(() => { stop[0](); stop.push(perform(two.motion, box.current!, letters, r.intensity)); }, 3000) : 0;
    return () => { clearTimeout(later); stop.forEach(s => s()); };
  }, [msg.plays, r?.mood, r?.second]);

  const [a, b, ink] = mood ? mood.bubble : ['', '', ''];
  const skin: Skin = mood ? (mood.skin === 'none' && two ? two.skin : mood.skin) : 'none';
  const style = mood ? { '--ba': a, '--bb': two ? mix(two.bubble[0], a, .4) : b, '--bi': ink, '--w': mood.type[0], '--d': `${mood.type[1]}%`, '--s': `${-mood.type[2]}deg` } as React.CSSProperties : undefined;
  return (
    <motion.li className={`row ${mine ? 'mine' : 'theirs'} ${last ? 'last' : ''}`} initial={{ opacity: 0, y: mine ? 70 : 24, scale: mine ? .72 : .6 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      style={{ originX: mine ? 1 : 0, originY: 1 }} transition={{ type: 'spring', stiffness: 420, damping: mine ? 27 : 21 }}>
      <div className="hold">
        <button ref={box} type="button" className={`bubble ${live ? 'live' : ''} skin-${skin}`} data-mood={r?.mood} style={style} onClick={e => onTap(msg.id, e.currentTarget)} aria-expanded={open}
          aria-label={mine ? `You said: ${msg.text}. Replay and react.` : `Nim said: ${msg.text}. React.`}>
          <span className="felt" />
          {mood && <span className="art"><BubbleSkin skin={skin} w={size.w} h={size.h} /></span>}
          <span className="txt" key={r?.mood}><Letters text={msg.text} /></span>
        </button>
        <AnimatePresence>
          {msg.tap && <motion.span className="tapped" key={msg.tap} initial={{ scale: 0, rotate: -50 }} animate={{ scale: 1, rotate: -8 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 15 }}><Sprite name={msg.tap} /></motion.span>}
          {open && <motion.div className="taps" role="group" aria-label="React" initial={{ opacity: 0, scale: .5, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .7, y: 8 }} transition={{ type: 'spring', stiffness: 480, damping: 24 }}>
            {TAPS.map(([s, label], i) => <motion.button key={s} type="button" aria-label={label} aria-pressed={msg.tap === s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .03 * i, type: 'spring', stiffness: 500, damping: 15 }} whileHover={{ scale: 1.32, y: -7 }} whileTap={{ scale: .8 }} onClick={e => onReact(msg.id, s, e.currentTarget)}><Sprite name={s} /></motion.button>)}
          </motion.div>}
        </AnimatePresence>
      </div>
    </motion.li>
  );
});

/** Three dots that type the way Nim feels. */
export function Typing({ sprite, motion: how }: { sprite: string; motion: string }) {
  return <motion.li className="row theirs typing" initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .5, transition: { duration: .12 } }} style={{ originX: 0, originY: 1 }}><span className="sr-only">Nim is typing</span><div className={`bubble dots t-${how}`} aria-hidden="true"><span className="felt" />{[0, 1, 2].map(i => <i key={i} style={{ animationDelay: `${i * .16}s` }}><Sprite name={sprite} /></i>)}</div></motion.li>;
}
