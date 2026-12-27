import { useImperativeHandle, useLayoutEffect, useRef, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Mood } from '../engine/moods';
import { nudge } from '../engine/motion';
import { Sprite } from './Nim';

export interface ComposerHandle { kick(m: Mood['motion'], power: number): void; focus(): void; el(): HTMLElement | null }
interface Props { value: string; onChange: (v: string) => void; onSend: (v: string) => void; placeholder: string; peek: Mood | null; suggestions: string[]; handle: Ref<ComposerHandle> }

export function Composer({ value, onChange, onSend, placeholder, peek, suggestions, handle }: Props) {
  const field = useRef<HTMLTextAreaElement>(null), shell = useRef<HTMLDivElement>(null);
  useImperativeHandle(handle, () => ({ kick: (m, p) => nudge(m, shell.current, p), focus: () => field.current?.focus(), el: () => shell.current }));
  useLayoutEffect(() => { const t = field.current!; t.style.height = 'auto'; t.style.height = `${Math.min(132, t.scrollHeight)}px`; }, [value]);
  const ready = !!value.trim();
  return (
    <form className="composer" onSubmit={e => { e.preventDefault(); onSend(value); }}>
      <div className="tries" role="group" aria-label="Suggestions">{suggestions.map(s => <button key={s} type="button" onClick={() => onSend(s)}><span>{s}</span></button>)}</div>
      <div ref={shell} className="shell" style={peek ? { '--peek': peek.bubble[0], '--peek2': peek.bubble[1] } as React.CSSProperties : undefined} data-peek={!!peek}>
        <textarea ref={field} id="message" rows={1} value={value} maxLength={600} placeholder={placeholder} aria-label="Message" enterKeyHint="send" autoComplete="off"
          onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(value); } }} />
        <motion.button type="submit" className="send" aria-label="Send" disabled={!ready} animate={{ scale: ready ? 1 : .82, rotate: ready ? 0 : -8 }} whileHover={{ scale: 1.1 }} whileTap={{ scale: .78, y: -6 }} transition={{ type: 'spring', stiffness: 460, damping: 17 }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {peek ? <motion.span key={peek.sprite} initial={{ y: 26, scale: .4 }} animate={{ y: 0, scale: 1 }} exit={{ y: -26, scale: .4 }} transition={{ type: 'spring', stiffness: 420, damping: 20 }}><Sprite name={peek.sprite} /></motion.span>
              : <motion.span key="arrow" initial={{ y: 26 }} animate={{ y: 0 }} exit={{ y: -26 }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg></motion.span>}
          </AnimatePresence>
        </motion.button>
      </div>
    </form>
  );
}
