import { EMOJI, HINGLISH, LESS, LEXICON, MORE, NEGATORS, NEUTRAL, OPPOSITE, PAST, POST_NEGATORS, THINGS, TURNS } from './lexicon';
import type { Lang, MoodId, Reading } from './types';

interface Entry { mood: MoodId | null; seq: string[][]; weight: number }

const strip = (s: string) => s.normalize('NFC').toLowerCase().replace(/[’'`]/g, '');
const entries: Entry[] = [];
const addAll = (mood: MoodId | null, list: string) => {
  for (const raw of list.split(',')) {
    const [, phrase, w] = /^\s*(.*?)(?::([\d.]+))?\s*$/s.exec(raw)!;
    if (!phrase) continue;
    const seq = phrase.split(/\s+/).map(t => t.split('|'));
    entries.push({ mood, seq, weight: w ? +w : seq.length > 1 ? 1.4 : 1 });
  }
};
for (const [mood, list] of Object.entries(LEXICON)) addAll(mood as MoodId, list);
addAll(null, NEUTRAL);
entries.sort((a, b) => b.seq.length - a.seq.length || b.weight - a.weight);

/** Single words worth forgiving a typo in. */
const typoTargets = entries.filter(e => e.mood && e.mood !== 'care' && e.seq.length === 1 && e.weight >= .8)
  .flatMap(e => e.seq[0].filter(w => /^[a-z]{5,}$/.test(w)).map(w => ({ w, e })));
const REAL_WORDS = new Set('meeting hungary fired hired wired tried board angel danger ranger hanger lover glove below study story stone stole sleeve bread breath great other mother things thinks thing think would could should might night eight light right sight fight father cooler bigger dinners single signs party'.split(' '));

const emojiMood = new Map<string, MoodId>();
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
const bare = (s: string) => s.replace(/[\uFE0F\u{1F3FB}-\u{1F3FF}]/gu, '');
for (const [mood, list] of EMOJI) for (const { segment } of seg.segment(list)) emojiMood.set(bare(segment), mood);

const thingOf = new Map<string, string>();
for (const [thing, list] of Object.entries(THINGS)) for (const w of list.split(',')) thingOf.set(w.trim(), thing);

/** Damerau-Levenshtein, but only answers "is it one slip away?" */
function oneSlip(a: string, b: string): 'swap' | 'edit' | null {
  if (a === b || Math.abs(a.length - b.length) > 1) return null;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return 'swap';
    return a.slice(i + 1) === b.slice(i + 1) ? 'edit' : null;
  }
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  return s.slice(i) === l.slice(i + 1) ? 'edit' : null;
}

const hit = (token: string, options: string[]) => options.some(o =>
  o === '<n>' ? /^\d{1,3}$/.test(token)
  : o.includes('*') ? (o.endsWith('*') && o.indexOf('*') === o.length - 1 ? token.startsWith(o.slice(0, -1)) : new RegExp('^' + o.replace(/\*/g, '.*') + '$').test(token))
  : token === o);

/** "sooooo" is "so", "yayyy" is "yay", "happpyyy" is "happy". */
function settle(token: string): string {
  if (!/(.)\1\1/u.test(token)) return token;
  // Each stretched letter may have been single or double; take the first spelling we know.
  let options = [''];
  for (const run of token.match(/(.)\1*/gu)!) {
    const c = [...run][0];
    const keep = [...run].length > 2 ? [c, c + c] : [run];
    options = options.flatMap(o => keep.map(k => o + k)).slice(0, 32);
  }
  return options.find(t => entries.some(e => e.seq.length === 1 && hit(t, e.seq[0]))) ?? options[0];
}

export function understandLocally(text: string): Reading {
  const clean = strip(text);
  const words: string[] = [];
  const emojis: string[] = [];
  const breaks = new Set<number>();
  // Sentence ends matter: "Not now. I'm sleepy" is still sleepy.
  for (const m of clean.matchAll(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\p{L}\p{M}]+|\p{N}+|[.!?;,\n]/gu)) {
    const t = m[0];
    if (/^\p{Extended_Pictographic}/u.test(t)) emojis.push(bare(t));
    else if (/^[.!?;,\n]$/.test(t)) breaks.add(words.length);
    else words.push(settle(t));
  }
  if (/(^|\s)(:\)|:-\)|:d|\^_\^)/.test(clean)) emojis.push('😊');
  if (/(^|\s)(:\(|:'\(|:-\()/.test(clean)) emojis.push('😢');
  if (/<3/.test(clean)) emojis.push('❤');

  const score = new Map<MoodId, number>();
  const first = new Map<MoodId, number>();
  const add = (m: MoodId, w: number, at: number) => { score.set(m, (score.get(m) ?? 0) + w); if (!first.has(m) || w > 0 && at < first.get(m)!) first.set(m, at); };

  const used = new Array(words.length).fill(false);
  const turnAt = words.findIndex((w, i) => i > 0 && TURNS.has(w));
  const pastAt = words.findIndex(w => PAST.has(w));

  const apply = (e: Entry, from: number, to: number, scale: number) => {
    if (!e.mood) return;
    let w = e.weight * scale;
    if (turnAt > 0) w *= to < turnAt ? .7 : 1.35;
    if (pastAt >= 0 && pastAt < from && (turnAt < 0 || from < turnAt) && turnAt > 0) w *= .6;
    // A negator just before, in the same clause, or just after (Hindi word order).
    let no = false;
    if (e.mood !== 'care') {
      for (let k = from - 1; k >= Math.max(0, from - 4); k--) {
        if (breaks.has(k + 1) || TURNS.has(words[k])) break;
        if (NEGATORS.has(words[k]) && !used[k]) { no = !no; }
      }
      if (/^no$/.test(words[from + 0]) === false) for (let k = to + 1; k <= Math.min(words.length - 1, to + 3); k++) {
        if (breaks.has(k) || TURNS.has(words[k])) break;
        if (POST_NEGATORS.has(words[k]) && !used[k]) { no = true; break; }
      }
      if (from >= 2 && words[from - 1] === 'longer' && words[from - 2] === 'no') no = true;
    }
    if (no) { const o = OPPOSITE[e.mood]; if (o) add(o, w * .85, from); }
    else add(e.mood, w, from);
  };

  for (const e of entries) {
    const n = e.seq.length;
    for (let i = 0; i + n <= words.length; i++) {
      // Phrases may skip one word: "sick (and) tired", "love (all of) you" stays out.
      const at: number[] = [];
      let k = i, slack = n > 1 ? 1 : 0;
      for (let j = 0; j < n; ) {
        if (k >= words.length || used[k] || (j > 0 && breaks.has(k))) break;
        if (hit(words[k], e.seq[j])) { at.push(k); j++; k++; }
        else if (j > 0 && slack-- > 0 && !NEGATORS.has(words[k])) k++;
        else break;
      }
      if (at.length < n) continue;
      at.forEach(p => { used[p] = true; });
      apply(e, at[0], at[n - 1], 1);
    }
  }
  words.forEach((w, i) => {
    if (used[i] || w.length < 5 || REAL_WORDS.has(w) || !/^[a-z]+$/.test(w)) return;
    for (const { w: target, e } of typoTargets) {
      const slip = oneSlip(w, target);
      if (slip === 'swap' || (slip === 'edit' && w.length >= 6 && w[0] === target[0])) { used[i] = true; apply(e, i, i, .8); break; }
    }
  });
  emojis.forEach((e, i) => {
    const m = emojiMood.get(e) ?? emojiMood.get([...e][0]);
    if (m) add(m, 1.25 / (1 + i * .3), words.length + i);
  });

  // Tears plus laughter is laughter.
  if ((score.get('laugh') ?? 0) >= 1 && score.has('sad')) { score.set('laugh', score.get('laugh')! + score.get('sad')! * .5); score.delete('sad'); }
  // A greeting is only the mood when nothing else was said.
  if (score.size > 1 && score.has('hello')) score.set('hello', score.get('hello')! * .4);

  const ranked = [...score].filter(([, s]) => s > .3).sort((a, b) => b[1] - a[1] || first.get(a[0])! - first.get(b[0])!);
  const things = [...new Set([...words, ...emojis].map(w => thingOf.get(w)).filter((t): t is string => !!t))];

  const letters = text.replace(/[^\p{L}]/gu, '');
  const caps = /[A-Z]/.test(letters) && letters.length > 3 && letters === letters.toUpperCase();
  let intensity = .55 + (words.some(w => MORE.has(w)) ? .15 : 0) - (words.some(w => LESS.has(w)) ? .22 : 0)
    + Math.min(.2, (text.match(/!/g)?.length ?? 0) * .08) + (caps ? .25 : 0) + (/(\p{L})\1\1/u.test(text) ? .12 : 0) + Math.min(.15, Math.max(0, emojis.length - 1) * .05);
  intensity = Math.max(.25, Math.min(1, intensity));

  const lang: Lang = /\p{Script=Devanagari}/u.test(text) ? 'hi' : words.filter(w => HINGLISH.has(w)).length >= Math.min(2, Math.max(1, words.length / 3)) ? 'hg' : 'en';

  if (score.has('care')) return { mood: 'care', intensity: .4, lang, things: [], confidence: 1, source: 'local' };
  const [top, next] = ranked;
  if (!top) return { mood: caps && /!/.test(text) ? 'surprised' : 'curious', intensity, lang, things, confidence: 0, source: 'local' };
  return {
    mood: top[0],
    second: next && next[0] !== 'hello' && next[1] >= top[1] * .42 && next[1] >= .55 ? next[0] : undefined,
    intensity, lang, things, confidence: Math.min(1, top[1] / 1.6), source: 'local',
  };
}
