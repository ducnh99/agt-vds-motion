import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface AnimatedLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delayFrames?: number;
  durationInFrames?: number;
  color?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  opacity?: number;
}

export const AnimatedLine: React.FC<AnimatedLineProps> = ({
  x1,
  y1,
  x2,
  y2,
  delayFrames = 0,
  durationInFrames = 20,
  color = "#38BDF8",
  strokeWidth = 2.5,
  strokeDasharray,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delayFrames);
  const progress = interpolate(
    localFrame,
    [0, Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
    }
  );

  const length = Math.hypot(x2 - x1, y2 - y1) || 1;

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={strokeDasharray ?? `${length}`}
      strokeDashoffset={strokeDasharray ? 0 : length * (1 - progress)}
      opacity={strokeDasharray ? opacity * progress : opacity}
    />
  );
};
