import React, { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { actingTime, eyelidClosure, solveArm, type IllustrationMotion } from '../../animations/character-motion';

export type CharacterExpression = 'curious' | 'delighted' | 'thoughtful';
export type CharacterPose = 'rest' | 'point' | 'welcome';
export interface StorybookCharacterProps {
  pose?: CharacterPose;
  expression?: CharacterExpression;
  /** 0..1 blend into the pose. Author this against actual scene/audio timing. */
  gesture?: number;
  gaze?: number;
  mouth?: 'rest' | 'open' | 'round';
  motionMode?: IllustrationMotion;
  coatColor?: string;
  scarfColor?: string;
  skinColor?: string;
  mirrored?: boolean;
  style?: React.CSSProperties;
}

/** Original explorer design. Stable geometry/identity, separately articulated arms and face. */
export const StorybookCharacter: React.FC<StorybookCharacterProps> = ({
  pose = 'rest', expression = 'curious', gesture = 1, gaze = 0.4, mouth = 'rest',
  motionMode = 'smooth', coatColor = '#C9994D', scarfColor = '#356D65', skinColor = '#DDA77F', mirrored = false, style,
}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = actingTime(frame, fps, motionMode);
  const blend = Math.max(0, Math.min(1, gesture));
  const breath = Math.sin(t * Math.PI * 0.65) * 1.15;
  const eyeOpen = Math.max(0.08, 1 - eyelidClosure(t));
  const look = Math.max(-1, Math.min(1, gaze)) * 3.5;
  const left = solveArm({ x: 217, y: 309 }, { x: 197, y: 451 }, 80, 73, 1);
  const target = pose === 'point' ? { x: 444, y: 294 } : pose === 'welcome' ? { x: 409, y: 235 } : { x: 362, y: 454 };
  const right = solveArm({ x: 325, y: 310 }, { x: 362 + (target.x - 362) * blend, y: 454 + (target.y - 454) * blend }, 81, 78, 1);
  const outline = '#3A3437';
  const Arm = ({ side }: { side: 'left' | 'right' }) => {
    const arm = side === 'left' ? left : right;
    const shoulder = side === 'left' ? { x: 217, y: 309 } : { x: 325, y: 310 };
    const sleeve = `M ${shoulder.x} ${shoulder.y} L ${arm.elbow.x} ${arm.elbow.y} L ${arm.hand.x} ${arm.hand.y}`;
    return <g data-part={`${side}-arm`}>
      <path d={sleeve} fill="none" stroke={outline} strokeWidth={43} strokeLinecap="round" />
      <path d={sleeve} fill="none" stroke={coatColor} strokeWidth={36} strokeLinecap="round" />
      <path d={sleeve} fill="none" stroke="#855C33" opacity={0.22} strokeWidth={10} strokeLinecap="round" transform="translate(5 3)" />
      <g transform={`translate(${arm.hand.x} ${arm.hand.y}) rotate(${side === 'right' && pose !== 'rest' ? 65 * blend : 0})`}>
        <path d="M-14-12 Q-19 3-11 18 Q-1 28 11 18 L15 2 Q12-13 3-15Z" fill={skinColor} stroke={outline} strokeWidth={3.5} />
        <path d="M-12 0 Q-22-12-16-16 Q-11-17-6-6" fill={skinColor} stroke={outline} strokeWidth={3} />
        {side === 'right' && pose === 'point' && blend > 0.5 && <path d="M4-10 L5-34 Q10-42 14-34 L14-3" fill={skinColor} stroke={outline} strokeWidth={3} />}
        <path d="M1 6 L2 16 M8 5 L9 14" fill="none" stroke="#A76E59" strokeWidth={2} strokeLinecap="round" />
        <path d="M-19-17 L19-17 L17-5 L-17-5Z" fill="#ECD9B3" stroke={outline} strokeWidth={3} />
      </g>
    </g>;
  };
  return <svg viewBox="0 0 560 760" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%', overflow: 'visible', ...style }} aria-label="Illustrated explorer">
    <defs>
      <linearGradient id={`${uid}-coat`} x1="0" y1="0" x2="1" y2="0"><stop stopColor={coatColor} /><stop offset="0.62" stopColor={coatColor} /><stop offset="1" stopColor="#9D6F3A" /></linearGradient>
      <linearGradient id={`${uid}-skin`}><stop stopColor="#F2C9A3" /><stop offset="0.6" stopColor={skinColor} /><stop offset="1" stopColor="#C38667" /></linearGradient>
      <linearGradient id={`${uid}-hair`} x2="0.8" y2="1"><stop stopColor="#5A4238" /><stop offset="1" stopColor="#302B32" /></linearGradient>
    </defs>
    <g transform={mirrored ? 'translate(560 0) scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="278" cy="700" rx="111" ry="16" fill="#173E37" opacity={0.16} />
      <g data-part="legs">
        <path d="M230 463 L276 469 L269 644 Q250 660 222 648 L218 552Z" fill="#374F51" stroke={outline} strokeWidth={4} />
        <path d="M276 469 L321 464 L341 642 Q321 657 293 648 L267 548Z" fill="#435D5B" stroke={outline} strokeWidth={4} />
        <path d="M235 501 L235 632 M302 505 L318 630" stroke="#73928A" opacity={0.5} strokeWidth={4} fill="none" />
        <path d="M220 636 L268 638 L272 682 Q252 701 201 692 L200 678Z" fill="#755444" stroke={outline} strokeWidth={4} />
        <path d="M294 637 L339 635 L347 666 Q377 672 373 690 Q340 705 294 691Z" fill="#88624B" stroke={outline} strokeWidth={4} />
        <path d="M202 687 Q235 696 272 684 M295 686 Q339 699 371 686" fill="none" stroke="#D6AA7A" strokeWidth={6} />
        <path d="M231 650 L257 652 M230 660 L258 662 M307 650 L330 649 M310 660 L334 659" fill="none" stroke="#C29E73" strokeWidth={3} />
      </g>
      <g transform={`translate(0 ${breath})`}>
        <path d="M207 303 Q163 288 168 337 L178 455 Q197 479 222 460 L230 341Z" fill="#526A57" stroke={outline} strokeWidth={4} />
        <path d="M179 321 Q168 351 184 415" stroke="#92A079" strokeWidth={5} fill="none" />
        <Arm side="left" />
        <g data-part="torso">
          <path d="M231 281 Q270 267 304 283 Q335 309 335 355 L326 469 Q277 496 214 469 L211 346 Q211 306 231 281Z" fill={`url(#${uid}-coat)`} stroke={outline} strokeWidth={4} />
          <path d="M269 302 L268 477" stroke="#75543B" strokeWidth={3} />
          <path d="M230 370 L256 372 L253 408 Q239 418 228 405Z M286 372 L315 369 L318 403 Q301 415 288 406Z" fill="#B08446" stroke="#75543B" strokeWidth={2.5} />
          <path d="M228 372 L255 375 M289 375 L315 372" stroke="#F0D39A" strokeWidth={3} />
          {[331, 358, 429, 454].map(y => <circle key={y} cx="277" cy={y} r="3.5" fill="#F1D39F" stroke="#77523B" strokeWidth={1.5} />)}
          <path d="M221 301 Q235 333 225 375" stroke="#584C3D" strokeWidth={10} fill="none" />
          <path d="M224 303 Q239 333 229 374" stroke="#C2AB79" strokeWidth={3} fill="none" />
          <path d="M218 449 Q275 466 328 450" stroke="#7D5E3F" strokeWidth={3} fill="none" />
        </g>
        <Arm side="right" />
        <g data-part="scarf">
          <path d="M246 264 L294 264 L306 300 Q273 331 235 302Z" fill={scarfColor} stroke={outline} strokeWidth={3} />
          <path d="M274 299 Q301 311 307 363 L284 356 L268 312Z" fill={scarfColor} stroke={outline} strokeWidth={3} />
          <path d="M243 292 Q270 309 298 289 M283 317 L295 346" fill="none" stroke="#95B5A1" strokeWidth={3} />
        </g>
        <g data-part="head" transform={`rotate(${expression === 'curious' ? -4 : expression === 'thoughtful' ? 4 : -1} 270 275)`}>
          <path d="M247 251 L247 283 Q268 299 291 280 L290 247" fill={skinColor} stroke={outline} strokeWidth={3} />
          <path d="M244 255 Q265 277 291 259" fill="none" stroke="#AE725B" strokeWidth={7} />
          <path d="M203 206 Q179 148 211 114 Q233 73 284 90 Q340 82 350 145 L336 244 Q305 276 239 257Z" fill={`url(#${uid}-hair)`} stroke={outline} strokeWidth={4} />
          <ellipse cx="213" cy="211" rx="16" ry="24" fill={skinColor} stroke={outline} strokeWidth={3} />
          <path d="M211 202 Q198 201 211 218" fill="none" stroke="#A76E59" strokeWidth={3} />
          <path d="M218 157 Q260 117 318 148 L329 208 Q326 251 289 269 Q246 274 221 238Z" fill={`url(#${uid}-skin)`} stroke={outline} strokeWidth={3.5} />
          <path d="M213 188 Q207 146 224 119 Q249 95 290 107 Q323 105 339 145 L332 190 Q310 173 302 147 Q264 180 215 167Z" fill={`url(#${uid}-hair)`} stroke={outline} strokeWidth={3.5} />
          <path d="M230 139 Q258 112 289 121 M219 152 Q245 125 262 128" fill="none" stroke="#8B6650" strokeWidth={4} />
          <path d="M235 189 Q246 181 258 186 M286 185 Q298 178 309 185" fill="none" stroke="#594034" strokeWidth={4} />
          {[248, 298].map((x, i) => <g key={x} transform={`translate(${x} ${i ? 204 : 207}) scale(1 ${eyeOpen})`}>
            <path d="M-12 0 Q-1-13 11-1 Q2 9-11 4Z" fill="#FFF2D9" stroke="#5E4338" strokeWidth={2.5} />
            <ellipse cx={look} cy="0" rx="4.7" ry="6.7" fill="#394A41" /><circle cx={look + 1.4} cy="-2" r="1.7" fill="#FFF9E9" />
          </g>)}
          <path d="M276 206 L271 225 Q276 230 283 226" fill="none" stroke="#B97D60" strokeWidth={2.7} />
          <ellipse cx="237" cy="232" rx="11" ry="5" fill="#CB806C" opacity={0.3} /><ellipse cx="306" cy="229" rx="10" ry="5" fill="#CB806C" opacity={0.3} />
          {mouth === 'round' ? <ellipse cx="278" cy="246" rx="6" ry="8" fill="#7C4C43" /> : mouth === 'open' ? <path d="M259 241 Q279 248 298 238 Q284 265 266 253Z" fill="#72473F" stroke="#714C42" strokeWidth={2} /> : <path d={expression === 'thoughtful' ? 'M265 246 Q277 242 289 245' : expression === 'delighted' ? 'M259 241 Q279 260 298 238' : 'M261 242 Q278 255 295 240'} fill="none" stroke="#8C5348" strokeWidth={3} />}
          <path d="M325 204 Q344 198 334 228 L323 232" fill={skinColor} stroke={outline} strokeWidth={3} />
        </g>
      </g>
    </g>
  </svg>;
};
