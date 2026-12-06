import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { organicPulse } from "../animations/advanced";
import { createSeededRandom } from "../animations/presets";

export interface DetailedSunProps {
  cx: number;
  cy: number;
  radius: number;
  /** Intensity of solar flares & volumetric rays (0..1.5). */
  flareIntensity?: number;
  showRays?: boolean;
  seed?: number;
}

/**
 * Multi-layer animated 2D documentary Sun with volumetric corona,
 * chromosphere rim, boiling photosphere granulation cells, and dynamic
 * plasma prominence arcs.
 */
export const DetailedSun: React.FC<DetailedSunProps> = ({
  cx,
  cy,
  radius,
  flareIntensity = 1,
  showRays = true,
  seed = 2026,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const elapsedSec = frame / fps;

  const { cells, prominences, sparks } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const granulation = Array.from({ length: 26 }, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.78;
      return {
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        rRatio: 0.08 + rand() * 0.16,
        warm: rand() > 0.45,
        phase: rand() * Math.PI * 2,
      };
    });

    const loops = Array.from({ length: 7 }, (_, i) => ({
      id: i,
      angleDeg: i * 51 + (rand() - 0.5) * 18,
      spanDeg: 18 + rand() * 14,
      heightRatio: 0.18 + rand() * 0.18,
      phase: rand() * Math.PI * 2,
    }));

    const dust = Array.from({ length: 28 }, (_, i) => ({
      id: i,
      angle: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.55,
      r: 1.5 + rand() * 3.2,
      phase: rand(),
    }));

    return { cells: granulation, prominences: loops, sparks: dust };
  }, [seed]);

  const coronaScale = organicPulse(frame, fps, 1, 0.04, 0.35, 0);
  const rayRotation = elapsedSec * 4.5;

  return (
    <g>
      <defs>
        <radialGradient id={`sun-outer-corona-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
          <stop offset="35%" stopColor="#F59E0B" stopOpacity="0.34" />
          <stop offset="68%" stopColor="#EA580C" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#7C2D12" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`sun-photosphere-${uid}`} cx="38%" cy="36%" r="68%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="28%" stopColor="#FEF08A" />
          <stop offset="62%" stopColor="#F59E0B" />
          <stop offset="88%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>

        <clipPath id={`sun-clip-${uid}`}>
          <circle cx={cx} cy={cy} r={radius} />
        </clipPath>

        <filter id={`sun-glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={Math.max(4, radius * 0.08)} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Layer 1: Wide volumetric corona */}
      <circle
        cx={cx}
        cy={cy}
        r={radius * 2.55 * coronaScale}
        fill={`url(#sun-outer-corona-${uid})`}
      />

      {/* Layer 2: Rotating volumetric solar rays */}
      {showRays ? (
        <g transform={`rotate(${rayRotation} ${cx} ${cy})`} opacity={0.28 * flareIntensity}>
          {Array.from({ length: 16 }, (_, idx) => {
            const angle = (idx * 22.5 * Math.PI) / 180;
            const len = radius * (idx % 2 === 0 ? 2.15 : 1.72);
            const spread = 0.055;
            const x1 = cx + Math.cos(angle - spread) * radius * 0.9;
            const y1 = cy + Math.sin(angle - spread) * radius * 0.9;
            const x2 = cx + Math.cos(angle) * len;
            const y2 = cy + Math.sin(angle) * len;
            const x3 = cx + Math.cos(angle + spread) * radius * 0.9;
            const y3 = cy + Math.sin(angle + spread) * radius * 0.9;
            return (
              <polygon
                key={idx}
                points={`${x1},${y1} ${x2},${y2} ${x3},${y3}`}
                fill="#FDE047"
              />
            );
          })}
        </g>
      ) : null}

      {/* Layer 3: Animated Plasma Prominence Loops */}
      <g filter={`url(#sun-glow-${uid})`} opacity={0.85 * flareIntensity}>
        {prominences.map((loop) => {
          const pulse =
            1 + 0.14 * Math.sin(elapsedSec * 1.8 + loop.phase);
          const a1 = ((loop.angleDeg - loop.spanDeg / 2) * Math.PI) / 180;
          const a2 = ((loop.angleDeg + loop.spanDeg / 2) * Math.PI) / 180;
          const midA = (loop.angleDeg * Math.PI) / 180;
          const sx = cx + Math.cos(a1) * radius * 0.97;
          const sy = cy + Math.sin(a1) * radius * 0.97;
          const ex = cx + Math.cos(a2) * radius * 0.97;
          const ey = cy + Math.sin(a2) * radius * 0.97;
          const peakR = radius * (1 + loop.heightRatio * pulse);
          const ctrlX = cx + Math.cos(midA) * peakR;
          const ctrlY = cy + Math.sin(midA) * peakR;
          return (
            <path
              key={loop.id}
              d={`M ${sx} ${sy} Q ${ctrlX} ${ctrlY} ${ex} ${ey}`}
              fill="none"
              stroke="#FB923C"
              strokeWidth={Math.max(2.5, radius * 0.032)}
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* Layer 4: Photosphere Base + Boiling Plasma Cells (clipped) */}
      <circle cx={cx} cy={cy} r={radius} fill={`url(#sun-photosphere-${uid})`} />

      <g clipPath={`url(#sun-clip-${uid})`}>
        {cells.map((cell) => {
          const drift = Math.sin(elapsedSec * 0.9 + cell.phase) * radius * 0.025;
          const cellR =
            radius * cell.rRatio * (0.92 + 0.08 * Math.cos(elapsedSec * 1.3 + cell.phase));
          return (
            <circle
              key={cell.id}
              cx={cx + cell.dx * radius + drift}
              cy={cy + cell.dy * radius - drift * 0.6}
              r={cellR}
              fill={cell.warm ? "#FEF9C3" : "#DC2626"}
              opacity={cell.warm ? 0.24 : 0.16}
            />
          );
        })}
        {/* Subtle chromosphere limb ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius * 0.985}
          fill="none"
          stroke="#FEF08A"
          strokeWidth={Math.max(2, radius * 0.024)}
          opacity={0.65}
        />
      </g>

      {/* Layer 5: Drifting outward plasma embers */}
      {sparks.map((s) => {
        const life = (s.phase + elapsedSec * s.speed * 0.35) % 1;
        const dist = radius * (1.04 + life * 0.85);
        const sx = cx + Math.cos(s.angle + elapsedSec * 0.08) * dist;
        const sy = cy + Math.sin(s.angle + elapsedSec * 0.08) * dist;
        const op = Math.sin(life * Math.PI) * 0.75 * flareIntensity;
        return (
          <circle
            key={s.id}
            cx={sx}
            cy={sy}
            r={s.r * (1 - life * 0.5)}
            fill="#FEF08A"
            opacity={op}
          />
        );
      })}
    </g>
  );
};
