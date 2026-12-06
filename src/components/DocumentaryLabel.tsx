import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface DocumentaryLabelProps {
  value: string;
  caption?: string;
  x: number;
  y: number;
  delayFrames?: number;
  accentColor?: string;
  align?: "left" | "center" | "right";
  pointerTargetX?: number;
  pointerTargetY?: number;
}

/**
 * Minimal, non-intrusive Visual-First documentary callout (metric + short label
 * + optional crisp thin pointer line — zero PowerPoint cards or paragraphs).
 */
export const DocumentaryLabel: React.FC<DocumentaryLabelProps> = ({
  value,
  caption,
  x,
  y,
  delayFrames = 0,
  accentColor = "#FDE047",
  align = "left",
  pointerTargetX,
  pointerTargetY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = springProgress(frame, fps, delayFrames, "snappy");

  const textAnchor =
    align === "center" ? "middle" : align === "right" ? "end" : "start";

  return (
    <g opacity={entry}>
      {typeof pointerTargetX === "number" && typeof pointerTargetY === "number" ? (
        <>
          <line
            x1={pointerTargetX}
            y1={pointerTargetY}
            x2={x}
            y2={y + 6}
            stroke={accentColor}
            strokeWidth={1.8}
            strokeOpacity={0.75}
          />
          <circle cx={pointerTargetX} cy={pointerTargetY} r={4.5} fill={accentColor} />
        </>
      ) : null}

      <g
        transform={`translate(${x}, ${y + interpolate(entry, [0, 1], [10, 0])})`}
      >
        <text
          x={0}
          y={0}
          textAnchor={textAnchor}
          fill={accentColor}
          fontSize={32}
          fontWeight={800}
          fontFamily={TYPOGRAPHY.fontFamily.mono}
        >
          {value}
        </text>
        {caption ? (
          <text
            x={0}
            y={26}
            textAnchor={textAnchor}
            fill="#E2E8F0"
            fontSize={18}
            fontWeight={500}
            fontFamily={TYPOGRAPHY.fontFamily.body}
            opacity={0.9}
          >
            {caption}
          </text>
        ) : null}
      </g>
    </g>
  );
};
