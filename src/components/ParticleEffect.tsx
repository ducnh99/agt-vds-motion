import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../animations/presets";

export interface ParticleEffectProps {
  count?: number;
  color?: string;
  seed?: number;
  speed?: number;
  minRadius?: number;
  maxRadius?: number;
  opacity?: number;
}

export const ParticleEffect: React.FC<ParticleEffectProps> = ({
  count = 40,
  color = "#93C5FD",
  seed = 108,
  speed = 0.6,
  minRadius = 1.5,
  maxRadius = 4.2,
  opacity = 0.45,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const particles = useMemo(() => {
    const rand = createSeededRandom(seed);
    return Array.from({ length: count }, (_, id) => ({
      id,
      x: rand() * width,
      y: rand() * height,
      r: minRadius + rand() * (maxRadius - minRadius),
      vx: (rand() - 0.5) * 1.4,
      vy: -(0.3 + rand() * 1.1),
      alpha: 0.35 + rand() * 0.65,
    }));
  }, [count, seed, width, height, minRadius, maxRadius]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {particles.map((p) => {
          const cx = ((p.x + p.vx * frame * speed) % width + width) % width;
          const cy = ((p.y + p.vy * frame * speed) % height + height) % height;
          return (
            <circle
              key={p.id}
              cx={cx}
              cy={cy}
              r={p.r}
              fill={color}
              opacity={p.alpha * opacity}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
