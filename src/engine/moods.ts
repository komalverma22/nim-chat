import type { MoodId } from '../understanding/types';
import type { Emitter } from './particles';
import type { MotionName } from './motion';

/** A pose is just numbers, so any face can melt into any other. Unlisted values fall back to REST. */
export const REST = {
  w: 240, h: 212, lean: 0, sag: 0, y: 0, rot: 0,
  open: 1, eye: 1, lid: 1, hearts: 0, spiral: 0, px: 0, py: 0,
  brow: 0, ba: 0, by: 0, mw: 20, mc: 13, mo: 0, cheek: .45, tears: 0,
  lx: -30, ly: 44, rx: 30, ry: 44, top: 0,
};
export type Pose = typeof REST;
export type Gesture = 'breathe' | 'doze' | 'yawn' | 'hop' | 'beat' | 'weep' | 'fume' | 'chew' | 'look' | 'shiver' | 'melt' | 'sway' | 'startle' | 'giggle' | 'wave' | 'fret' | 'dance' | 'sip';
export type Topper = 'sprout' | 'party' | 'beanie' | 'nightcap' | 'flame' | 'flower' | 'crown' | 'phones' | 'icepack' | 'cloud' | 'chef' | 'none';
export type Held = 'heart' | 'coffee' | 'umbrella' | 'burger' | 'letter' | 'trophy' | 'fan' | 'gift' | 'none';
export type SceneId = 'sun' | 'dawn' | 'bigsun' | 'moon' | 'clouds' | 'greyclouds' | 'cup' | 'cake' | 'flames' | 'frost' | 'grass' | 'tangle' | 'rainbow' | 'bars' | 'eyes';
export type Skin = 'none' | 'grass' | 'rain' | 'flames' | 'snow' | 'candles' | 'coffee' | 'stars' | 'dawn' | 'hearts' | 'drips' | 'confetti' | 'tangle' | 'crumbs' | 'staff' | 'spots';

export interface Mood {
  label: string;
  /** Clue in the patch book until it is found. */
  hint: string;
  status: string;
  placeholder: string;
  sky: [string, string]; dusk: [string, string];
  ground: [string, string];
  body: string;
  bubble: [string, string, string];
  type: [weight: number, width: number, slant: number];
  /** Night-like moods switch the lights off in both themes. */
  dark?: boolean; dim?: number;
  pose: Partial<Pose>; gesture: Gesture; topper: Topper; held?: Held;
  scenes: SceneId[]; skin: Skin; motion: MotionName;
  fx: Emitter[]; sprite: string;
  notes: number[]; voice: OscillatorType; pace: number;
}

