import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../animations/presets";
import { DOCUMENTARY_ART_DIRECTION } from "../config/design-system";
import { CinematicCamera, type CameraShotPreset } from "./CinematicCamera";

export interface CinematicScene25DProps {
  /** High-resolution base artwork relative to public/ (e.g. "images/sunlight-to-earth-v3/scene1-sun-establishing.png"). */
  imageSrc: string;
  /** Optional foreground transparent PNG/WebP overlay relative to public/. */
  foregroundImageSrc?: string;
  shot?: CameraShotPreset;
  fromScale?: number;
  toScale?: number;
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  originX?: string;
  originY?: string;
  focusPullInPx?: number;
  /** Atmospheric floating particles color and count. */
  particleColor?: string;
  particleCount?: number;
  particleDriftX?: number;
  /** Optional warm/cool atmospheric light wash tint. */
  lightWashColor?: string;
  lightWashOpacity?: number;
  lightWashPosition?: string;
  /** Brightness / contrast / saturation grading curve. */
  brightness?: number;
  contrast?: number;
  seed?: number;
  /** Overlay SVG/HUD elements (scientific paths, light beams, minimal labels). */
  children?: React.ReactNode;
}

/**
 * Flagship Cinematic 2.5D compositing component for Semi-Realistic Documentary scenes:
 * combines high-resolution imagery with depth-separated camera motion, animated
 * atmospheric particles, volumetric light wash, filmic vignette, and deterministic
 * SVG/HUD scientific overlays.
 */
export const CinematicScene25D: React.FC<CinematicScene25DProps> = ({
  imageSrc,
  foregroundImageSrc,
  shot = "dolly-in",
  fromScale = 1.02,
  toScale = 1.12,
  fromX = 0,
  toX = 0,
  fromY = 0,
  toY = 0,
  originX = "50%",
  originY = "50%",
  focusPullInPx = 0,
  particleColor = "#FEF08A",
  particleCount = 34,
  particleDriftX = 18,
  lightWashColor,
  lightWashOpacity = 0.22,
  lightWashPosition = "20% 50%",
  brightness = 1,
  contrast = 1.04,
  seed = 909,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const elapsedSec = frame / fps;

  const particles = useMemo(() => {
    const rand = createSeededRandom(seed);
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: rand() * width,
      y: rand() * height,
      r: 1.0 + rand() * 2.6,
      depth: 0.4 + rand() * 1.1,
      alpha: 0.16 + rand() * 0.44,
      phase: rand() * Math.PI * 2,
    }));
  }, [seed, particleCount, width, height]);

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#02040D", overflow: "hidden" }}>
      {/* Layer 1: High-resolution semi-realistic artwork driven by CinematicCamera */}
      <CinematicCamera
        shot={shot}
        fromScale={fromScale}
        toScale={toScale}
        fromX={fromX}
        toX={toX}
        fromY={fromY}
        toY={toY}
        originX={originX}
        originY={originY}
        focusPullInPx={focusPullInPx}
        organicDriftPx={3}
        durationInFrames={durationInFrames}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: `brightness(${brightness}) contrast(${contrast})`,
          }}
        />
      </CinematicCamera>

      {/* Layer 2: Optional transparent foreground parallax artwork */}
      {foregroundImageSrc ? (
        <AbsoluteFill
          style={{
            transform: `translate3d(${(progress - 0.5) * -55}px, 0, 0) scale(${interpolate(progress, [0, 1], [1.02, 1.08])})`,
            pointerEvents: "none",
          }}
        >
          <Img
            src={staticFile(foregroundImageSrc)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Layer 3: Volumetric atmospheric light wash */}
      {lightWashColor ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${lightWashPosition}, ${lightWashColor} 0%, rgba(0,0,0,0) 62%)`,
            opacity: lightWashOpacity,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* Layer 4: Scientific / Documentary SVG Overlays (paths, light beams, minimal labels) */}
      {children ? <AbsoluteFill>{children}</AbsoluteFill> : null}

      {/* Layer 5: Foreground drifting atmospheric / cosmic dust particles */}
      {particleCount > 0 ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            {particles.map((p) => {
              const cx =
                (((p.x - elapsedSec * particleDriftX * p.depth) % width) + width) %
                width;
              const cy =
                p.y + Math.sin(elapsedSec * 0.9 + p.phase) * 8 * p.depth;
              const twinkle = 0.65 + 0.35 * Math.sin(elapsedSec * 2.2 + p.phase);
              return (
                <circle
                  key={p.id}
                  cx={cx}
                  cy={cy}
                  r={p.r}
                  fill={particleColor}
                  opacity={p.alpha * twinkle}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      ) : null}

      {/* Layer 6: Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          background: DOCUMENTARY_ART_DIRECTION.lighting.cinematicVignette,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
