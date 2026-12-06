import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface AnimatedCounterProps {
  from?: number;
  to: number;
  delayFrames?: number;
  durationInFrames?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  fontSize?: number;
  color?: string;
  style?: React.CSSProperties;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  from = 0,
  to,
  delayFrames = 0,
  durationInFrames = 36,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = "vi-VN",
  fontSize = TYPOGRAPHY.scale.h1,
  color = "#F8FAFC",
  style,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delayFrames);

  const value = interpolate(
    localFrame,
    [0, Math.max(1, durationInFrames)],
    [from, to],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
    }
  );

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  return (
    <span
      style={{
        fontFamily: TYPOGRAPHY.fontFamily.mono,
        fontSize,
        fontWeight: TYPOGRAPHY.weight.bold,
        color,
        fontVariantNumeric: "tabular-nums",
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