export const MOODS: Record<MoodId, Mood> = {
  hello: { label: 'Hello', hint: 'Say hi', status: 'happy to see you', placeholder: 'Text Nim anything',
    sky: ['#74c3ff', '#d3efff'], dusk: ['#0d2740', '#2a5a7c'], ground: ['#86cc5e', '#254d2f'], body: '#ffb62e', bubble: ['#2f8df5', '#56b1ff', '#ffffff'], type: [450, 100, 0],
    pose: { ry: -74, rx: 46, mo: 12, mw: 24, cheek: .7 }, gesture: 'wave', topper: 'sprout', scenes: ['sun', 'clouds'], skin: 'none', motion: 'pop', fx: [{ s: 'butterfly', mode: 'wander', rate: .5, max: 3, size: [22, 30] }], sprite: 'butterfly', notes: [67, 72, 76], voice: 'sine', pace: .11 },
  tired: { label: 'Tired', hint: 'Battery at 2%', status: 'running on fumes with you', placeholder: 'Type slowly, no rush',
    sky: ['#8a9bc4', '#c9cfe2'], dusk: ['#161b34', '#343d63'], ground: ['#7f8db4', '#20274a'], body: '#7d95e0', bubble: ['#2c47b5', '#3f63d6', '#f1f4ff'], type: [300, 88, -4], dim: .15,
    pose: { w: 292, h: 158, sag: 20, open: .3, py: 5, mc: -4, mw: 16, ba: -7, brow: .8, lx: -44, ly: 58, rx: 44, ry: 58, top: 58, cheek: .2, lid: -1 }, gesture: 'yawn', topper: 'sprout', scenes: ['clouds'], skin: 'none', motion: 'droop', fx: [{ s: 'zed', mode: 'rise', from: 'nim', rate: 1.1, max: 8, size: [16, 42] }], sprite: 'zed', notes: [60, 57, 53], voice: 'triangle', pace: .32 },
  sleepy: { label: 'Sleepy', hint: 'Where are the pillows?', status: 'asleep, but listening', placeholder: 'Whisper something',
    sky: ['#1c1f52', '#4a4a92'], dusk: ['#0b0d2c', '#2c2d68'], ground: ['#2c2d66', '#191a44'], body: '#a9a2ee', bubble: ['#3a358f', '#6660c4', '#f4f1ff'], type: [280, 94, -6], dark: true, dim: .12,
    pose: { w: 280, h: 168, sag: 14, open: 0, lid: -1, mc: 6, mw: 10, lx: -36, ly: 54, rx: 36, ry: 54, cheek: .6, rot: -5 }, gesture: 'doze', topper: 'nightcap', scenes: ['moon'], skin: 'stars', motion: 'breathe', fx: [{ s: 'zed', mode: 'rise', from: 'nim', rate: .9, max: 7, size: [18, 48] }, { s: 'sparkle', mode: 'twinkle', rate: 3, max: 14, size: [6, 14] }], sprite: 'zed', notes: [64, 60, 57, 52], voice: 'sine', pace: .36 },
  happy: { label: 'Happy', hint: 'The good kind of day', status: 'bouncing in place', placeholder: 'What else is good?',
    sky: ['#ffc83d', '#ffeeb0'], dusk: ['#4a2c08', '#9a6414'], ground: ['#ff9e4f', '#6b3c14'], body: '#ff7f6b', bubble: ['#ff9d1f', '#ffc845', '#4a2400'], type: [700, 112, 0],
    pose: { w: 222, h: 236, open: 0, lid: 1, mo: 24, mw: 32, mc: 12, cheek: 1, lx: -48, ly: -52, rx: 48, ry: -52 }, gesture: 'hop', topper: 'flower', scenes: ['sun'], skin: 'confetti', motion: 'bounce', fx: [{ s: 'confetti', mode: 'burst', from: 'bubble', burst: 70, rate: 4, max: 130, size: [8, 15], collide: 'stick' }], sprite: 'smile', notes: [67, 71, 74, 79], voice: 'triangle', pace: .09 },
  excited: { label: 'Excited', hint: 'Can hardly wait', status: 'vibrating slightly', placeholder: 'TELL ME MORE',
    sky: ['#ff5d8f', '#ffc9a3'], dusk: ['#4a0f2c', '#a23a3f'], ground: ['#ffd23f', '#6a4a10'], body: '#19c3b1', bubble: ['#ff3d77', '#ff7a4d', '#ffffff'], type: [900, 122, 0],
    pose: { w: 208, h: 252, eye: 1.25, mo: 30, mw: 30, mc: 10, cheek: .9, lx: -52, ly: -78, rx: 52, ry: -78 }, gesture: 'hop', topper: 'sprout', scenes: [], skin: 'confetti', motion: 'launch', fx: [{ s: ['confetti', 'star', 'streamer'], mode: 'burst', from: 'bubble', burst: 80, rate: 0, max: 130, size: [9, 22], collide: 'stick' }, { s: 'star', mode: 'rise', rate: 3, max: 16, size: [12, 26] }], sprite: 'star', notes: [72, 76, 79, 84, 88], voice: 'square', pace: .07 },
  love: { label: 'Love', hint: 'Three little words', status: 'heart going boom boom', placeholder: 'Say it again',
    sky: ['#ff8fb4', '#ffdbe6'], dusk: ['#451028', '#8f2f57'], ground: ['#f7628f', '#6a1a3a'], body: '#ff9fb8', bubble: ['#f0366d', '#ff7fa3', '#ffffff'], type: [560, 104, -3],
    pose: { hearts: 1, mc: 16, mw: 24, cheek: 1, rx: 4, ry: 46, lx: -6, ly: 30, h: 220 }, gesture: 'beat', topper: 'flower', held: 'heart', scenes: [], skin: 'hearts', motion: 'heartbeat', fx: [{ s: ['heart', 'heart2'], mode: 'rise', from: 'bubble', burst: 14, rate: 5, max: 34, size: [12, 40] }], sprite: 'heart', notes: [65, 69, 72, 76], voice: 'sine', pace: .17 },
  miss: { label: 'Missing you', hint: 'Someone far away', status: 'looking out of the window', placeholder: 'Tell them, maybe?',
    sky: ['#6b6fb8', '#f3b7c4'], dusk: ['#1e1d47', '#7c4364'], ground: ['#59589c', '#26234f'], body: '#f2a7b5', bubble: ['#7a5bb8', '#d982a8', '#ffffff'], type: [380, 98, -7],
    pose: { open: .8, px: 9, py: -9, mc: -5, mw: 14, ba: -9, brow: .9, eye: 1.1, lean: 14, rot: 3, rx: 8, ry: 8, tears: .4 }, gesture: 'sway', topper: 'sprout', held: 'letter', scenes: ['moon'], skin: 'hearts', motion: 'reach', fx: [{ s: ['paperplane', 'heart2'], mode: 'drift', from: 'bubble', rate: 1.2, max: 10, size: [16, 34] }], sprite: 'paperplane', notes: [69, 67, 64, 62], voice: 'sine', pace: .3 },
  sad: { label: 'Sad', hint: 'Grey behind the eyes', status: 'sitting with you', placeholder: 'I’m here',
    sky: ['#6f93b8', '#c0d3e2'], dusk: ['#11243a', '#345a7b'], ground: ['#5e82a4', '#1c3750'], body: '#78a9d8', bubble: ['#3b6ea3', '#6b9fce', '#ffffff'], type: [340, 94, -5], dim: .1,
    pose: { w: 256, h: 188, sag: 10, open: .75, py: 7, ba: -13, brow: 1, mc: -13, mw: 20, tears: 1, lx: -20, ly: 52, rx: 20, ry: 52, top: 66, cheek: .3 }, gesture: 'weep', topper: 'sprout', scenes: ['greyclouds'], skin: 'rain', motion: 'sink', fx: [{ s: 'rain', mode: 'rain', rate: 26, max: 60, size: [10, 18], collide: 'splash' }], sprite: 'drop', notes: [64, 63, 60, 55], voice: 'sine', pace: .34 },
  angry: { label: 'Angry', hint: 'Hot-headed', status: 'steam coming out of the ears', placeholder: 'LET IT OUT',
    sky: ['#e8391f', '#ff9a5a'], dusk: ['#3a0705', '#93200f'], ground: ['#8f1a10', '#430a06'], body: '#f04a2c', bubble: ['#c31508', '#ff5b1f', '#ffffff'], type: [1000, 130, 0],
    pose: { w: 262, h: 196, open: .62, eye: .95, ba: 17, brow: 1, by: 7, mc: -9, mw: 28, mo: 9, lx: -42, ly: 14, rx: 42, ry: 14, cheek: .9 }, gesture: 'fume', topper: 'flame', scenes: ['flames'], skin: 'flames', motion: 'rage', fx: [{ s: 'ember', mode: 'rise', from: 'bottom', rate: 16, max: 60, size: [3, 10] }, { s: 'puff', mode: 'rise', from: 'nim', rate: 2.5, max: 10, size: [16, 40] }], sprite: 'flame', notes: [45, 44, 45, 39], voice: 'sawtooth', pace: .09 },
  hungry: { label: 'Hungry', hint: 'Rumble rumble', status: 'eyeing your message', placeholder: 'What are we eating?',
    sky: ['#ff8552', '#ffdca0'], dusk: ['#43190a', '#97491c'], ground: ['#e4502f', '#5e1f10'], body: '#ffcf4a', bubble: ['#e2502c', '#ff9a42', '#ffffff'], type: [640, 116, 0],
    pose: { w: 262, h: 210, mo: 22, mw: 30, mc: 9, eye: 1.12, py: 3, cheek: .9, rx: 22, ry: -8, lx: -34, ly: 40 }, gesture: 'chew', topper: 'chef', held: 'burger', scenes: [], skin: 'crumbs', motion: 'bitten', fx: [{ s: ['pizza', 'donut', 'ramen', 'burger', 'cookie'], mode: 'tomouth', rate: 2.2, max: 12, size: [34, 58] }], sprite: 'pizza', notes: [60, 60, 67, 60], voice: 'square', pace: .13 },
  coffee: { label: 'Coffee', hint: 'Something warm in a cup', status: 'putting the kettle on', placeholder: 'Milk? Sugar?',
    sky: ['#c58a5c', '#f2d9b8'], dusk: ['#2a170c', '#6e4527'], ground: ['#7a4a2b', '#371f11'], body: '#f3e0c2', bubble: ['#5d3219', '#8a5230', '#fff4e4'], type: [540, 100, 0],
    pose: { mc: 12, mw: 18, open: .55, lid: 1, cheek: .8, rx: 6, ry: 2, lx: -34, ly: 40 }, gesture: 'sip', topper: 'sprout', held: 'coffee', scenes: ['cup'], skin: 'coffee', motion: 'slosh', fx: [{ s: 'bean', mode: 'fall', rate: 2.2, max: 14, size: [14, 24] }], sprite: 'cup', notes: [55, 59, 62, 66], voice: 'triangle', pace: .14 },
  bored: { label: 'Bored', hint: 'Watching paint dry', status: 'counting ceiling tiles', placeholder: '…',
    sky: ['#b9b5a6', '#e4e1d6'], dusk: ['#23221d', '#4f4c42'], ground: ['#9d9988', '#38362d'], body: '#c3bd9f', bubble: ['#7d7867', '#a7a28e', '#ffffff'], type: [360, 140, 0],
    pose: { w: 300, h: 142, sag: 16, open: .45, px: 11, py: -3, mc: 0, mw: 16, lx: -48, ly: 40, rx: 48, ry: 40, cheek: .1, top: 40 }, gesture: 'look', topper: 'sprout', scenes: [], skin: 'none', motion: 'yawn', fx: [{ s: 'tumble', mode: 'roll', rate: .35, max: 2, size: [44, 60] }, { s: 'dust', mode: 'drift', rate: 1, max: 9, size: [4, 9] }], sprite: 'tumble', notes: [55, 55, 54], voice: 'triangle', pace: .42 },
  rain: { label: 'Rain', hint: 'Bring an umbrella', status: 'under a very small umbrella', placeholder: 'Puddles or window seat?',
    sky: ['#4f6d7d', '#a9bfc4'], dusk: ['#0f1e27', '#34515d'], ground: ['#4b7568', '#18332d'], body: '#ffd84a', bubble: ['#2f6078', '#5f98ab', '#ffffff'], type: [420, 100, -4], dim: .08,
    pose: { mc: 9, open: .95, py: -7, rx: 28, ry: -52, cheek: .5 }, gesture: 'look', topper: 'none', held: 'umbrella', scenes: ['greyclouds'], skin: 'rain', motion: 'patter', fx: [{ s: 'rain', mode: 'rain', rate: 80, max: 130, size: [14, 28], collide: 'splash' }], sprite: 'umbrella', notes: [76, 71, 74, 69, 72], voice: 'sine', pace: .15 },
  morning: { label: 'Good morning', hint: 'Before the first alarm', status: 'stretching', placeholder: 'What’s the plan today?',
    sky: ['#ff9d6e', '#ffe9a8'], dusk: ['#3a2350', '#d07a58'], ground: ['#f0b849', '#5c4322'], body: '#ffd363', bubble: ['#ff8a4f', '#ffc764', '#4b1f00'], type: [480, 108, 0],
    pose: { h: 238, w: 218, open: .7, mc: 14, mw: 20, cheek: .8, lx: -46, ly: -66, rx: 46, ry: -66 }, gesture: 'yawn', topper: 'sprout', scenes: ['dawn', 'clouds'], skin: 'dawn', motion: 'rise', fx: [{ s: 'bird', mode: 'cross', rate: .8, max: 6, size: [20, 36] }], sprite: 'sun', notes: [60, 64, 67, 72, 76], voice: 'sine', pace: .18 },
  night: { label: 'Good night', hint: 'After the last train', status: 'turning the lights down', placeholder: 'One more thing before bed?',
    sky: ['#0a1440', '#30427f'], dusk: ['#050a24', '#1d2a5e'], ground: ['#1a2a5c', '#0e1838'], body: '#8fb4ff', bubble: ['#16235e', '#3e58ab', '#eef3ff'], type: [320, 100, -4], dark: true,
    pose: { open: .38, mc: 10, mw: 16, py: -4, cheek: .5, w: 254, h: 194 }, gesture: 'breathe', topper: 'nightcap', scenes: ['moon'], skin: 'stars', motion: 'dim', fx: [{ s: 'sparkle', mode: 'twinkle', rate: 7, max: 34, size: [5, 16] }, { s: 'comet', mode: 'comet', rate: .3, max: 2, size: [60, 90] }], sprite: 'moon', notes: [72, 67, 64, 60], voice: 'sine', pace: .32 },
  stressed: { label: 'Stressed', hint: 'Too many tabs open', status: 'untangling it with you', placeholder: 'One thing at a time',
    sky: ['#e8a33a', '#c9dcc6'], dusk: ['#3d2608', '#3c5b50'], ground: ['#5a9684', '#1e4239'], body: '#ff9d5c', bubble: ['#c65a1b', '#4f9c86', '#ffffff'], type: [620, 86, 0],
    pose: { eye: 1.2, ba: -10, brow: 1, mw: 26, mc: -2, mo: 5, lx: -14, ly: -96, rx: 14, ry: -96, cheek: .5 }, gesture: 'fret', topper: 'cloud', scenes: ['tangle'], skin: 'tangle', motion: 'settle', fx: [{ s: ['scribble', 'bang', 'paper'], mode: 'chaos', burst: 26, rate: 0, max: 30, size: [18, 34] }], sprite: 'scribble', notes: [71, 66, 70, 65, 67, 67], voice: 'triangle', pace: .12 },
  calm: { label: 'Calm', hint: 'A long breath out', status: 'breathing with you', placeholder: 'In… and out…',
    sky: ['#79c6bd', '#dcf1e1'], dusk: ['#0c2b2b', '#2d625b'], ground: ['#4fa394', '#173f39'], body: '#a5e0c8', bubble: ['#2b8c82', '#6cc2ae', '#ffffff'], type: [360, 106, 0],
    pose: { open: 0, lid: -1, mc: 11, mw: 18, cheek: .5, lx: -40, ly: 30, rx: 40, ry: 30, w: 252 }, gesture: 'breathe', topper: 'flower', scenes: ['clouds'], skin: 'none', motion: 'breathe', fx: [{ s: 'leaf', mode: 'drift', rate: 1.4, max: 12, size: [16, 30] }], sprite: 'leaf', notes: [60, 67, 72], voice: 'sine', pace: .42 },
  birthday: { label: 'Birthday', hint: 'Make a wish', status: 'lighting the candles', placeholder: 'Tap the candles to blow them out',
    sky: ['#8b5cf0', '#ffc2dd'], dusk: ['#28104f', '#87437a'], ground: ['#ff6fa5', '#642247'], body: '#ffd84a', bubble: ['#8a3fe0', '#ff6fae', '#ffffff'], type: [820, 116, 0],
    pose: { h: 226, open: 0, lid: 1, mo: 26, mw: 32, mc: 11, cheek: 1, lx: -46, ly: -58, rx: 46, ry: -58 }, gesture: 'hop', topper: 'party', scenes: ['cake'], skin: 'candles', motion: 'bounce', fx: [{ s: 'confetti', mode: 'burst', from: 'bubble', burst: 60, rate: 5, max: 100, size: [8, 14], collide: 'stick' }, { s: ['balloonA', 'balloonB', 'balloonC'], mode: 'balloon', from: 'bottom', rate: 1.8, max: 12, size: [52, 88] }], sprite: 'balloonA', notes: [60, 60, 62, 60, 65, 64], voice: 'triangle', pace: .2 },
  laugh: { label: 'Laughing', hint: 'Tell it a joke', status: 'cannot breathe', placeholder: 'Stop, my sides',
    sky: ['#9be04a', '#fbf39a'], dusk: ['#1f3a0c', '#6c7a1c'], ground: ['#ffce2e', '#5d4a0d'], body: '#ff8ad0', bubble: ['#23a455', '#8fd23c', '#062d12'], type: [760, 112, 0],
    pose: { w: 250, h: 206, open: 0, lid: 1, mo: 36, mw: 40, mc: 9, cheek: 1, tears: .5, lx: -8, ly: 14, rx: 40, ry: 20 }, gesture: 'giggle', topper: 'sprout', scenes: [], skin: 'spots', motion: 'giggle', fx: [{ s: ['ha', 'laughface'], mode: 'bounce', from: 'bubble', burst: 12, rate: 2, max: 22, size: [30, 50] }], sprite: 'laughface', notes: [72, 76, 72, 76, 72, 79], voice: 'square', pace: .08 },
  confused: { label: 'Confused', hint: 'Wait, what?', status: 'tilting head', placeholder: 'Say that once more?',
    sky: ['#b48be8', '#f3e3a8'], dusk: ['#29164a', '#62573a'], ground: ['#7f5cc4', '#33225c'], body: '#7ed6c4', bubble: ['#7447c4', '#b48ae6', '#ffffff'], type: [480, 100, -10],
    pose: { rot: 9, lean: 24, spiral: 0, eye: 1.1, px: 6, py: -8, brow: 1, ba: -6, by: -6, mc: -5, mw: 13, rx: -2, ry: -44, cheek: .3, top: -24 }, gesture: 'look', topper: 'sprout', scenes: [], skin: 'spots', motion: 'tilt', fx: [{ s: ['question', 'question2'], mode: 'wander', from: 'nim', burst: 4, rate: 1.6, max: 14, size: [24, 58] }], sprite: 'question', notes: [64, 67, 70, 73], voice: 'triangle', pace: .16 },
  cold: { label: 'Freezing', hint: 'Can see your breath', status: 'shivering in solidarity', placeholder: 'B-b-blanket?',
    sky: ['#4fa9d2', '#e6f7ff'], dusk: ['#0d2b3f', '#3f7390'], ground: ['#f2fbff', '#6d97ad'], body: '#8cc9f2', bubble: ['#4aa3cf', '#b4e2f4', '#04293d'], type: [440, 90, 0],
    pose: { w: 212, h: 204, eye: 1.08, mw: 24, mc: -1, mo: 7, ba: -8, brow: .9, lx: 12, ly: 14, rx: -12, ry: 14, cheek: 1 }, gesture: 'shiver', topper: 'beanie', scenes: ['frost'], skin: 'snow', motion: 'shiver', fx: [{ s: ['flake', 'flake2', 'snowdot'], mode: 'snow', rate: 14, max: 110, size: [6, 22], collide: 'stick' }], sprite: 'flake', notes: [88, 91, 86, 93], voice: 'sine', pace: .11 },
  hot: { label: 'Melting', hint: 'Egg, meet pavement', status: 'becoming a puddle', placeholder: 'Ice. Send ice.',
    sky: ['#ff6a2b', '#ffd76b'], dusk: ['#4a1406', '#b2571a'], ground: ['#f2a93b', '#6e3d10'], body: '#ff9c8a', bubble: ['#f2541b', '#ffb02e', '#3d1000'], type: [520, 128, -3],
    pose: { w: 316, h: 134, sag: 34, open: .5, mw: 24, mc: -4, mo: 12, ba: -6, brow: .7, lx: -46, ly: 40, rx: 26, ry: -14, cheek: 1, top: 74 }, gesture: 'melt', topper: 'sprout', held: 'fan', scenes: ['bigsun'], skin: 'drips', motion: 'melt', fx: [{ s: 'drop', mode: 'rise', from: 'nim', rate: 2.4, max: 12, size: [10, 20] }, { s: 'haze', mode: 'rise', from: 'bottom', rate: 2, max: 12, size: [50, 90] }], sprite: 'sun', notes: [70, 69, 67, 64], voice: 'sawtooth', pace: .22 },
  scared: { label: 'Scared', hint: 'Something under the bed', status: 'hiding behind own hands', placeholder: 'Did you hear that?',
    sky: ['#2a1f4a', '#6b4f8c'], dusk: ['#0f0a20', '#3b2a55'], ground: ['#1d1535', '#120c24'], body: '#c9d6e8', bubble: ['#33245c', '#6a4b9a', '#ffffff'], type: [300, 78, 0], dark: true,
    pose: { w: 186, h: 196, eye: 1.42, px: 0, mo: 13, mw: 13, mc: -5, ba: -14, brow: 1, by: -9, lx: 28, ly: -36, rx: -28, ry: -36, cheek: .1 }, gesture: 'shiver', topper: 'sprout', scenes: ['eyes'], skin: 'none', motion: 'recoil', fx: [{ s: 'ghost', mode: 'wander', rate: .9, max: 6, size: [40, 68] }], sprite: 'ghost', notes: [50, 56, 51, 57], voice: 'triangle', pace: .16 },
  surprised: { label: 'Surprised', hint: 'Plot twist', status: 'jaw on the floor', placeholder: 'WAIT. Go on.',
    sky: ['#ffdd2e', '#fff6bd'], dusk: ['#4a3b05', '#8d7a24'], ground: ['#1fb5e8', '#0f4a60'], body: '#ff7a3c', bubble: ['#0b93cc', '#3cc4f2', '#ffffff'], type: [880, 118, 0],
    pose: { w: 200, h: 252, eye: 1.4, mo: 38, mw: 19, mc: 0, brow: 1, by: -17, lx: -50, ly: -40, rx: 50, ry: -40 }, gesture: 'startle', topper: 'sprout', scenes: [], skin: 'none', motion: 'startle', fx: [{ s: ['bang', 'star'], mode: 'burst', from: 'bubble', burst: 24, rate: 0, max: 30, size: [18, 40] }, { s: 'ring', mode: 'ring', from: 'bubble', burst: 3, rate: 0, max: 4, size: [60, 60] }], sprite: 'bang', notes: [60, 84], voice: 'square', pace: .09 },
  proud: { label: 'Proud', hint: 'You did the thing', status: 'telling everyone about you', placeholder: 'Take the lap of honour',
    sky: ['#2356d8', '#8fc0ff'], dusk: ['#071a4d', '#2c58a8'], ground: ['#f5bf2d', '#6b500f'], body: '#ff6b57', bubble: ['#e0a100', '#ffd651', '#3b2700'], type: [860, 120, 0],
    pose: { h: 244, w: 226, open: 0, lid: 1, mc: 17, mw: 28, cheek: .9, lx: -16, ly: 18, rx: 40, ry: -62 }, gesture: 'sway', topper: 'crown', held: 'trophy', scenes: ['sun'], skin: 'confetti', motion: 'launch', fx: [{ s: ['star', 'streamer'], mode: 'burst', from: 'bubble', burst: 40, rate: 2, max: 60, size: [12, 28], collide: 'stick' }], sprite: 'trophy', notes: [67, 67, 67, 72, 76], voice: 'square', pace: .12 },
  grateful: { label: 'Grateful', hint: 'Magic words', status: 'holding this one close', placeholder: 'Anyone else to thank?',
    sky: ['#ffb199', '#fff0cf'], dusk: ['#4a2228', '#a06a50'], ground: ['#74b56d', '#28472a'], body: '#ffc0d2', bubble: ['#d9577a', '#ffb07a', '#ffffff'], type: [440, 104, -3],
    pose: { open: 0, lid: 1, mc: 14, mw: 22, cheek: 1, lx: 24, ly: 4, rx: -24, ry: 4 }, gesture: 'sway', topper: 'flower', scenes: ['rainbow'], skin: 'grass', motion: 'float', fx: [{ s: ['petal', 'flower'], mode: 'fall', rate: 4, max: 28, size: [12, 26] }], sprite: 'flower', notes: [65, 69, 72, 77], voice: 'sine', pace: .2 },
  sick: { label: 'Under the weather', hint: 'Soup, please', status: 'bringing you soup', placeholder: 'How bad is it?',
    sky: ['#a9c25a', '#e9ecc4'], dusk: ['#232b0e', '#5b6634'], ground: ['#8ba344', '#333f17'], body: '#b9d56a', bubble: ['#6b8420', '#a3bb4c', '#ffffff'], type: [340, 92, -6], dim: .1,
    pose: { w: 272, h: 174, sag: 14, open: .4, ba: -9, brow: .9, mc: -8, mw: 20, cheek: 1, py: 4, lx: -36, ly: 54, rx: 36, ry: 54 }, gesture: 'weep', topper: 'icepack', scenes: [], skin: 'none', motion: 'wobble', fx: [{ s: ['pill', 'germ'], mode: 'wander', rate: 1.4, max: 10, size: [22, 40] }], sprite: 'pill', notes: [59, 58, 56, 58], voice: 'triangle', pace: .26 },
  music: { label: 'Music', hint: 'Turn it up', status: 'nodding on the beat', placeholder: 'Send me the next track',
    sky: ['#e93c9b', '#ffa14a'], dusk: ['#2b0a40', '#a02a6a'], ground: ['#5b1fa8', '#2a0e55'], body: '#38d6d0', bubble: ['#5b1fa8', '#e93c9b', '#ffffff'], type: [700, 110, -8],
    pose: { open: 0, lid: 1, mc: 14, mw: 24, mo: 8, cheek: .7, lx: -44, ly: -30, rx: 44, ry: -10 }, gesture: 'dance', topper: 'phones', scenes: ['bars'], skin: 'staff', motion: 'wave', fx: [{ s: ['note', 'note2'], mode: 'rise', from: 'nim', rate: 4, max: 24, size: [18, 40] }], sprite: 'note', notes: [60, 67, 63, 70, 67, 72], voice: 'square', pace: .12 },
  nature: { label: 'Outside', hint: 'Touch some of it', status: 'rolling in the grass', placeholder: 'Shoes off?',
    sky: ['#8ccbff', '#fff6c2'], dusk: ['#0f2f42', '#5a7048'], ground: ['#7dbb4a', '#264d20'], body: '#ff9a4d', bubble: ['#a9d8fb', '#fbf6cf', '#2f6a1f'], type: [520, 102, 0],
    pose: { mc: 15, mw: 24, cheek: .9, open: .9, w: 256, h: 202, lx: -44, ly: 40, rx: 44, ry: 40 }, gesture: 'sway', topper: 'flower', scenes: ['sun', 'clouds', 'grass'], skin: 'grass', motion: 'breeze', fx: [{ s: ['butterfly', 'ladybug'], mode: 'wander', rate: 1, max: 7, size: [18, 32] }, { s: 'dandelion', mode: 'drift', rate: 1.6, max: 12, size: [12, 22] }], sprite: 'ladybug', notes: [67, 69, 72, 76, 74], voice: 'sine', pace: .15 },
  curious: { label: 'Curious', hint: 'Something nobody expects', status: 'turning your words over', placeholder: 'Go on, I’m listening',
    sky: ['#f7a8c8', '#cfe6ff'], dusk: ['#34163a', '#2c4d74'], ground: ['#5fbfae', '#1d4a48'], body: '#ffb62e', bubble: ['#e2558f', '#5b8df0', '#ffffff'], type: [470, 104, 0],
    pose: { eye: 1.2, py: 4, lean: 8, mc: 9, mw: 14, top: -10, rx: -6, ry: -30 }, gesture: 'look', topper: 'sprout', scenes: ['clouds'], skin: 'spots', motion: 'scatter', fx: [{ s: 'letters', mode: 'letters', from: 'bubble', burst: 22, rate: 0, max: 30, size: [18, 34] }], sprite: 'sparkle', notes: [62, 69, 74], voice: 'sine', pace: .15 },
  care: { label: 'Here with you', hint: '', status: 'right here with you', placeholder: 'You can tell me',
    sky: ['#8fb0c9', '#f0e2d3'], dusk: ['#152634', '#574a45'], ground: ['#7c9a94', '#24403c'], body: '#ffc98f', bubble: ['#41677f', '#6d94aa', '#ffffff'], type: [420, 100, 0],
    pose: { open: .85, mc: 5, mw: 16, ba: -5, brow: .5, cheek: .5 }, gesture: 'breathe', topper: 'none', scenes: [], skin: 'none', motion: 'still', fx: [], sprite: 'heart2', notes: [], voice: 'sine', pace: .4 },
};

