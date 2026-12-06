import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../animations/presets";

export interface LightBeamSequenceProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Progress of the light wave head along the beam (0..1). */
  progress: number;
  thickness?: number;
  waveAmplitude?: number;
  seed?: number;
}

/**
 * Expressive volumetric sunlight beam & electromagnetic photon wave with
 * glowing outer cone, animated sinusoidal light wave, bright core, and
 * shimmering light particles.
 */
export const LightBeamSequence: React.FC<LightBeamSequenceProps> = ({
  x1,
  y1,
  x2,
  y2,
  progress,
  thickness = 10,
  waveAmplitude = 14,
  seed = 314,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const elapsedSec = frame / fps;

  const clamped = Math.max(0, Math.min(1, progress));
  const headX = x1 + (x2 - x1) * clamped;
  const headY = y1 + (y2 - y1) * clamped;
  const beamLen = Math.hypot(headX - x1, headY - y1);
  const angleDeg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

  const sparkles = useMemo(() => {
    const rand = createSeededRandom(seed);
    return Array.from({ length: 24 }, (_, i) => ({
      id: i,
      posRatio: rand(),
      offsetY: (rand() - 0.5) * 42,
      r: 1.4 + rand() * 2.8,
      phase: rand() * Math.PI * 2,
    }));
  }, [seed]);

  if (clamped <= 0.005) {
    return null;
  }

  // Build sinusoidal electromagnetic wave path along local X axis [0..beamLen]
  const waveSteps = 44;
  const wavePoints: string[] = [];
  for (let i = 0; i <= waveSteps; i++) {
    const t = i / waveSteps;
    const lx = t * beamLen;
    const envelope = Math.sin(t * Math.PI);
    const ly =
      Math.sin(lx * 0.045 - elapsedSec * 14) * waveAmplitude * envelope;
    wavePoints.push(`${i === 0 ? "M" : "L"} ${lx.toFixed(1)} ${ly.toFixed(1)}`);
  }

  return (
    <g transform={`translate(${x1}, ${y1}) rotate(${angleDeg})`}>
      <defs>
        <linearGradient
          id={`beam-core-${uid}`}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={0}
          x2={Math.max(10, beamLen)}
          y2={0}
        >
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
          <stop offset="55%" stopColor="#FDE047" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
        </linearGradient>

        <radialGradient id={`photon-head-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="35%" stopColor="#FEF08A" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#F59E0B" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft volumetric outer glow */}
      <rect
        x={0}
        y={-thickness * 1.9}
        width={beamLen}
        height={thickness * 3.8}
        rx={thickness * 1.9}
        fill={`url(#beam-core-${uid})`}
        opacity={0.22}
      />

      {/* Core golden beam */}
      <rect
        x={0}
        y={-thickness / 2}
        width={beamLen}
        height={thickness}
        rx={thickness / 2}
        fill={`url(#beam-core-${uid})`}
      />

      {/* Animated electromagnetic wave crest */}
      <path
        d={wavePoints.join(" ")}
        fill="none"
        stroke="#FEF9C3"
        strokeWidth={2.2}
        opacity={0.72}
      />

      {/* Trailing shimmer particles */}
      {sparkles.map((s) => {
        const px = s.posRatio * beamLen;
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(elapsedSec * 5 + s.phase));
        return (
          <circle
            key={s.id}
            cx={px}
            cy={s.offsetY * (0.3 + s.posRatio * 0.7)}
            r={s.r}
            fill="#FEF08A"
            opacity={pulse * 0.75}
          />
        );
      })}

      {/* Leading Photon Burst */}
      <circle cx={beamLen} cy={0} r={thickness * 3.6} fill={`url(#photon-head-${uid})`} />
      <circle cx={beamLen} cy={0} r={thickness * 0.85} fill="#FFFFFF" />
    </g>
  );
};
