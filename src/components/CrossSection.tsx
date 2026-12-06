import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress, staggerDelay } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface CrossSectionLayer {
  name: string;
  radiusRatio: number; // 0..1 from center to outer crust
  color: string;
  detail?: string;
}

export interface CrossSectionProps {
  title?: string;
  layers: CrossSectionLayer[];
  radius?: number;
  delayFrames?: number;
  scaleDisclaimer?: string;
}

export const CrossSection: React.FC<CrossSectionProps> = ({
  title,
  layers,
  radius = 180,
  delayFrames = 0,
  scaleDisclaimer = "Minh họa cấu tạo không theo tỷ lệ thực tế",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sortedOuterToInner = [...layers].sort(
    (a, b) => b.radiusRatio - a.radiusRatio
  );

  const svgWidth = radius * 2 + 420;
  const svgHeight = radius * 2 + 90;
  const cx = radius + 40;
  const cy = radius + 45;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      {title ? (
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.heading,
            fontSize: 32,
            fontWeight: 700,
            color: "#F8FAFC",
            marginBottom: 12,
          }}
        >
          {title}
        </div>
      ) : null}

      <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        {sortedOuterToInner.map((layer, index) => {
          const entry = springProgress(
            frame,
            fps,
            delayFrames + staggerDelay(index, 6),
            "smooth"
          );
          const r = radius * layer.radiusRatio * entry;
          const labelY = 56 + index * 64;
          const anchorX = cx + r * 0.65;
          const anchorY = cy - r * 0.45;

          return (
            <g key={layer.name}>
              <circle
                cx={cx}
                cy={cy}
                r={Math.max(0, r)}
                fill={layer.color}
                stroke="#0B1221"
                strokeWidth={2}
              />
              <line
                x1={anchorX}
                y1={anchorY}
                x2={cx + radius + 55}
                y2={labelY}
                stroke={layer.color}
                strokeWidth={2}
                opacity={entry}
              />
              <circle
                cx={cx + radius + 55}
                cy={labelY}
                r={5}
                fill={layer.color}
                opacity={entry}
              />
              <text
                x={cx + radius + 70}
                y={labelY + 5}
                fill="#F8FAFC"
                fontSize={20}
                fontWeight={700}
                fontFamily={TYPOGRAPHY.fontFamily.body}
                opacity={interpolate(entry, [0.2, 1], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              >
                {layer.name}
              </text>
              {layer.detail ? (
                <text
                  x={cx + radius + 70}
                  y={labelY + 26}
                  fill="#94A3B8"
                  fontSize={15}
                  fontFamily={TYPOGRAPHY.fontFamily.body}
                  opacity={entry}
                >
                  {layer.detail}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {scaleDisclaimer ? (
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            color: "#94A3B8",
            fontStyle: "italic",
          }}
        >
          * {scaleDisclaimer}
        </div>
      ) : null}
    </div>
  );
};
