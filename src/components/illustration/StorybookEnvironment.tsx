import React, { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/** Lightweight authored SVG scenery: no textures, model weights, or external media. */
export const StorybookEnvironment: React.FC<{ layer?: 'background' | 'foreground' }> = ({ layer = 'background' }) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame(); const { fps, width: w, height: h } = useVideoConfig();
  const t = frame / fps;
  const portrait = h > w;
  const horizon = h * (portrait ? 0.48 : 0.44);
  const ground = h * (portrait ? 0.78 : 0.85);
  const unit = Math.min(w, h) / 1080;
  const tree = (x: number, y: number, scale: number, color: string, index: number) => <g key={index} transform={`translate(${x} ${y}) scale(${scale * unit})`}>
    <path d="M-30 70 Q-16-117-54-271 L-13-278 Q13-170 21-93 L60-209 L77-203 Q40-93 45 71Z" fill="#646C50" />
    <path d="M-22 44 Q-6-122-30-220 M22-69 L55-166" fill="none" stroke="#B9B58A" strokeWidth={5} opacity={0.55} />
    <path d="M-132-193 Q-196-231-150-278 Q-169-339-99-352 Q-98-406-35-393 Q10-431 52-384 Q125-401 133-341 Q189-323 158-262 Q174-206 106-198 Q81-160 23-187 Q-31-154-76-190 Q-113-164-132-193Z" fill={color} />
    <path d="M-131-286 Q-113-329-78-317 Q-49-365-5-342 Q23-376 58-344 Q99-358 117-318 Q71-322 48-299 Q1-319-24-292 Q-79-309-105-278Z" fill="#D2D6A0" opacity={0.22} />
    <path d="M-116-224 Q-73-202-43-222 M10-211 Q67-195 105-226" fill="none" stroke="#D8D6A3" strokeWidth={5} opacity={0.18} />
  </g>;
  if (layer === 'foreground') return <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%' }} aria-hidden="true">
    <path d={`M0 ${h * .94} Q${w * .14} ${h * .83} ${w * .25} ${h} L0 ${h}Z M${w} ${h * .91} Q${w * .9} ${h * .86} ${w * .72} ${h} L${w} ${h}Z`} fill="#233F39" />
    {[0.025, .09, .16, .89, .96].map((x, i) => <g key={x} transform={`translate(${w * x} ${h * .99}) rotate(${Math.sin(t * .7 + i) * 1.3}) scale(${unit * (i % 2 ? .9 : 1.3)})`}>
      <path d="M0 0 Q0-90 35-166" stroke="#476E54" strokeWidth={5} fill="none" />
      {Array.from({ length: 7 }, (_, k) => <g key={k} transform={`translate(${k * 3} ${-k * 21})`}>
        <path d={`M0 0 Q-38 ${-35 + k} -60 ${-15 + k} Q-37 8 0 0 M0 0 Q35-41 56-26 Q30 0 0 0`} fill={k % 2 ? '#547C5B' : '#3A604C'} />
        <path d="M0 0 L-43-12 M0 0 L40-24" stroke="#A3B47B" strokeWidth={1.5} opacity={.6} />
      </g>)}
    </g>)}
  </svg>;
  return <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: '100%' }} aria-hidden="true">
    <defs>
      <linearGradient id={`${uid}-sky`} x2="0" y2="1"><stop stopColor="#91B9B7" /><stop offset=".68" stopColor="#E9DDB6" /><stop offset="1" stopColor="#F9E6B6" /></linearGradient>
      <linearGradient id={`${uid}-earth`} x2="0" y2="1"><stop stopColor="#9AA97A" /><stop offset="1" stopColor="#5A785B" /></linearGradient>
      <linearGradient id={`${uid}-water`} x2=".3" y2="1"><stop stopColor="#DAE4CD" /><stop offset=".55" stopColor="#8AB8AB" /><stop offset="1" stopColor="#5C948C" /></linearGradient>
      <radialGradient id={`${uid}-sun`}><stop stopColor="#FFF7D9" stopOpacity=".7" /><stop offset="1" stopColor="#FFF0BD" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#${uid}-sky)`} />
    <circle cx={w * .7} cy={h * .24} r={w * .3} fill={`url(#${uid}-sun)`} />
    <circle cx={w * .7} cy={h * .24} r={42 * unit} fill="#FFF1C7" />
    {[.13, .48, .83].map((x, i) => <path key={x} d="M-130 8 Q-162-10-121-24 Q-100-66-61-37 Q-33-75 7-44 Q65-58 85-24 Q135-21 129 6Z" fill="#F5EDD1" opacity={.53} transform={`translate(${w * x + t * (i + 1) * 1.3} ${h * (.18 + i * .055)}) scale(${unit * (1 + i * .2)})`} />)}
    <path d={`M0 ${horizon + 100 * unit} Q${w * .1} ${horizon - 180 * unit} ${w * .3} ${horizon - 35 * unit} Q${w * .41} ${horizon - 170 * unit} ${w * .56} ${horizon + 20 * unit} Q${w * .76} ${horizon - 200 * unit} ${w} ${horizon - 20 * unit} L${w} ${h} L0 ${h}Z`} fill="#8EA9A0" />
    <path d={`M0 ${horizon + 70 * unit} Q${w * .17} ${horizon - 70 * unit} ${w * .36} ${horizon + 90 * unit} Q${w * .62} ${horizon - 110 * unit} ${w} ${horizon + 65 * unit} L${w} ${h} L0 ${h}Z`} fill="#70958B" />
    <path d={`M0 ${horizon + 165 * unit} Q${w * .15} ${horizon + 90 * unit} ${w * .4} ${horizon + 180 * unit} Q${w * .7} ${horizon + 60 * unit} ${w} ${horizon + 140 * unit} L${w} ${h} L0 ${h}Z`} fill="#64877A" />
    <path d={`M0 ${ground - 130 * unit} Q${w * .25} ${ground - 240 * unit} ${w * .5} ${ground - 100 * unit} Q${w * .8} ${ground - 220 * unit} ${w} ${ground - 170 * unit} L${w} ${h} L0 ${h}Z`} fill={`url(#${uid}-earth)`} />
    <path d={`M${w * .7} ${horizon + 130 * unit} Q${w * .53} ${h * .65} ${w * .77} ${h * .74} Q${w * .94} ${h * .86} ${w * .51} ${h} L${w * .82} ${h} Q${w * 1.06} ${h * .85} ${w * .84} ${h * .73} Q${w * .63} ${h * .62} ${w * .73} ${horizon + 130 * unit}Z`} fill={`url(#${uid}-water)`} />
    {[.66, .72, .79, .87, .95].map((y, i) => <path key={y} d={`M${w * (.72 + Math.sin(i) * .055)} ${h * y} l${(i + 1) * 18 * unit} 0 m${20 * unit} 0 l${25 * unit} 0`} transform={`translate(${Math.sin(t * .6 + i) * 5 * unit} 0)`} stroke="#E9E9C9" opacity={.6} strokeWidth={3 * unit} strokeLinecap="round" />)}
    {[.07, .19, .9, 1.02].map((x, i) => tree(w * x, ground - (i % 2 ? 170 : 70) * unit, portrait ? 1.6 : 1.85 + i * .06, ['#557C65', '#668B6D', '#577D62', '#3D6957'][i], i))}
    <path d={`M0 ${ground + 30 * unit} Q${w * .22} ${ground - 80 * unit} ${w * .54} ${ground + 90 * unit} L${w * .6} ${h} L0 ${h}Z`} fill="#9AA775" />
    <path d={`M0 ${ground + 85 * unit} Q${w * .24} ${ground - 10 * unit} ${w * .47} ${ground + 150 * unit}`} fill="none" stroke="#D7C795" strokeWidth={45 * unit} opacity={.6} />
    {Array.from({ length: 22 }, (_, i) => {
      const x = ((i * 137 + 71) % 1000) / 1000 * w * .57;
      const y = ground + ((i * 61) % Math.max(20, h - ground));
      return <g key={i} transform={`translate(${x} ${y}) scale(${unit})`}>
        <path d="M-8 0 Q-13-21-19-26 M0 1 Q-2-27 7-37 M6 1 Q15-16 22-16" stroke={i % 2 ? '#63835B' : '#BDCA91'} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        {i % 4 === 0 && <><circle cx="7" cy="-37" r="5" fill="#E8C475" /><circle cx="8" cy="-38" r="2" fill="#947C51" /></>}
      </g>;
    })}
    <path d={`M${w * .7} 0 L${w * .1} ${h} L${w * .2} ${h}Z M${w * .76} 0 L${w * .38} ${h} L${w * .43} ${h}Z`} fill="#FFF3CC" opacity={.065} />
  </svg>;
};
