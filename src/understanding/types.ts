export const MOOD_IDS = [
  'hello', 'tired', 'sleepy', 'happy', 'excited', 'love', 'miss', 'sad', 'angry', 'hungry', 'coffee',
  'bored', 'rain', 'morning', 'night', 'stressed', 'calm', 'birthday', 'laugh', 'confused', 'cold', 'hot',
  'scared', 'surprised', 'proud', 'grateful', 'sick', 'music', 'nature', 'curious', 'care',
] as const;
export type MoodId = (typeof MOOD_IDS)[number];
export type Lang = 'en' | 'hg' | 'hi';

/** A small vector drawing, in a 64 x 64 box. Claude can send one for things we never drew. */
export interface Doodle { parts: { d: string; fill: string }[] }

/** What the interface knows about one message. Everything visual is derived from this. */
export interface Reading {
  mood: MoodId;
  /** A second feeling in the same message, if there is one. */
  second?: MoodId;
  /** 0.2 (a hint) to 1 (all caps, many exclamation marks). */
  intensity: number;
  lang: Lang;
  /** Concrete things mentioned, as sprite names: "dog", "plane"... */
  things: string[];
  confidence: number;
  source: 'local' | 'claude';
}
