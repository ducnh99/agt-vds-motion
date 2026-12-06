import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface AnimatedTextProps {
  text: string;
  delayFrames?: number;
  durationInFrames?: number;
  variant?: "fade-up" | "fade-in" | "scale-in" | "typewriter";
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: "left" | "center" | "right";
  maxWidth?: number;
  style?: React.CSSProperties;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  delayFrames = 0,
  durationInFrames = 18,
  variant = "fade-up",
  fontSize = TYPOGRAPHY.scale.body,
  fontWeight = TYPOGRAPHY.weight.medium,
  color = "#F8FAFC",
  align = "left",
  maxWidth,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  if (variant === "typewriter") {
    const visibleChars = Math.floor(
      interpolate(localFrame, [0, Math.max(1, durationInFrames)], [0, text.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    );
    return (
      <div
        style={{
          fontFamily: TYPOGRAPHY.fontFamily.body,
          fontSize,
          fontWeight,
          color,
          textAlign: align,
          maxWidth,
          lineHeight: TYPOGRAPHY.lineHeight.normal,
          ...style,
        }}
      >
        {text.slice(0, visibleChars)}
      </div>
    );
  }

  const progress =
    variant === "scale-in"
      ? springProgress(frame, fps, delayFrames, "snappy")
      : interpolate(localFrame, [0, Math.max(1, durationInFrames)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASINGS.decelerate,
        });

  const opacity = interpolate(progress, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY =
    variant === "fade-up" ? interpolate(progress, [0, 1], [22, 0]) : 0;
  const scale =
    variant === "scale-in" ? interpolate(progress, [0, 1], [0.88, 1]) : 1;

  return (
    <div
      style={{
        fontFamily: TYPOGRAPHY.fontFamily.body,
        fontSize,
        fontWeight,
        color,
        textAlign: align,
        maxWidth,
        lineHeight: TYPOGRAPHY.lineHeight.normal,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        ...style,
      }}
    >
      {text}
    </div>
  );
};
