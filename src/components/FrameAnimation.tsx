import React, { useId } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useResponsiveLayout } from "../config/responsive";

export interface SteppedFrameInfo {
  /** Quantized frame number aligned to targetFps (e.g., 12fps on a 30fps timeline). */
  steppedFrame: number;
  /** Integer index of the current animation cel (0, 1, 2, ...). */
  stepIndex: number;
  /** Progress [0..1] quantized to targetFps over durationInFrames. */
  steppedProgress: number;
}

/**
 * Deterministic stepped-frame hook for classic 2D hand-drawn / cel animation
 * ("animating on twos/threes", typically 8–12 FPS on a 30 FPS timeline).
 */
export function useSteppedFrame(
  targetFps = 12,
  durationInFramesOverride?: number
): SteppedFrameInfo {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compDuration } = useVideoConfig();
  const totalFrames = Math.max(1, durationInFramesOverride ?? compDuration);
  const safeTargetFps = Math.max(1, Math.min(fps, targetFps));
  const framesPerStep = fps / safeTargetFps;
  const stepIndex = Math.floor(frame / framesPerStep);
  const steppedFrame = Math.min(totalFrames, Math.floor(stepIndex * framesPerStep));
  const steppedProgress = Math.min(1, Math.max(0, steppedFrame / totalFrames));

  return { steppedFrame, stepIndex, steppedProgress };
}

export interface LineBoilFilterProps {
  id?: string;
  /** Local displacement scale; start around 0.3–0.6 and review at actual output size. */
  intensity?: number;
  /** How many times per second the hand-drawn line jitter updates (default 8 FPS). */
  boilFps?: number;
  /** Base frequency of the turbulence pattern (default 0.025). */
  baseFrequency?: number;
}

/**
 * SVG filter creating authentic hand-drawn "line boil" (subtle organic ink wobble)
 * deterministically driven by useCurrentFrame(). Apply via filter={`url(#${id})`}.
 */
export const LineBoilFilter: React.FC<LineBoilFilterProps> = ({
  id = "vds-line-boil",
  intensity = 0.45,
  boilFps = 8,
  baseFrequency = 0.025,
}) => {
  const { stepIndex } = useSteppedFrame(boilFps);
  const seed = (stepIndex % 24) + 1;

  return (
    <defs>
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={baseFrequency}
          numOctaves={2}
          seed={seed}
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale={intensity}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  );
};

export interface FrameSequenceSpriteProps {
  /** Array of image paths relative to public/ OR inline React SVG elements per cel. */
  frames: Array<string | React.ReactNode>;
  /** Playback rate of the cel sequence (default 10 FPS). */
  fps?: number;
  /** Loop behavior: "loop" repeats 0..N-1, "ping-pong" bounces, "hold" stops on last cel. */
  mode?: "loop" | "ping-pong" | "hold";
  /** Optional start frame offset relative to current Sequence. */
  startFrame?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Deterministic frame-by-frame cel / sprite sequence player.
 * Supports transparent PNG/WebP sequences in public/ or inline SVG cel nodes.
 */
export const FrameSequenceSprite: React.FC<FrameSequenceSpriteProps> = ({
  frames,
  fps: celFps = 10,
  mode = "loop",
  startFrame = 0,
  className,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frames.length === 0 || frame < startFrame) return null;

  const localFrame = Math.max(0, frame - startFrame);
  const rawIndex = Math.floor((localFrame * celFps) / Math.max(1, fps));

  let index: number;
  if (frames.length === 1) {
    index = 0;
  } else if (mode === "hold") {
    index = Math.min(frames.length - 1, rawIndex);
  } else if (mode === "ping-pong") {
    const cycle = (frames.length - 1) * 2;
    const pos = rawIndex % cycle;
    index = pos < frames.length ? pos : cycle - pos;
  } else {
    index = rawIndex % frames.length;
  }

  const current = frames[index];
  if (typeof current === "string") {
    const src =
      current.startsWith("http://") || current.startsWith("https://") || current.startsWith("/")
        ? current
        : staticFile(current);
    return <Img src={src} className={className} style={style} />;
  }

  return (
    <div className={className} style={style}>
      {current}
    </div>
  );
};

export interface CelShadedStageProps {
  background?: string;
  /** Subtle static paper grain; opt into seed animation separately after visual review. */
  paperGrain?: boolean;
  /** Off by default: changing a full-frame turbulence seed can cause distracting flicker. */
  animatePaperGrain?: boolean;
  /** Optional storybook/comic panel border inset (respects responsive aspect ratio). */
  panelBorder?: boolean;
  borderColor?: string;
  children: React.ReactNode;
}

/**
 * Responsive 2D animation stage for Frame-by-Frame Cel & Motion Comic episodes.
 * Works natively across 16:9 Landscape, 9:16 Portrait, and 1:1 Square.
 */
export const CelShadedStage: React.FC<CelShadedStageProps> = ({
  background = "#FAF6EE",
  paperGrain = true,
  animatePaperGrain = false,
  panelBorder = false,
  borderColor = "#1E293B",
  children,
}) => {
  const { isPortrait } = useResponsiveLayout();
  const { stepIndex } = useSteppedFrame(8);
  const grainSeed = animatePaperGrain ? (stepIndex % 12) + 1 : 3;
  const grainId = `paper-${useId().replace(/:/g, '')}`;
  const inset = isPortrait ? 28 : 36;

  return (
    <AbsoluteFill style={{ background, overflow: "hidden" }}>
      {children}

      {paperGrain && (
        <svg
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            opacity: 0.025,
            mixBlendMode: "multiply",
          }}
        >
          <filter id={grainId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.75"
              numOctaves={2}
              seed={grainSeed}
            />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${grainId})`} />
        </svg>
      )}

      {panelBorder && (
        <div
          style={{
            position: "absolute",
            inset,
            border: `4px solid ${borderColor}`,
            borderRadius: 16,
            pointerEvents: "none",
            boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.25)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
