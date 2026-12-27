import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { MOODS } from '../engine/moods';
import { MOOD_IDS, type MoodId } from '../understanding/types';
import { BubbleSkin } from './BubbleSkin';
import { Sprite } from './Nim';

export const COLLECTABLE: MoodId[] = MOOD_IDS.filter(m => m !== "care");
/** Every feeling found so far, kept as a felt patch. */
export function PatchBook({ found, onClose, onPlay }: { found: Set<MoodId>; onClose: () => void; onPlay: (m: MoodId) => void }) {
  const shut = useRef<HTMLButtonElement>(null);
  useEffect(() => { shut.current?.focus({ preventScroll: true }); const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <motion.section className="book" role="dialog" aria-label="Feelings found" initial={{ y: '102%' }} animate={{ y: 0 }} exit={{ y: '102%' }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
      <header><div><h2>{found.size} of {COLLECTABLE.length} feelings found</h2><p>{found.size === COLLECTABLE.length ? 'That’s all of them. Nim is very impressed.' : 'Tap one to feel it again. The blank ones are clues.'}</p></div>
        <button ref={shut} type="button" className="icon" onClick={onClose} aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button></header>
      <ul>{COLLECTABLE.map((id, i) => { const m = MOODS[id], has = found.has(id); return <li key={id}>{has
        ? <motion.button type="button" className="patch" style={{ '--ba': m.bubble[0], '--bb': m.bubble[1] } as React.CSSProperties} onClick={() => onPlay(id)} whileHover={{ rotate: i % 2 ? 4 : -4, scale: 1.05 }} whileTap={{ scale: .92 }}><span className="felt" /><span className="art"><BubbleSkin skin={m.skin} w={118} h={74} /></span><Sprite name={m.sprite} /><b>{m.label}</b></motion.button>
        : <div className="patch blank"><span>{m.hint}</span></div>}</li>; })}</ul>
    </motion.section>
  );
}
