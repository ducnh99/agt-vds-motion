import React from "react";
import { AbsoluteFill } from "remotion";
import { getThemePalette, TYPOGRAPHY } from "../config/design-system";
import type { ThemeKey } from "../config/video";
import { AnimatedIcon } from "./AnimatedIcon";
import { AnimatedText } from "./AnimatedText";
import { AnimatedTitle } from "./AnimatedTitle";

export interface OutroProps {
  title?: string;
  callToAction?: string;
  sourceNote?: string;
  theme?: ThemeKey;
}

export const Outro: React.FC<OutroProps> = ({
  title = "Khám phá thêm nhiều điều kỳ diệu",
  callToAction = "Theo dõi để đón xem các tập khoa học & vũ trụ tiếp theo",
  sourceNote,
  theme = "space",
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
        <AnimatedIcon name="star" size={64} color={palette.accent} pulse />
        <AnimatedTitle
          title={title}
          subtitle={callToAction}
          accentColor={palette.accent}
          titleColor={palette.textPrimary}
          subtitleColor={palette.textSecondary}
          titleSize={58}
          align="center"
        />
        {sourceNote ? (
          <AnimatedText
            text={sourceNote}
            delayFrames={14}
            fontSize={TYPOGRAPHY.scale.caption}
            color={palette.textMuted}
            align="center"
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
