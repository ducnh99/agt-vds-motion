import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface AnimatedArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delayFrames?: number;
  durationInFrames?: number;
  color?: string;
  strokeWidth?: number;
  headSize?: number;
  curved?: boolean;
  curveOffset?: number;
  dashed?: boolean;
}

export const AnimatedArrow: React.FC<AnimatedArrowProps> = ({
  x1,
  y1,
  x2,
  y2,
  delayFrames = 0,
  durationInFrames = 24,
  color = "#FBBF24",
  strokeWidth = 3,
  headSize = 14,
  curved = false,
  curveOffset = 40,
  dashed = false,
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

  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy) || 1;
  const midX = (x1 + x2) / 2 - (dy / length) * curveOffset;
  const midY = (y1 + y2) / 2 + (dx / length) * curveOffset;

  const pathD = curved
    ? `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`
    : `M ${x1} ${y1} L ${x2} ${y2}`;

  const approxLength = curved ? length * 1.25 : length;
  const angle = curved
    ? Math.atan2(y2 - midY, x2 - midX)
    : Math.atan2(dy, dx);

  const headX1 = x2 - headSize * Math.cos(angle - Math.PI / 6);
  const headY1 = y2 - headSize * Math.sin(angle - Math.PI / 6);
  const headX2 = x2 - headSize * Math.cos(angle + Math.PI / 6);
  const headY2 = y2 - headSize * Math.sin(angle + Math.PI / 6);

  const headOpacity = interpolate(progress, [0.75, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? "8 6" : `${approxLength}`}
        strokeDashoffset={dashed ? 0 : approxLength * (1 - progress)}
        opacity={dashed ? progress : 1}
      />
      <path
        d={`M ${headX1} ${headY1} L ${x2} ${y2} L ${headX2} ${headY2}`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOpacity}
      />
    </g>
  );
};
