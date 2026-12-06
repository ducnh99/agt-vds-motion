import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";
import { AnimatedCounter } from "./AnimatedCounter";

export interface AnimatedNumberProps {
  value: number;
  label?: string;
  unit?: string;
  decimals?: number;
  delayFrames?: number;
  durationInFrames?: number;
  accentColor?: string;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  style?: React.CSSProperties;
}

const SIZE_MAP = {
  sm: { number: 34, unit: 18, label: 16 },
  md: { number: 52, unit: 22, label: 20 },
  lg: { number: 72, unit: 28, label: 24 },
} as const;

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  label,
  unit = "",
  decimals = 0,
  delayFrames = 0,
  durationInFrames = 36,
  accentColor = "#38BDF8",
  textColor = "#F8FAFC",
  size = "md",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = springProgress(frame, fps, delayFrames, "snappy");
  const dims = SIZE_MAP[size];

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 6,
        opacity: interpolate(entry, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(entry, [0, 1], [18, 0])}px)`,
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <AnimatedCounter
          to={value}
          decimals={decimals}
          delayFrames={delayFrames}
          durationInFrames={durationInFrames}
          fontSize={dims.number}
          color={accentColor}
        />
        {unit ? (
          <span
            style={{
              fontFamily: TYPOGRAPHY.fontFamily.body,
              fontSize: dims.unit,
              fontWeight: TYPOGRAPHY.weight.semibold,
              color: textColor,
              opacity: 0.85,
            }}
          >
            {unit}
          </span>
        ) : null}
      </div>
      {label ? (
        <span
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: dims.label,
            fontWeight: TYPOGRAPHY.weight.medium,
            color: textColor,
            opacity: 0.78,
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
};
