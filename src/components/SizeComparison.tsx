import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress, staggerDelay } from "../animations/presets";
import { TYPOGRAPHY } from "../config/design-system";

export interface SizeComparisonItem {
  label: string;
  diameterKm: number;
  color: string;
  subtitle?: string;
}

export interface SizeComparisonProps {
  items: SizeComparisonItem[];
  maxVisualRadius?: number;
  delayFrames?: number;
  scaleDisclaimer?: string;
  useSqrtScale?: boolean;
}

export const SizeComparison: React.FC<SizeComparisonProps> = ({
  items,
  maxVisualRadius = 110,
  delayFrames = 0,
  scaleDisclaimer,
  useSqrtScale = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxDiameter = Math.max(...items.map((item) => item.diameterKm), 1);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        fontFamily: TYPOGRAPHY.fontFamily.body,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 56,
        }}
      >
        {items.map((item, index) => {
          const entry = springProgress(
            frame,
            fps,
            delayFrames + staggerDelay(index, 7),
            "smooth"
          );
          const ratio = item.diameterKm / maxDiameter;
          const visualR = Math.max(
            14,
            (useSqrtScale ? Math.sqrt(ratio) : ratio) * maxVisualRadius
          );
          const diameterPx = visualR * 2;

          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
                opacity: entry,
                transform: `scale(${interpolate(entry, [0, 1], [0.5, 1])})`,
              }}
            >
              <div
                style={{
                  width: diameterPx,
                  height: diameterPx,
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 32% 30%, #FFFFFF 0%, ${item.color} 38%, #0F172A 100%)`,
                  boxShadow: `0 0 28px ${item.color}55`,
                }}
              />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#F8FAFC" }}>
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    color: "#CBD5E1",
                    fontFamily: TYPOGRAPHY.fontFamily.mono,
                    marginTop: 4,
                  }}
                >
                  {item.diameterKm.toLocaleString("vi-VN")} km
                </div>
                {item.subtitle ? (
                  <div style={{ fontSize: 15, color: "#94A3B8", marginTop: 2 }}>
                    {item.subtitle}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {scaleDisclaimer ? (
        <div
          style={{
            fontSize: 16,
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
