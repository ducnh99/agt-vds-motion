import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface DistanceComparisonProps {
  fromLabel: string;
  toLabel: string;
  distanceText: string;
  subtitle?: string;
  width?: number;
  delayFrames?: number;
  durationInFrames?: number;
  accentColor?: string;
  fromColor?: string;
  toColor?: string;
}

export const DistanceComparison: React.FC<DistanceComparisonProps> = ({
  fromLabel,
  toLabel,
  distanceText,
  subtitle,
  width = 1100,
  delayFrames = 0,
  durationInFrames = 36,
  accentColor = "#38BDF8",
  fromColor = "#FBBF24",
  toColor = "#60A5FA",
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame - delayFrames,
    [0, Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.dramatic,
    }
  );

  const lineStart = 120;
  const lineEnd = width - 120;
  const currentEnd = lineStart + (lineEnd - lineStart) * progress;

  return (
    <svg width={width} height={200} viewBox={`0 0 ${width} 200`}>
      <line
        x1={lineStart}
        y1={96}
        x2={lineEnd}
        y2={96}
        stroke="rgba(148,163,184,0.22)"
        strokeWidth={4}
        strokeDasharray="8 8"
      />
      <line
        x1={lineStart}
        y1={96}
        x2={currentEnd}
        y2={96}
        stroke={accentColor}
        strokeWidth={4}
        strokeLinecap="round"
      />

      <circle cx={lineStart} cy={96} r={18} fill={fromColor} />
      <text
        x={lineStart}
        y={144}
        textAnchor="middle"
        fill="#F8FAFC"
        fontSize={22}
        fontWeight={700}
        fontFamily={TYPOGRAPHY.fontFamily.body}
      >
        {fromLabel}
      </text>

      <circle
        cx={lineEnd}
        cy={96}
        r={18}
        fill={toColor}
        opacity={interpolate(progress, [0.75, 1], [0.25, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
      />
      <text
        x={lineEnd}
        y={144}
        textAnchor="middle"
        fill="#F8FAFC"
        fontSize={22}
        fontWeight={700}
        fontFamily={TYPOGRAPHY.fontFamily.body}
      >
        {toLabel}
      </text>

      <text
        x={width / 2}
        y={56}
        textAnchor="middle"
        fill={accentColor}
        fontSize={32}
        fontWeight={800}
        fontFamily={TYPOGRAPHY.fontFamily.mono}
        opacity={progress}
      >
        {distanceText}
      </text>
      {subtitle ? (
        <text
          x={width / 2}
          y={178}
          textAnchor="middle"
          fill="#94A3B8"
          fontSize={18}
          fontFamily={TYPOGRAPHY.fontFamily.body}
          opacity={progress}
        >
          {subtitle}
        </text>
      ) : null}
    </svg>
  );
};
