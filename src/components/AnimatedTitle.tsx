import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface AnimatedTitleProps {
  title: string;
  subtitle?: string;
  kicker?: string;
  delayFrames?: number;
  align?: "left" | "center" | "right";
  accentColor?: string;
  titleColor?: string;
  subtitleColor?: string;
  titleSize?: number;
  showAccentBar?: boolean;
  style?: React.CSSProperties;
}

export const AnimatedTitle: React.FC<AnimatedTitleProps> = ({
  title,
  subtitle,
  kicker,
  delayFrames = 0,
  align = "center",
  accentColor = "#FBBF24",
  titleColor = "#F8FAFC",
  subtitleColor = "#CBD5E1",
  titleSize = TYPOGRAPHY.scale.display,
  showAccentBar = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kickerProgress = springProgress(frame, fps, delayFrames, "snappy");
  const titleProgress = springProgress(frame, fps, delayFrames + 4, "smooth");
  const barProgress = springProgress(frame, fps, delayFrames + 9, "snappy");
  const subtitleProgress = springProgress(frame, fps, delayFrames + 12, "smooth");

  const flexAlign =
    align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: flexAlign,
        textAlign: align,
        gap: 14,
        ...style,
      }}
    >
      {kicker ? (
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: TYPOGRAPHY.scale.caption,
            fontWeight: TYPOGRAPHY.weight.bold,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: accentColor,
            opacity: kickerProgress,
            transform: `translateY(${interpolate(kickerProgress, [0, 1], [14, 0])}px)`,
          }}
        >
          {kicker}
        </div>
      ) : null}

      <div
        style={{
          fontFamily: TYPOGRAPHY.fontFamily.heading,
          fontSize: titleSize,
          fontWeight: TYPOGRAPHY.weight.extrabold,
          color: titleColor,
          lineHeight: TYPOGRAPHY.lineHeight.tight,
          letterSpacing: "-0.02em",
          opacity: titleProgress,
          transform: `translateY(${interpolate(titleProgress, [0, 1], [28, 0])}px)`,
        }}
      >
        {title}
      </div>

      {showAccentBar ? (
        <div
          style={{
            width: interpolate(barProgress, [0, 1], [0, 120]),
            height: 5,
            borderRadius: 999,
            backgroundColor: accentColor,
            opacity: barProgress,
          }}
        />
      ) : null}

      {subtitle ? (
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: TYPOGRAPHY.scale.h3,
            fontWeight: TYPOGRAPHY.weight.regular,
            color: subtitleColor,
            lineHeight: TYPOGRAPHY.lineHeight.normal,
            maxWidth: 960,
            opacity: subtitleProgress,
            transform: `translateY(${interpolate(subtitleProgress, [0, 1], [16, 0])}px)`,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