// ---- colour helpers -------------------------------------------------------
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const luminance = (h: string) => { const [r, g, b] = rgb(h); return (r * .299 + g * .587 + b * .114) / 255; };

/** All the light in the room, as CSS variables. A second feeling tints the horizon. */
export function atmosphere(id: MoodId, second: MoodId | undefined, theme: 'light' | 'dark'): Record<string, string> {
  const m = MOODS[id], s = second && MOODS[second];
  const dark = theme === 'dark' || !!m.dark;
  const pick = (x: Mood) => (theme === 'dark' ? x.dusk : x.sky);
  const [a, b0] = pick(m);
  const b = s ? mix(b0, pick(s)[0], .55) : b0;
  const ground = m.ground[theme === 'dark' ? 1 : 0];
  return {
    '--sky-a': a, '--sky-b': b, '--ground': ground, '--ground-2': mix(ground, dark ? '#000000' : '#ffffff', .2),
    '--body': dark ? mix(m.body, '#1a1430', .12) : m.body, '--body-2': mix(m.body, '#3a1244', .26), '--body-3': mix(m.body, '#ffffff', .4), '--arm': mix(m.body, '#3a1244', .13),
    '--sheet': dark ? mix('#141318', a, .22) : mix('#ffffff', mix(a, b, .5), .07 + (m.dim ?? 0) * .5),
    '--ink': dark ? '#f6f4f8' : '#1b1a1f', '--accent': m.bubble[dark ? 1 : 0], '--accent-ink': luminance(m.bubble[dark ? 1 : 0]) > .62 ? '#1b1a1f' : '#ffffff',
    '--word': luminance(a) > .74 ? mix(a, '#3a1200', .82) : '#ffffff',
    '--dim': String(m.dim ?? 0),
  };
}
