// Original drawings from design/screens.html: marigold, leaf, bag, coin, garlands, icons.
import React, { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import type { WinKey } from './logic';
import { C } from './theme';

const f1 = (x: number) => x.toFixed(1);
/** A scalloped circle: the petals of a marigold. */
function scal(r: number, n: number, d: number, o = 0): string {
  let p = '';
  for (let i = 0; i <= n; i++) {
    const a = ((i + o) / n) * 2 * Math.PI, b = ((i + o - 0.5) / n) * 2 * Math.PI, q = r * (1 + d), x = Math.cos(a) * r, y = Math.sin(a) * r;
    p += i ? `Q${f1(Math.cos(b) * q)} ${f1(Math.sin(b) * q)} ${f1(x)} ${f1(y)}` : `M${f1(x)} ${f1(y)}`;
  }
  return p + 'Z';
}
const P = [scal(41, 14, 0.32), scal(32, 12, 0.32, 0.5), scal(22, 10, 0.34), scal(12, 8, 0.4, 0.5)];
export type Hues = [string, string, string];
const ORANGE: Hues = ['#F47A12', '#FFB71B', '#E5610A'];
const Marigold = ({ h = ORANGE }: { h?: Hues }) => (<><Path d={P[0]} fill={h[0]} /><Path d={P[1]} fill={h[1]} /><Path d={P[2]} fill={h[0]} /><Path d={P[3]} fill={h[2]} /></>);
const LEAF = 'M0 0C15 14 13 42 0 60C-13 42 -15 14 0 0Z';
const Leaf = () => (<><Path d={LEAF} fill={C.leaf} /><Path d="M0 6V52" stroke="#7DB55A" strokeWidth={2} /></>);
const at = (x: number, y: number, s: number, r = 0) => `translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})`;

/** `disc` leaves room for a number in the middle; `stamp` is the flat one used to mark a ticket. */
export const Flower = memo(({ size, disc, stamp }: { size: number; disc?: boolean; stamp?: boolean }) => (
  <Svg width={size} height={size} viewBox="-50 -50 100 100">
    <Marigold h={stamp ? ['#F9871A', '#FFB71B', '#FFB71B'] : ORANGE} />
    {disc || stamp ? <Circle r={disc ? 29 : 23} fill={disc ? C.ivory : C.haldi} /> : null}
  </Svg>
));

/** The garland of leaves and marigolds over a doorway. */
export const Toran = memo(({ width }: { width: number }) => {
  const n = Array.from({ length: 13 }, (_, i) => i);
  return (
    <Svg width={width} height={width / 3} viewBox="0 0 390 130" style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
      <Path d="M-10 20Q97 74 195 26Q293 74 400 20" stroke={C.raniD} strokeWidth={3} fill="none" />
      {n.map((i) => {
        const x = i * 32.5, h = x < 195 ? x / 195 : (x - 195) / 195, y = 22 + Math.sin(h * Math.PI) * 25;
        return i % 2 ? <G key={i} transform={at(x, y, 0.62)}><Leaf /></G> : <G key={i} transform={at(x, y + 6, 0.38)}><Marigold /></G>;
      })}
    </Svg>
  );
});

/** The big garland that drops round the winner's name. */
const HAAR = (() => {
  const pt = (u: number): [number, number] => [195 - 168 * Math.cos(u * Math.PI), -60 + Math.sin(u * Math.PI) ** 0.55 * 520];
  const pts: [number, number][] = [];
  let a = pt(0), run = 0;
  for (let i = 1; i <= 1200; i++) { const b = pt(i / 1200); run += Math.hypot(b[0] - a[0], b[1] - a[1]); if (run >= 22) { pts.push(b); run = 0; } a = b; }
  return pts;
})();
export const Haar = memo(({ width }: { width: number }) => (
  <Svg width={width} height={(width * 560) / 390} viewBox="0 0 390 560">
    {HAAR.map(([x, y], i) => (i % 3 === 1 ? <G key={`l${i}`} transform={at(x, y, 0.36, x < 195 ? 100 - y / 9 : -100 + y / 9)}><Leaf /></G> : null))}
    {HAAR.map(([x, y], i) => <G key={i} transform={at(x, y, 0.44, i * 31)}><Marigold h={i % 2 ? ['#FFD04A', '#FFE588', '#F2A900'] : ['#D6400B', '#F9871A', '#A92C06']} /></G>)}
    <G transform={at(195, 470, 0.95)}><Marigold h={[C.rani, '#E23A74', C.raniD]} /></G>
  </Svg>
));

/* ---- the bag ---- */
const BODY = 'M66 58C22 84 4 134 18 172C30 204 230 204 242 172C256 134 238 84 194 58Z';
const NECK = 'M72 58C64 40 54 26 44 14Q60 20 70 7Q84 18 98 4Q114 16 130 3Q146 16 162 4Q176 18 190 7Q200 20 216 14C206 26 196 40 188 58Z';
const dot = (x: number, y: number, r: number) => `M${f1(x - r)} ${f1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
/** The printed flowers, as one path: only where the cloth is. */
const PRINT = (() => {
  let p = '';
  for (let row = 0, y = 76; y < 190; y += 18, row++) for (let x = 16 + (row % 2) * 18; x < 250; x += 36) {
    const half = y < 172 ? 60 + 54 * Math.sqrt((y - 58) / 114) : 112 * Math.sqrt(1 - ((y - 172) / 24) ** 2);
    if (Math.abs(x - 130) > half - 12) continue;
    for (let a = 0; a < 6; a++) p += dot(x + Math.cos((a * Math.PI) / 3) * 5.6, y + Math.sin((a * Math.PI) / 3) * 5.6, 2.6);
    p += dot(x, y, 1.6) + dot(x + 18, y, 1.2);
  }
  return p;
})();
export interface Cloth { cloth: string; dark: string; print: string }
export const RANI_BAG: Cloth = { cloth: C.rani, dark: C.raniD, print: '#E8638F' }, HALDI_BAG: Cloth = { cloth: C.haldi, dark: '#D98A00', print: '#E08F00' };
/** `fill` narrows the bag as the coins leave it. */
export const BagArt = memo(({ width, hues, fill = 1 }: { width: number; hues: Cloth; fill?: number }) => (
  <Svg width={width} height={(width * 206) / 260} viewBox="0 0 260 206">
    <G transform={`translate(${f1(130 * (1 - fill))} 0) scale(${fill.toFixed(3)} 1)`}>
      <Path d={BODY} fill={hues.cloth} /><Path d={PRINT} fill={hues.print} />
      <Path d="M88 62C70 84 58 108 54 140M116 64C108 80 104 92 102 104M144 64C152 80 156 92 158 104M172 62C190 84 202 108 206 140" fill="none" stroke={hues.dark} strokeWidth={3} strokeLinecap="round" />
    </G>
    <Path d={NECK} fill={hues.cloth} />
    <Path d="M84 50C80 36 76 26 71 18M108 52C106 36 104 24 100 14M130 52V14M152 52C154 36 156 24 160 14M176 50C180 36 184 26 189 18" stroke={hues.dark} strokeWidth={3} fill="none" strokeLinecap="round" />
    <Path d="M68 56Q130 70 192 56" stroke={C.ivory} strokeWidth={8} fill="none" strokeLinecap="round" />
    <Path d="M188 58C206 64 214 76 212 92M186 60C196 70 200 82 194 98" stroke={C.ivory} strokeWidth={4} fill="none" strokeLinecap="round" />
    <G transform={at(212, 97, 0.19)}><Marigold /></G><G transform={at(194, 103, 0.19)}><Marigold /></G>
  </Svg>
));
/** The running stitch round the label. It sews itself shut, stitch by stitch, as the auto-call countdown. */
export const STITCHES = 38;
export const Stitch = memo(({ w, h, done }: { w: number; h: number; done: number }) => {
  const W = w - 10, H = h - 10, round = 2 * (W + H) - 15.5, step = round / STITCHES;
  const box = { x: 5, y: 5, width: W, height: H, rx: 9, fill: 'none' } as const;
  const dash = `${f1(step * 0.62)} ${f1(step * 0.38)}`;
  return (
    <Svg width={w} height={h} style={{ position: 'absolute' }} pointerEvents="none">
      <Rect {...box} stroke="#2A0A2040" strokeWidth={1.6} strokeDasharray="6 5" />
      {done > 0 ? <Rect {...box} stroke={C.rani} strokeWidth={4} strokeDasharray={done >= STITCHES ? dash : `${Array(done).fill(dash).join(' ')} 0 ${f1(round * 2)}`} /> : null}
    </Svg>
  );
});

export const CoinArt = memo(({ size }: { size: number }) => (
  <Svg width={size} height={size} viewBox="0 0 304 304">
    <Circle cx={152} cy={156} r={148} fill="#2A0A20" fillOpacity={0.33} /><Circle cx={152} cy={150} r={148} fill="#E9C98F" /><Circle cx={152} cy={150} r={139} fill={C.ivory} />
    <Circle cx={152} cy={150} r={129} fill="none" stroke={C.rani} strokeWidth={5} strokeDasharray="0.1 16.11" strokeLinecap="round" />
  </Svg>
));

const ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16', back: 'M14 5l-7 7 7 7', board: 'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01', coin: 'M12 3a9 9 0 100 18 9 9 0 000-18zM10 9l2-1v8',
  say: 'M4 10v4h4l5 4V6L8 10H4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11', hand: 'M5 12l4.5 5L19 7', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', turn: 'M4 8a9 9 0 0115 1M19 4v5h-5M20 16a9 9 0 01-15-1M5 20v-5h5', next: 'M10 5l7 7-7 7',
};
export type IconName = keyof typeof ICONS;
export const Icon = ({ name, size = 28, color }: { name: IconName; size?: number; color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={ICONS[name]} fill="none" stroke={color} strokeWidth={name === 'board' ? 3.6 : 2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);

const DOTS: Record<WinKey, number[]> = { early: [0, 4, 11, 15, 22], corners: [0, 8, 18, 26], top: [0, 2, 4, 6, 8], middle: [9, 11, 13, 15, 17], bottom: [18, 20, 22, 24, 26], full: [0, 2, 4, 6, 8, 10, 12, 13, 14, 16, 18, 20, 22, 24, 26] };
/** A tiny ticket that shows which cells a pattern needs. */
export const Pattern = memo(({ k, on, off }: { k: WinKey; on: string; off: string }) => (
  <View style={{ width: '100%', aspectRatio: 3.05 }}>
    <Svg width="100%" height="100%" viewBox="0 0 90 30">{Array.from({ length: 27 }, (_, i) => <Rect key={i} x={(i % 9) * 10 + 0.8} y={Math.floor(i / 9) * 10 + 0.8} width={8.4} height={8.4} rx={1.6} fill={DOTS[k].includes(i) ? on : off} />)}</Svg>
  </View>
));
