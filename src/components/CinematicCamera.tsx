import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";
import { organicFloat } from "../animations/advanced";

export type CameraShotPreset =
  | "establishing"
  | "wide"
  | "close-up"
  | "top-down"
  | "tracking"
  | "dolly-in"
  | "dolly-out"
  | "pan";

export interface CinematicCameraProps {
  shot?: CameraShotPreset;
  fromScale?: number;
  toScale?: number;
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  fromRotateDeg?: number;
  toRotateDeg?: number;
  originX?: string;
  originY?: string;
  /** Subtle organic camera drift amplitude in px (0 disables drift). */
  organicDriftPx?: number;
  /** Optional focus-pull blur on scene entry (in px, settles to 0). */
  focusPullInPx?: number;
  focusPullFrames?: number;
  durationInFrames?: number;
  children: React.ReactNode;
}

const SHOT_DEFAULTS: Record<
  CameraShotPreset,
  { fromScale: number; toScale: number; fromX: number; toX: number; fromY: number; toY: number }
> = {
  establishing: { fromScale: 1.0, toScale: 1.07, fromX: 0, toX: 0, fromY: 12, toY: -8 },
  wide: { fromScale: 1.04, toScale: 0.98, fromX: 0, toX: 0, fromY: 0, toY: 0 },
  "close-up": { fromScale: 1.12, toScale: 1.24, fromX: 0, toX: 0, fromY: 0, toY: 0 },
  "top-down": { fromScale: 1.02, toScale: 1.08, fromX: 0, toX: 0, fromY: 0, toY: 0 },
  tracking: { fromScale: 1.04, toScale: 1.04, fromX: 40, toX: -40, fromY: 0, toY: 0 },
  "dolly-in": { fromScale: 0.98, toScale: 1.16, fromX: 0, toX: 0, fromY: 0, toY: 0 },
  "dolly-out": { fromScale: 1.18, toScale: 1.0, fromX: 0, toX: 0, fromY: 0, toY: 0 },
  pan: { fromScale: 1.05, toScale: 1.05, fromX: -50, toX: 50, fromY: 0, toY: 0 },
};

export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  shot = "establishing",
  fromScale,
  toScale,
  fromX,
  toX,
  fromY,
  toY,
  fromRotateDeg = 0,
  toRotateDeg = 0,
  originX = "50%",
  originY = "50%",
  organicDriftPx = 3,
  focusPullInPx = 0,
  focusPullFrames = 18,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, fps } = useVideoConfig();
  const span = Math.max(1, durationInFrames ?? compDuration);
  const preset = SHOT_DEFAULTS[shot];

  const progress = interpolate(frame, [0, span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.dramatic,
  });

  const scale = interpolate(
    progress,
    [0, 1],
    [fromScale ?? preset.fromScale, toScale ?? preset.toScale]
  );
  const x =
    interpolate(progress, [0, 1], [fromX ?? preset.fromX, toX ?? preset.toX]) +
    (organicDriftPx > 0 ? organicFloat(frame, fps, organicDriftPx, 0.14, 0.4) : 0);
  const y =
    interpolate(progress, [0, 1], [fromY ?? preset.fromY, toY ?? preset.toY]) +
    (organicDriftPx > 0 ? organicFloat(frame, fps, organicDriftPx * 0.7, 0.11, 1.9) : 0);
  const rot = interpolate(progress, [0, 1], [fromRotateDeg, toRotateDeg]);

  const blurPx =
    focusPullInPx > 0
      ? interpolate(frame, [0, Math.max(1, focusPullFrames)], [focusPullInPx, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASINGS.decelerate,
        })
      : 0;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) scale(${scale}) rotate(${rot}deg)`,
        transformOrigin: `${originX} ${originY}`,
        filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
