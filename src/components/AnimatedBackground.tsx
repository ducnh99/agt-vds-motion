import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../animations/presets";
import { getThemePalette } from "../config/design-system";
import type { ThemeKey } from "../config/video";

export interface AnimatedBackgroundProps {
  theme?: ThemeKey;
  variant?: "cosmos" | "grid" | "gradient";
  starCount?: number;
  seed?: number;
  customTopColor?: string;
  customBottomColor?: string;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  theme = "space",
  variant = "cosmos",
  starCount = 90,
  seed = 42,
  customTopColor,
  customBottomColor,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const palette = getThemePalette(theme);

  const stars = useMemo(() => {
    const rand = createSeededRandom(seed);
    return Array.from({ length: starCount }, (_, index) => ({
      id: index,
      x: rand() * width,
      y: rand() * height,
      radius: 0.8 + rand() * 2.1,
      baseOpacity: 0.25 + rand() * 0.65,
      twinkleSpeed: 0.8 + rand() * 2.2,
      phase: rand() * Math.PI * 2,
    }));
  }, [seed, starCount, width, height]);

  const topColor = customTopColor ?? palette.backgroundSecondary;
  const bottomColor = customBottomColor ?? palette.background;
  const driftX = (frame * 0.12) % 80;
  const driftY = (frame * 0.08) % 80;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${topColor} 0%, ${bottomColor} 78%)`,
        overflow: "hidden",
      }}
    >
      {variant === "cosmos" ? (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="vds-nebula-glow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor={palette.primary} stopOpacity="0.14" />
              <stop offset="55%" stopColor={palette.secondary} stopOpacity="0.06" />
              <stop offset="100%" stopColor={palette.background} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={width} height={height} fill="url(#vds-nebula-glow)" />
          {stars.map((star) => {
            const twinkle =
              0.65 +
              0.35 *
                Math.sin((frame / fps) * star.twinkleSpeed * Math.PI + star.phase);
            return (
              <circle
                key={star.id}
                cx={star.x}
                cy={star.y}
                r={star.radius}
                fill="#FFFFFF"
                opacity={star.baseOpacity * twinkle}
              />
            );
          })}
        </svg>
      ) : null}

      {variant === "grid" ? (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0, opacity: 0.22 }}
        >
          <defs>
            <pattern
              id="vds-bg-grid"
              width="80"
              height="80"
              patternUnits="userSpaceOnUse"
              patternTransform={`translate(${driftX} ${driftY})`}
            >
              <path
                d="M 80 0 L 0 0 0 80"
                fill="none"
                stroke={palette.primary}
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width={width} height={height} fill="url(#vds-bg-grid)" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
