import { memo } from 'react';
import type { Skin } from '../engine/moods';
import { SPRITES } from '../engine/sprites';

const rnd = (i: number) => { const v = Math.sin(i * 57.3 + 1.7) * 9871.3; return v - Math.floor(v); };
const Mini = ({ s, x, y, size, r = 0, cls }: { s: string; x: number; y: number; size: number; r?: number; cls?: string }) =>
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${size / 64}) translate(-32 -32)`}><g className={cls}>{SPRITES[s].map(([d, f, st, w], i) => <path key={i} d={d} fill={f} stroke={st} strokeWidth={st ? w : undefined} strokeLinecap="round" />)}</g></g>;
const each = (n: number, f: (i: number, r: number) => React.ReactNode) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => f(i, rnd(i)));

/** The little world painted inside a bubble. Only the newest bubble moves; the rest are held still. */
export const BubbleSkin = memo(function BubbleSkin({ skin, w, h }: { skin: Skin; w: number; h: number }) {
  if (skin === 'none' || !w) return null;
  const art = () => {
    switch (skin) {
      case 'grass': return <><ellipse cx={w * .82} cy="2" rx={w * .3} ry={h * .5} fill="#fff7b0" opacity=".7" />{each(w / 3.4, (i, r) => { const x = i * 3.4, l = 8 + r * 15, b = (rnd(i + 70) - .5) * 9; return <path key={i} d={`M${x} ${h + 2}Q${x + b * .3} ${h - l * .5} ${x + b} ${h - l}`} stroke={['#5fa03a', '#86bd58', '#3f7d2c', '#a9d676'][i % 4]} strokeWidth="1.9" fill="none" strokeLinecap="round" />; })}<g className="sk-crawl"><Mini s="ladybug" x={34} y={h - 11} size={16} r={90} /></g></>;
      case 'rain': return <>{each(w / 17, (i, r) => <path key={i} className="sk-fall" style={{ animationDelay: `${-r * 1.3}s` }} d={`M${i * 17 + r * 9} -12l-1.6 10`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.8" strokeLinecap="round" />)}<path className="sk-slosh" d={`M-30 ${h - 7}${each(w / 30 + 3, i => 'q7.5 -5 15 0t15 0').join('')}V${h + 9}H-30Z`} fill="#fff" opacity=".28" /></>;
      case 'flames': return each(w / 13 + 1, (i, r) => <g key={i} transform={`translate(${i * 13} ${h + 3})`}><path className="sk-lick" style={{ animationDelay: `${-r}s` }} d={`M-9 0C-9 ${-9 - r * 8} -2 ${-9 - r * 6} -1 ${-19 - r * 13}C5 ${-11 - r * 8} 10 ${-9 - r * 5} 9 0Z`} fill={i % 2 ? '#ffd23f' : '#ff9a1f'} opacity=".9" /></g>);
      case 'snow': return <><path d={`M-4 -4H${w + 4}V5${each(w / 24 + 1, i => `q-6 ${4 + rnd(i) * 8} -12 1t-12 -1`).join('')}V-4Z`} fill="#fff" /><path d={`M${w * .1} 5l3 13l3 -13ZM${w * .55} 6l2.6 17l3 -17ZM${w * .8} 5l2 11l2.6 -11Z`} fill="#fff" opacity=".9" />{each(5, (i, r) => <Mini key={i} s="flake" x={w * (i + r) / 5} y={h * (.45 + r * .45)} size={9 + r * 5} />)}</>;
      case 'candles': return <>{each(w / 24, i => <g key={i} transform={`translate(${14 + i * 24} ${h})`}><rect x="-2.4" y="-12" width="4.8" height="14" rx="1.6" fill={['#ffd23f', '#38d6d0', '#fff'][i % 3]} /><path className="sk-lick" style={{ animationDelay: `${-rnd(i)}s` }} d="M0 -23C5 -17 3.4 -12.6 0 -12.6C-3.4 -12.6 -5 -17 0 -23Z" fill="#ffe57a" /></g>)}</>;
      case 'coffee': return <><path className="sk-slosh" d={`M-30 ${7}${each(w / 40 + 3, () => 'q10 -7 20 0t20 0').join('')}V${h + 9}H-30Z`} fill="#3c1c0a" opacity=".5" /><path className="sk-slosh" d={`M-30 ${7}${each(w / 40 + 3, () => 'q10 -7 20 0t20 0').join('')}`} stroke="#e9c79b" strokeWidth="4" fill="none" /></>;
      case 'stars': return <>{each(w / 15, (i, r) => <circle key={i} className="sk-twinkle" style={{ animationDelay: `${-r * 3}s` }} cx={i * 15 + r * 12} cy={4 + rnd(i + 40) * (h - 8)} r={.9 + r * 1.2} fill="#fff" />)}<Mini s="moon" x={w - 20} y={15} size={18} /></>;
      case 'dawn': return <g className="sk-up"><circle cx={w * .78} cy={h} r="25" fill="#fff2a8" opacity=".5" /><circle cx={w * .78} cy={h} r="16" fill="#fff6c9" /></g>;
      case 'hearts': return each(w / 26, (i, r) => <Mini key={i} cls="sk-beat" s="heart2" x={i * 26 + r * 18} y={r > .5 ? h - 7 : 7} size={9 + r * 9} r={(r - .5) * 50} />);
      case 'drips': return <path d={`M-4 -4V4${each(w / 26 + 1, (i, r) => `h9q4 0 4 5v${r * 9}q0 5 4 5q4 0 4 -5v${-r * 9}q0 -5 5 -5`).join('')}V-4Z`} fill="#fff3a6" opacity=".5" />;
      case 'confetti': return each(w / 8, (i, r) => <rect key={i} className="sk-twinkle" style={{ animationDelay: `${-r * 3}s` }} x={i * 8 + r * 6} y={rnd(i + 90) > .5 ? 2 + r * 8 : h - 11 + r * 8} width="4.4" height="6.4" rx="1" transform={`rotate(${r * 180} ${i * 8 + r * 6} ${h / 2})`} fill={['#fff', '#ff4f7e', '#38b6ff', '#fff3a6'][i % 4]} />);
      case 'tangle': return <path className="sk-slosh" d={`M-30 ${h * .92}${each(w / 40 + 3, () => 'c26 -30 34 26 12 20c-20 -6 6 -30 28 -20').join('')}`} stroke="#fff" strokeOpacity=".3" strokeWidth="2.6" fill="none" />;
      case 'crumbs': return each(w / 11, (i, r) => <circle key={i} cx={i * 11 + r * 9} cy={h - 1 - r * 9} r={1.4 + r * 2.4} fill={i % 2 ? '#ffe0a3' : '#a4371b'} />);
      case 'staff': return <>{[.2, .4, .6, .8].map(y => <path key={y} className="sk-slosh" d={`M-30 ${h * y}${each(w / 60 + 2, () => 'q15 -7 30 0t30 0').join('')}`} stroke="#fff" strokeOpacity=".24" strokeWidth="1.6" fill="none" />)}{each(w / 58, (i, r) => <Mini key={i} s="note" x={28 + i * 58} y={r > .5 ? h - 9 : 9} size={14} r={-8} />)}</>;
      case 'spots': return each(w / 19, (i, r) => <circle key={i} cx={i * 19 + r * 14} cy={rnd(i + 50) * h} r={3 + r * 9} fill="#fff" opacity=".17" />);
    }
  };
  return <svg className="skin-art" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{art()}</svg>;
});
