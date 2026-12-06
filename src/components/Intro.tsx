import React from "react";
import { AbsoluteFill } from "remotion";
import { getThemePalette } from "../config/design-system";
import type { ThemeKey } from "../config/video";
import { AnimatedIcon, type BuiltinIconName } from "./AnimatedIcon";
import { AnimatedTitle } from "./AnimatedTitle";

export interface IntroProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  theme?: ThemeKey;
  icon?: BuiltinIconName;
}

export const Intro: React.FC<IntroProps> = ({
  kicker = "KHÁM PHÁ KHOA HỌC",
  title,
  subtitle,
  theme = "space",
  icon = "planet",
}) => {
  const palette = getThemePalette(theme);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "0 120px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <AnimatedIcon name={icon} size={74} color={palette.accent} pulse />
        <AnimatedTitle
          kicker={kicker}
          title={title}
          subtitle={subtitle}
          accentColor={palette.accent}
          titleColor={palette.textPrimary}
          subtitleColor={palette.textSecondary}
          align="center"
        />
      </div>
    </AbsoluteFill>
  );
};
