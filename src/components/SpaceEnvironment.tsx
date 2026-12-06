import React, { useId, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../animations/presets";
import { DOCUMENTARY_ART_DIRECTION } from "../config/design-system";

export interface SpaceEnvironmentProps {
  /** Horizontal parallax travel speed in px/sec (positive drifts stars left to simulate forward travel). */
  driftSpeedX?: number;
  /** Subtle warm solar glow intensity on left edge (0..1). */
  solarEdgeGlow?: number;
  /** Subtle cool planetary glow intensity on right edge (0..1). */
  earthEdgeGlow?: number;
  seed?: number;
  starCount?: number;
  showVignette?: boolean;
}

export const SpaceEnvironment: React.FC<SpaceEnvironmentProps> = ({
  driftSpeedX = 6,
  solarEdgeGlow = 0.25,
  earthEdgeGlow = 0.12,
  seed = 777,
  starCount = 150,
  showVignette = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const elapsedSec = frame / fps;

  const { farStars, midStars, nearDust } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const far = Array.from({ length: Math.round(starCount * 0.55) }, (_, i) => ({
      id: i,
      x: rand() * width,
      y: rand() * height,
      r: 0.6 + rand() * 1.1,
      opacity: 0.2 + rand() * 0.5,
      color: rand() > 0.8 ? "#BFDBFE" : "#F8FAFC",
      twinkle: 0.6 + rand() * 1.6,
      phase: rand() * Math.PI * 2,
    }));

    const mid = Array.from({ length: Math.round(starCount * 0.35) }, (_, i) => ({
      id: i,
      x: rand() * width,
      y: rand() * height,
      r: 1.2 + rand() * 1.8,
      opacity: 0.35 + rand() * 0.55,
      color: rand() > 0.72 ? "#FDE68A" : rand() > 0.45 ? "#93C5FD" : "#FFFFFF",
      twinkle: 1.0 + rand() * 2.1,
      phase: rand() * Math.PI * 2,
    }));

    const near = Array.from({ length: Math.round(starCount * 0.18) }, (_, i) => ({
      id: i,
      x: rand() * width,
      y: rand() * height,
      r: 1.8 + rand() * 2.8,
      opacity: 0.14 + rand() * 0.26,
      color: rand() > 0.5 ? "#FEF08A" : "#7DD3FC",
    }));

    return { farStars: far, midStars: mid, nearDust: near };
  }, [seed, starCount, width, height]);

  const wrapX = (x: number, speedFactor: number) =>
    (((x - elapsedSec * driftSpeedX * speedFactor) % width) + width) % width;

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 32% 45%, #111D42 0%, #070B1E 52%, #02040D 100%)",
        overflow: "hidden",
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <radialGradient id={`neb-blue-${uid}`} cx="28%" cy="34%" r="48%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#6366F1" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#02040D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`neb-violet-${uid}`} cx="74%" cy="62%" r="44%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.18" />
            <stop offset="52%" stopColor="#0EA5E9" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#02040D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`neb-warm-${uid}`} cx="8%" cy="50%" r="52%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity={solarEdgeGlow} />
            <stop offset="50%" stopColor="#EA580C" stopOpacity={solarEdgeGlow * 0.32} />
            <stop offset="100%" stopColor="#02040D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`neb-earth-${uid}`} cx="92%" cy="52%" r="42%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity={earthEdgeGlow} />
            <stop offset="100%" stopColor="#02040D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Layer 1: Far Nebula Clouds */}
        <rect width={width} height={height} fill={`url(#neb-blue-${uid})`} />
        <rect width={width} height={height} fill={`url(#neb-violet-${uid})`} />
        {solarEdgeGlow > 0 ? (
          <rect width={width} height={height} fill={`url(#neb-warm-${uid})`} />
        ) : null}
        {earthEdgeGlow > 0 ? (
          <rect width={width} height={height} fill={`url(#neb-earth-${uid})`} />
        ) : null}

        {/* Subtle distant Milky Way diagonal band */}
        <ellipse
          cx={width * 0.52}
          cy={height * 0.46}
          rx={width * 0.65}
          ry={height * 0.14}
          fill="#60A5FA"
          opacity={0.045}
          transform={`rotate(-16 ${width * 0.52} ${height * 0.46})`}
        />

        {/* Layer 2: Far Starfield (slow parallax) */}
        {farStars.map((s) => {
          const twinkle =
            0.68 + 0.32 * Math.sin(elapsedSec * s.twinkle * Math.PI + s.phase);
          return (
            <circle
              key={`f-${s.id}`}
              cx={wrapX(s.x, 0.25)}
              cy={s.y}
              r={s.r}
              fill={s.color}
              opacity={s.opacity * twinkle}
            />
          );
        })}

        {/* Layer 3: Midground Bright Stars (medium parallax) */}
        {midStars.map((s) => {
          const twinkle =
            0.72 + 0.28 * Math.sin(elapsedSec * s.twinkle * Math.PI + s.phase);
          return (
            <circle
              key={`m-${s.id}`}
              cx={wrapX(s.x, 0.65)}
              cy={s.y}
              r={s.r}
              fill={s.color}
              opacity={s.opacity * twinkle}
            />
          );
        })}

        {/* Layer 4: Foreground Cosmic Dust (fast parallax) */}
        {nearDust.map((d) => (
          <circle
            key={`n-${d.id}`}
            cx={wrapX(d.x, 1.45)}
            cy={d.y}
            r={d.r}
            fill={d.color}
            opacity={d.opacity}
          />
        ))}
      </svg>

      {showVignette ? (
        <AbsoluteFill
          style={{
            background: DOCUMENTARY_ART_DIRECTION.lighting.cinematicVignette,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
