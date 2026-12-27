import type { Doodle } from '../understanding/types';

/** Hand-drawn props in a 64 x 64 box: [path, fill, stroke?, strokeWidth?]. Used by the canvas, the UI and Nim. */
type Part = [d: string, fill: string, stroke?: string, w?: number];
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const oval = (x: number, y: number, rx: number, ry: number) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const HEART = 'M32 56C10 42 4 30 7 20C10 9 25 7 32 19C39 7 54 9 57 20C60 30 54 42 32 56Z';
const balloon = (c: string, hi: string): Part[] => [['M32 46C30 52 35 55 32 63', 'none', '#ffffffaa', 1.6], [oval(32, 25, 18, 22), c], ['M28 48L36 48L32 44Z', c], [oval(25, 17, 4, 7), hi]];
const q = (c: string): Part[] => [['M20 22C20 8 46 8 46 22C46 33 33 32 33 43', 'none', c, 8], [circle(33, 56, 5), c]];
const face = (c: string): Part[] => [[circle(32, 32, 26), c], ['M17 27Q22 20 27 27M37 27Q42 20 47 27', 'none', '#46200a', 3.6]];

export const SPRITES: Record<string, Part[]> = {
  heart: [[HEART, '#ff3d6e'], ['M16 18C12 22 12 27 14 31', 'none', '#ffffffb0', 4]], heart2: [[HEART, '#ff9dbb']],
  zed: [['M16 16L46 16L18 48L48 48', 'none', '#ffffff', 8]],
  star: [['M32 5L39 24L59 25L43 37L49 57L32 45L15 57L21 37L5 25L25 24Z', '#ffd028', '#ffd028', 5]],
  sparkle: [['M32 4C34 24 40 30 60 32C40 34 34 40 32 60C30 40 24 34 4 32C24 30 30 24 32 4Z', '#fff7d0']],
  smile: [...face('#ffd84a'), ['M18 36Q32 56 46 36Z', '#7a1f1a']], laughface: [...face('#ffd84a'), ['M14 34Q32 64 50 34Z', '#7a1f1a'], ['M10 30C4 38 6 44 11 44C16 44 16 38 10 30ZM54 30C48 38 50 44 55 44C60 44 60 38 54 30Z', '#4db8ff']],
  ha: [['M10 18L10 46M10 32L26 32M26 18L26 46M36 46L44 18L52 46M39 37L49 37', 'none', '#ffffff', 7]],
  drop: [['M32 6C44 24 50 32 50 42A18 18 0 0 1 14 42C14 32 20 24 32 6Z', '#53b4f5'], ['M22 42A10 10 0 0 0 30 51', 'none', '#ffffffb0', 4]],
  flame: [['M32 3C38 16 54 24 52 42C51 54 42 61 32 61C22 61 12 54 12 42C12 32 20 30 21 18C27 21 32 14 32 3Z', '#ff5a1f'], ['M32 28C36 36 43 40 42 48C41 55 37 58 32 58C27 58 22 54 22 48C22 41 30 38 32 28Z', '#ffd13b']],
  ember: [[circle(32, 32, 24), '#ffb13b']], puff: [[circle(24, 36, 16), '#ffffffcc'], [circle(42, 34, 14), '#ffffffcc'], [circle(33, 24, 14), '#ffffffcc']],
  haze: [['M6 32Q19 20 32 32T58 32', 'none', '#ffffff66', 5]],
  pizza: [['M6 16Q32 2 58 16L34 60Z', '#ffc64a'], ['M6 16Q32 2 58 16L55 22Q32 9 9 22Z', '#d98032'], [circle(26, 28, 5), '#d8392b'], [circle(41, 27, 5), '#d8392b'], [circle(33, 43, 4.5), '#d8392b']],
  donut: [[`${circle(32, 32, 27)}${oval(32, 32, 9, 9).replace(/ 1 0 /g, ' 1 1 ')}`, '#d99755'], ['M32 7A25 25 0 1 0 32 57A25 25 0 1 0 32 7ZM32 21A11 11 0 1 1 32 43A11 11 0 1 1 32 21Z', '#ff7fae'], ['M18 20L22 17M44 16L48 20M50 36L49 41M16 40L19 45M36 50L41 49', 'none', '#fff6c9', 3.4]],
  burger: [['M8 28C8 12 56 12 56 28Z', '#e59a43'], ['M6 34L58 34L52 40L44 35L36 41L28 35L20 41L12 36Z', '#79b840'], ['M8 40H56V46Q32 50 8 46Z', '#7a3b1d'], ['M9 48H55Q54 57 46 57H18Q10 57 9 48Z', '#e59a43'], ['M22 21L25 20M34 18L37 19M44 22L47 23', 'none', '#fff1cf', 2.6]],
  ramen: [['M46 4L30 30M54 8L36 30', 'none', '#7a3b1d', 3.4], ['M10 30Q32 18 54 30', '#ffd873', '#f2b63c', 4], [circle(24, 27, 5.5), '#fff'], [circle(24, 27, 2.6), '#ff9a2e'], ['M5 30H59C59 46 48 56 42 57H22C16 56 5 46 5 30Z', '#d8392b'], ['M9 38Q32 45 55 38', 'none', '#ffffffaa', 2.6]],
  cookie: [[circle(32, 32, 26), '#d79a56'], [circle(24, 24, 4.5), '#55290f'], [circle(41, 27, 4), '#55290f'], [circle(31, 42, 5), '#55290f'], [circle(45, 42, 3), '#55290f']],
  cup: [['M46 28H52A8 8 0 0 1 52 46H44', 'none', '#ffffff', 5], ['M10 24H48V42A14 14 0 0 1 34 56H24A14 14 0 0 1 10 42Z', '#ffffff'], [oval(29, 24, 19, 5), '#6b3a1c'], ['M22 16Q18 11 22 6M34 16Q30 11 34 6', 'none', '#ffffffb0', 3]],
  bean: [['M14 44C4 28 22 8 40 12C58 16 60 38 46 50C36 58 20 56 14 44Z', '#5d3219'], ['M20 48C30 40 28 28 44 17', 'none', '#2f1609', 4]],
  tumble: [[circle(32, 32, 25), 'none', '#8a7a54', 3], ['M10 26C26 6 46 50 54 24M12 42C30 60 34 10 52 42M20 12C16 34 50 28 40 55M32 7C54 30 10 34 26 56', 'none', '#8a7a54', 2.6]],
  dust: [[circle(32, 32, 22), '#8a836a88']], snowdot: [[circle(32, 32, 22), '#ffffff']],
  umbrella: [['M32 8V52A7 7 0 0 0 46 52', 'none', '#7a3b1d', 4], ['M4 34C6 4 58 4 60 34Q53 27 46 34Q39 27 32 34Q25 27 18 34Q11 27 4 34Z', '#ff4f4f'], ['M18 34C19 18 26 9 32 8C38 9 45 18 46 34Q39 27 32 34Q25 27 18 34Z', '#ff8a7a']],
  bird: [['M6 26Q18 14 32 32Q46 14 58 26Q44 24 32 40Q20 24 6 26Z', '#4b2f3e']],
  sun: [['M32 2V10M32 54V62M2 32H10M54 32H62M11 11L16 16M48 48L53 53M53 11L48 16M16 48L11 53', 'none', '#ff9d1f', 5], [circle(32, 32, 16), '#ffc928']],
  moon: [['M42 6A27 27 0 1 0 58 44A22 22 0 0 1 42 6Z', '#ffeeb5']],
  comet: [['M2 34L50 26L50 38Z', '#ffffff55'], [circle(51, 32, 7), '#ffffff']],
  scribble: [['M8 34C10 8 34 8 30 30C26 52 8 42 20 26C34 8 58 16 50 36C44 54 26 50 34 34C40 22 58 30 56 48', 'none', '#2c2430', 3.4]],
  bang: [['M32 8L32 38', 'none', '#ff3d3d', 11], [circle(32, 55, 6), '#ff3d3d']],
  paper: [['M14 6H42L52 16V58H14Z', '#ffffff'], ['M42 6V16H52Z', '#cfc9da'], ['M21 26H44M21 35H44M21 44H36', 'none', '#a49cb5', 3]],
  leaf: [['M8 56C4 24 26 6 58 8C60 40 40 60 8 56Z', '#57b685'], ['M8 56C22 40 34 28 48 18', 'none', '#2c7d5a', 3]],
  balloonA: balloon('#ff4f7e', '#ffffff88'), balloonB: balloon('#ffc92e', '#ffffffa0'), balloonC: balloon('#38b6ff', '#ffffff90'),
  streamer: [['M10 8C30 14 6 24 26 30C46 36 22 46 44 56', 'none', '#38d6b0', 6]],
  question: q('#ffffff'), question2: q('#ffd651'),
  flake: [['M32 4V60M8 18L56 46M56 18L8 46M32 14L25 7M32 14L39 7M32 50L25 57M32 50L39 57M17 23L8 26M17 23L15 14M47 41L56 38M47 41L49 50M47 23L56 26M47 23L49 14M17 41L8 38M17 41L15 50', 'none', '#ffffff', 4]],
  flake2: [['M32 8V56M11 20L53 44M53 20L11 44', 'none', '#d6f1ff', 5]],
  ghost: [['M12 58V28C12 0 52 0 52 28V58L45 50L38 58L32 50L26 58L19 50Z', '#f3f0ff'], [oval(25, 27, 4, 6), '#2a1f4a'], [oval(40, 27, 4, 6), '#2a1f4a'], [oval(32, 39, 4, 5), '#2a1f4a']],
  ring: [[circle(32, 32, 28), 'none', '#ffffff', 3]],
  trophy: [['M14 12H6C6 28 14 32 20 32M50 12H58C58 28 50 32 44 32', 'none', '#e0a100', 5], ['M14 6H50V24A18 18 0 0 1 14 24Z', '#ffcb2e'], ['M28 40H36V50H28Z', '#e0a100'], ['M18 50H46V59H18Z', '#7a3b1d'], ['M22 12V24', 'none', '#fff3b8', 4]],
  petal: [['M10 40C10 16 34 6 54 12C54 34 34 56 10 40Z', '#ff9fc0']],
  flower: [[circle(32, 14, 11), '#ff7fae'], [circle(49, 27, 11), '#ff7fae'], [circle(43, 47, 11), '#ff7fae'], [circle(21, 47, 11), '#ff7fae'], [circle(15, 27, 11), '#ff7fae'], [circle(32, 32, 9), '#ffd23f']],
  pill: [['M14 34L34 14A12 12 0 0 1 51 31L31 51A12 12 0 0 1 14 34Z', '#ffffff'], ['M14 34L24 24L41 41L31 51A12 12 0 0 1 14 34Z', '#ff5d5d']],
  germ: [['M32 6V14M32 50V58M6 32H14M50 32H58M14 14L19 19M45 45L50 50M50 14L45 19M19 45L14 50', 'none', '#6f9a1f', 5], [circle(32, 32, 19), '#92bf35'], [circle(26, 29, 3), '#2c3d0b'], [circle(38, 29, 3), '#2c3d0b'], ['M25 39Q32 34 39 39', 'none', '#2c3d0b', 3]],
  note: [['M24 48V12L50 7V42', 'none', '#ffffff', 5], [oval(18, 49, 9, 7), '#ffffff'], [oval(44, 43, 9, 7), '#ffffff']], note2: [['M32 50V8C34 18 48 18 46 32', 'none', '#ffe14d', 5], [oval(24, 51, 10, 8), '#ffe14d']],
  butterfly: [['M32 32C20 4 0 14 8 30C12 38 26 36 32 32C16 38 16 56 26 54C32 52 33 40 32 32Z', '#ff8a3c'], ['M32 32C44 4 64 14 56 30C52 38 38 36 32 32C48 38 48 56 38 54C32 52 31 40 32 32Z', '#ffb03c'], ['M32 22V46M32 22L27 13M32 22L37 13', 'none', '#46200a', 3.4]],
  ladybug: [[circle(32, 16, 9), '#1f1a1c'], [oval(32, 36, 21, 22), '#e2362b'], ['M32 14V58', 'none', '#1f1a1c', 3], [circle(22, 30, 4.4), '#1f1a1c'], [circle(42, 30, 4.4), '#1f1a1c'], [circle(24, 44, 4), '#1f1a1c'], [circle(40, 44, 4), '#1f1a1c']],
  dandelion: [['M32 60V30M32 30L14 16M32 30L24 8M32 30L40 8M32 30L50 16M32 30L10 30M32 30L54 30', 'none', '#ffffff', 2.6], [circle(14, 16, 3), '#fff'], [circle(24, 8, 3), '#fff'], [circle(40, 8, 3), '#fff'], [circle(50, 16, 3), '#fff']],
  paperplane: [['M4 30L60 6L44 56L28 40Z', '#ffffff'], ['M28 40L60 6L4 30Z', '#e6e2f5'], ['M28 40L60 6L30 54Z', '#b7afd4']], letter: [['M4 14H60V52H4Z', '#fff7ec'], ['M4 14L32 36L60 14', 'none', '#dcbfae', 3], [`M32 44C22 38 24 30 32 34C40 30 42 38 32 44Z`, '#ff4f7e']],
  fan: [['M32 58L8 20Q32 0 56 20Z', '#38b6d8'], ['M32 58L20 13M32 58V9M32 58L44 13', 'none', '#ffffffaa', 2.4]],
  gift: [['M8 26H56V58H8Z', '#38b6ff'], ['M5 18H59V29H5Z', '#1f94dc'], ['M27 18H37V58H27Z', '#ffd23f'], ['M32 18C16 18 14 2 24 4C30 5 32 12 32 18C32 12 34 5 40 4C50 2 48 18 32 18Z', 'none', '#ffd23f', 4]],
  dog: [['M14 16C2 14 2 40 12 42L18 24ZM50 16C62 14 62 40 52 42L46 24Z', '#8a5230'], ['M14 30C14 4 50 4 50 30C50 50 42 58 32 58C22 58 14 50 14 30Z', '#d79a56'], [circle(24, 29, 3.4), '#2c1609'], [circle(40, 29, 3.4), '#2c1609'], [oval(32, 40, 6, 4.4), '#2c1609'], ['M32 44V48Q26 52 23 47M32 48Q38 52 41 47', 'none', '#2c1609', 2.6]],
  cat: [['M10 6L26 16H38L54 6V36C54 50 44 58 32 58C20 58 10 50 10 36Z', '#f29b3f'], [oval(23, 33, 3.4, 5), '#2c1609'], [oval(41, 33, 3.4, 5), '#2c1609'], ['M29 42H35L32 45ZM32 45Q28 51 24 47M32 45Q36 51 40 47M4 38L15 40M4 46L15 45M60 38L49 40M60 46L49 45', '#ff7f7f', '#2c1609', 2]],
  plane: [['M4 34L20 36L34 58L41 56L35 37L52 34Q62 31 60 27Q57 23 48 25L34 29L18 12L12 14L22 32L12 35L6 29L2 30Z', '#ffffff', '#5a86c4', 2]],
  book: [['M32 16C22 8 10 9 4 12V52C12 49 24 49 32 56C40 49 52 49 60 52V12C54 9 42 8 32 16Z', '#ffffff', '#c4603a', 4], ['M32 16V54', 'none', '#c4603a', 3], ['M11 22Q19 20 26 25M11 31Q19 29 26 34M53 22Q45 20 38 25M53 31Q45 29 38 34', 'none', '#a49cb5', 2.6]],
  ball: [[circle(32, 32, 26), '#ffffff', '#2c2430', 3], ['M32 21L43 29L39 42H25L21 29Z', '#2c2430'], ['M32 21V7M43 29L56 24M39 42L47 53M25 42L17 53M21 29L8 24', 'none', '#2c2430', 3]],
  coin: [[circle(32, 32, 26), '#e0a100'], [circle(32, 32, 20), '#ffd23f'], ['M32 18V46M39 24Q32 19 26 24Q24 31 32 32Q41 34 38 41Q32 46 25 40', 'none', '#b27a00', 4]],
  phone: [['M20 4H44Q50 4 50 10V54Q50 60 44 60H20Q14 60 14 54V10Q14 4 20 4Z', '#2c2430'], ['M18 11H46V51H18Z', '#6fd0ff'], ['M24 20H40V32H31L26 37V32H24Z', '#ffffff']],
  fish: [['M46 32L62 18V46Z', '#ff7a3c'], ['M4 32C14 10 40 12 50 32C40 52 14 54 4 32Z', '#ff9a4d'], ['M26 17C32 26 32 38 26 47', 'none', '#fff1cf', 4], [circle(15, 29, 3.4), '#2c1609']],
  laptop: [['M12 10H52V42H12Z', '#2c2430'], ['M16 14H48V38H16Z', '#7ee0c8'], ['M4 44H60L56 52H8Z', '#c9c4d4'], ['M22 22L28 26L22 30M32 31H40', 'none', '#134a40', 3]],
};
export type SpriteName = keyof typeof SPRITES;

const paint = (parts: Part[], px: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d')!;
  g.scale(px / 72, px / 72); g.translate(4, 4); g.lineCap = g.lineJoin = 'round';
  for (const [d, fill, stroke, w] of parts) {
    const p = new Path2D(d);
    if (fill !== 'none') { g.fillStyle = fill; g.fill(p, 'evenodd'); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = w ?? 3; g.stroke(p); }
  }
  return c;
};
const cache = new Map<string, HTMLCanvasElement>();
/** Rasterised once, then only blitted. */
export const spriteBitmap = (name: string) => {
  if (!cache.has(name)) cache.set(name, paint(SPRITES[name] ?? SPRITES.sparkle, 144));
  return cache.get(name)!;
};
export const doodleBitmap = (d: Doodle) => paint(d.parts.map(p => [p.d, p.fill] as Part), 144);
const glyphs = new Map<string, HTMLCanvasElement>();
export const glyphBitmap = (ch: string, color: string) => {
  const k = ch + color;
  if (!glyphs.has(k)) {
    if (glyphs.size > 300) glyphs.clear();
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d')!;
    g.font = '700 64px "Roboto Flex", "Anek Devanagari", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(ch, 48, 52);
    glyphs.set(k, c);
  }
  return glyphs.get(k)!;
};
