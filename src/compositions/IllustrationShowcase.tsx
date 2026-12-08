import React from 'react';
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { z } from 'zod';
import { StorybookCharacter } from '../components/illustration/StorybookCharacter';
import { StorybookEnvironment } from '../components/illustration/StorybookEnvironment';
import { actingTime, smoothGesture } from '../animations/character-motion';

export const illustrationShowcaseSchema = z.object({ motionMode: z.enum(['smooth', 'cel']) });
export type IllustrationShowcaseProps = z.infer<typeof illustrationShowcaseSchema>;

/** A silent acting study, not an episode. No synthetic narration/timing claims. */
export const IllustrationShowcase: React.FC<IllustrationShowcaseProps> = ({ motionMode }) => {
  const frame = useCurrentFrame(); const { width, height, fps } = useVideoConfig();
  const t = actingTime(frame, fps, motionMode);
  const portrait = height > width;
  const square = width === height;
  const characterWidth = Math.min(width * (portrait ? .78 : square ? .58 : .36), height * .7);
  const gesture = smoothGesture(t, 2, 4) * (1 - smoothGesture(t, 8, 10.5));
  const butterflyX = width * (portrait ? .68 : .61) - smoothGesture(t, 0, 5) * width * .08;
  const butterflyY = height * (portrait ? .42 : .38) + Math.sin(t * .8) * height * .025;
  return <AbsoluteFill style={{ background: '#A5BBB0', overflow: 'hidden' }}>
    <Interactive.Div name="Illustrated forest" style={{ position: 'absolute', inset: 0, scale: interpolate(frame, [0, 12 * fps], [1, 1.035], { extrapolateRight: 'clamp' }) }}>
      <StorybookEnvironment />
    </Interactive.Div>
    <Interactive.Div name="Explorer acting" style={{ position: 'absolute', width: characterWidth, height: characterWidth * 760 / 560, left: width * (portrait ? .04 : square ? .03 : .22), bottom: height * (portrait ? .18 : .08) }}>
      <StorybookCharacter motionMode={motionMode} pose="point" gesture={gesture} expression={t > 4 && t < 9 ? 'delighted' : 'curious'} gaze={.8} />
    </Interactive.Div>
    <Interactive.Div name="Butterfly" style={{ position: 'absolute', left: butterflyX, top: butterflyY, width: 58, height: 52 }}>
      <svg viewBox="-40 -35 80 70" style={{ overflow: 'visible', width: '100%', height: '100%' }}>
        <g transform={`rotate(-16) scale(${.35 + .65 * Math.abs(Math.sin(t * 9))} 1)`}>
          <path d="M0 0 C-57-53-50 17-9 11 C-38 38-7 42 0 5 C7 42 38 38 9 11 C50 17 57-53 0 0" fill="#D9954E" stroke="#594C39" strokeWidth="3" />
          <path d="M-8-3 L-31-17 M8-3 L31-17 M-5 9 L-15 24 M5 9 L15 24" stroke="#F2D28A" strokeWidth="4" />
        </g>
        <path d="M0-7 L0 13 M0-6 Q-8-18-10-13 M0-6 Q8-18 10-13" stroke="#3A3936" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    </Interactive.Div>
    <Interactive.Div name="Foreground ferns" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <StorybookEnvironment layer="foreground" />
    </Interactive.Div>
  </AbsoluteFill>;
};

/** QA-only design sheet; not used in a production scene. */
export const CharacterDesignSheet: React.FC = () => <AbsoluteFill style={{ background: '#F1E9D7', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: 60, gap: 20 }}>
  <div style={{ height: 900 }}><StorybookCharacter pose="rest" expression="curious" /></div>
  <div style={{ height: 900 }}><StorybookCharacter pose="point" expression="delighted" /></div>
  <div style={{ height: 900 }}><StorybookCharacter pose="welcome" expression="thoughtful" /></div>
</AbsoluteFill>;
