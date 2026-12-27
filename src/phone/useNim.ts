import { useCallback, useEffect, useRef, useState } from 'react';
import type { Msg } from '../components/Bubble';
import { MOODS } from '../engine/moods';
import { blip, playMood } from '../engine/sound';
import { COLLECTABLE } from '../components/PatchBook';
import { merge, readWithClaude, warmUp } from '../understanding/ai';
import { understandLocally } from '../understanding/local';
import { localReply } from '../understanding/replies';
import type { Doodle, MoodId, Reading } from '../understanding/types';

export interface Saved { msgs?: Msg[]; draft?: string }
export interface Now { mood: MoodId; second?: MoodId; beat: number }
const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const hello: Msg[] = [{ id: 1, from: 'nim', text: 'hi! text me how you feel', plays: 0 }];

/** The conversation, with no idea what it looks like: `perform` is told what to act out. */
export function useNim(saved: Saved, perform: (r: Reading, id: number | null, text: string, doodle?: Doodle) => void) {
  const [msgs, setMsgs] = useState<Msg[]>(saved.msgs?.length ? saved.msgs.map(m => ({ ...m, plays: 0 })) : hello);
  const [draft, setDraft] = useState(saved.draft ?? '');
  const [now, setNow] = useState<Now>({ mood: 'hello', beat: 0 });
  const [typing, setTyping] = useState(false);
  const [found, setFound] = useState<Set<MoodId>>(() => new Set((store.get('nim-found') ?? 'hello').split(',').filter((x): x is MoodId => COLLECTABLE.includes(x as MoodId))));
  const latest = useRef(msgs), nextId = useRef(Math.max(...msgs.map(m => m.id)) + 1), turn = useRef(0), stopAsk = useRef<AbortController | null>(null), act = useRef(perform);
  latest.current = msgs; act.current = perform;
  useEffect(warmUp, []);
  useEffect(() => { (window as any).claude?.hot?.snapshot?.(() => ({ msgs: latest.current, draft })); }, [draft, msgs]);

  const react = useCallback((r: Reading, id: number | null, text: string, doodle?: Doodle) => {
    setNow(n => ({ mood: r.mood, second: r.second, beat: n.beat + 1 }));
    act.current(r, id, text, doodle);
    playMood(MOODS[r.mood], r.intensity);
    if (r.mood !== 'care') setFound(f => { const n = new Set(f).add(r.mood); if (r.second && r.second !== 'care') n.add(r.second); if (n.size === f.size) return f; store.set('nim-found', [...n].join(',')); return n; });
  }, []);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim(); if (!text) return;
    const mine = ++turn.current, id = nextId.current++;
    stopAsk.current?.abort(); // only the newest text gets an answer
    const ctl = stopAsk.current = new AbortController();
    const history = latest.current.map(m => ({ from: m.from, text: m.text }));
    const first = understandLocally(text);
    setDraft('');
    setMsgs(l => [...l.slice(-118), { id, from: 'me', text, reading: first, plays: 1 }]);
    requestAnimationFrame(() => { if (mine === turn.current) react(first, id, text); });
    setTyping(true);
    const giveUp = setTimeout(() => ctl.abort(), 14000);
    const [ai] = await Promise.all([first.mood === 'care' ? null : readWithClaude(text, history, ctl.signal), wait(1200 + Math.min(900, text.length * 14))]);
    clearTimeout(giveUp);
    if (mine !== turn.current) return;
    const final = ai ? merge(first, ai) : first;
    if (ai && (ai.mood !== first.mood || ai.second !== first.second || ai.doodle)) {
      const same = ai.mood === first.mood && ai.second === first.second;
      setMsgs(l => l.map(m => m.id === id ? { ...m, reading: final, plays: m.plays + (same ? 0 : 1) } : m));
      react(final, id, text, ai.doodle);
    }
    setTyping(false);
    setMsgs(l => [...l, { id: nextId.current++, from: 'nim', text: ai && final.mood !== 'care' ? ai.reply : localReply(final), plays: 0 }]);
    blip(MOODS[final.mood].notes[0]);
  }, [react]);

  const replay = useCallback((id: number) => {
    const m = latest.current.find(x => x.id === id);
    if (m?.from !== 'me' || !m.reading) return;
    setMsgs(l => l.map(x => x.id === id ? { ...x, plays: x.plays + 1 } : x)); react(m.reading, id, m.text);
  }, [react]);
  const tapback = useCallback((id: number, tap: string) => setMsgs(l => l.map(m => m.id === id ? { ...m, tap: m.tap === tap ? undefined : tap } : m)), []);
  const feel = useCallback((mood: MoodId) => react({ mood, intensity: .75, lang: 'en', things: [], confidence: 1, source: 'local' }, null, MOODS[mood].label), [react]);
  return { msgs, draft, setDraft, now, typing, found, send, replay, tapback, feel };
}
