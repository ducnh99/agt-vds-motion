import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  SAFE_AREAS,
  SUBTITLE_STYLES,
  TYPOGRAPHY,
  type SubtitleDisplayMode,
} from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import type { SubtitleCue } from "../types/episode";
import { getActiveSubtitle } from "../utils/subtitles";

export interface SubtitleProps {
  cues: SubtitleCue[];
  aspectRatio?: AspectRatioKey;
  mode?: SubtitleDisplayMode;
  highlightColor?: string;
}

function renderHighlightedText(
  text: string,
  highlights: string[],
  highlightColor: string
): React.ReactNode {
  if (!highlights.length) {
    return text;
  }

  const escaped = highlights
    .filter(Boolean)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) {
    return text;
  }

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const isHighlight = highlights.some(
      (h) => h.toLowerCase() === part.toLowerCase()
    );
    return isHighlight ? (
      <span key={idx} style={{ color: highlightColor, fontWeight: 700 }}>
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

/**
 * Modern documentary subtitle overlay:
 * - Enabled by default (`minimal` mode) with crisp white typography, dark outline
 *   and soft drop-shadow readable over both bright and dark scenes — NO heavy box UI.
 * - Supports `none`, `minimal`, `standard`, and `keyword` modes.
 * - Adapts safe areas automatically for 1920x1080, 1080x1920, and 1080x1080.
 */
export const Subtitle: React.FC<SubtitleProps> = ({
  cues,
  aspectRatio,
  mode = SUBTITLE_STYLES.defaultMode,
  highlightColor = SUBTITLE_STYLES.highlightColor,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  if (mode === "none") {
    return null;
  }

  const resolvedAspect: AspectRatioKey =
    aspectRatio ??
    (width > height ? "landscape" : height > width ? "portrait" : "square");

  const activeCue = getActiveSubtitle(cues, frame);
  if (!activeCue) {
    return null;
  }

  const fadeInOp = interpolate(
    frame,
    [activeCue.startFrame, activeCue.startFrame + 5],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const fadeOutOp = interpolate(
    frame,
    [activeCue.endFrame - 5, activeCue.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const isPortrait = resolvedAspect === "portrait";
  const safeArea = SAFE_AREAS[resolvedAspect];
  const isMinimal = mode === "minimal";
  const shouldHighlight = mode === "keyword";
  const fontSize = isPortrait
    ? 40
    : isMinimal
      ? SUBTITLE_STYLES.minimalFontSize[resolvedAspect]
      : SUBTITLE_STYLES.fontSize[resolvedAspect];

  // Portrait 9:16 flattens landscape manual linebreaks and uses CSS balanced wrapping to prevent orphan words
  const displayText = isPortrait ? activeCue.text.replace(/\n+/g, " ") : activeCue.text;

  // Portrait 9:16 uses TikTok / YouTube Shorts / Reels safe area (above bottom 420px caption bar & left of 180px right action buttons)
  const padBottom = isPortrait ? 438 : isMinimal ? safeArea.subtitleBottom - 10 : safeArea.subtitleBottom;
  const padLeft = isPortrait ? 72 : safeArea.left;
  const padRight = isPortrait ? 176 : safeArea.right;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: isPortrait ? "flex-start" : "center",
        paddingBottom: padBottom,
        paddingLeft: padLeft,
        paddingRight: padRight,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: isPortrait ? "100%" : undefined,
          maxWidth: isPortrait ? "100%" : `${SUBTITLE_STYLES.maxWidthPercent}%`,
          backgroundColor: isMinimal
            ? "transparent"
            : SUBTITLE_STYLES.backgroundColor,
          color: "#FFFFFF",
          padding: isMinimal ? "4px 10px" : "10px 22px",
          borderRadius: isMinimal ? 0 : SUBTITLE_STYLES.borderRadius,
          fontFamily: TYPOGRAPHY.fontFamily.body,
          fontSize,
          fontWeight: TYPOGRAPHY.weight.semibold,
          lineHeight: isPortrait ? 1.32 : 1.38,
          textAlign: "center",
          WebkitTextStroke: isMinimal ? (isPortrait ? "1.2px rgba(2, 6, 23, 0.9)" : "0.8px rgba(2, 6, 23, 0.85)") : undefined,
          textShadow:
            "0 2px 6px rgba(0, 0, 0, 0.96), 0 4px 18px rgba(0, 0, 0, 0.9), 0 0 3px rgba(0, 0, 0, 1)",
          opacity: Math.min(fadeInOp, fadeOutOp),
          whiteSpace: isPortrait ? "normal" : "pre-line",
          textWrap: isPortrait ? "balance" : undefined,
        }}
      >
        {shouldHighlight
          ? renderHighlightedText(
              displayText,
              activeCue.highlights ?? [],
              highlightColor
            )
          : displayText}
      </div>
    </AbsoluteFill>
  );
};
