import React, { useId } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export interface DetailedEarthProps {
  cx: number;
  cy: number;
  radius: number;
  /**
   * 0 = Earth mostly in deep cosmic shadow, 1 = sunlit day-side fully illuminated
   * from the left while the night-side remains in shadow.
   */
  sunlightIntensity?: number;
  showMoon?: boolean;
  cloudDriftSpeed?: number;
}

/**
 * Multi-layer documentary 2D vector Earth featuring deep oceans, stylized
 * continents, animated cloud bands, glowing Rayleigh atmosphere limb,
 * dynamic day/night terminator shadow, and orbiting cratered Moon.
 */
export const DetailedEarth: React.FC<DetailedEarthProps> = ({
  cx,
  cy,
  radius,
  sunlightIntensity = 1,
  showMoon = true,
  cloudDriftSpeed = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const elapsedSec = frame / fps;

  const cloudOffset = ((elapsedSec * cloudDriftSpeed) % (radius * 2.4)) - radius * 1.2;
  const continentOffset = ((elapsedSec * cloudDriftSpeed * 0.25) % (radius * 0.6)) - radius * 0.3;
  const clampedSun = Math.max(0, Math.min(1, sunlightIntensity));

  const moonAngle = elapsedSec * 0.42 - 0.55;
  const moonX = cx + Math.cos(moonAngle) * radius * 1.85;
  const moonY = cy + Math.sin(moonAngle) * radius * 0.68;

  return (
    <g>
      <defs>
        <radialGradient id={`earth-ocean-${uid}`} cx="28%" cy="38%" r="76%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="42%" stopColor="#0284C7" />
          <stop offset="80%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0B132B" />
        </radialGradient>

        <radialGradient id={`earth-atmo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="#38BDF8" stopOpacity="0" />
          <stop offset="88%" stopColor="#38BDF8" stopOpacity={0.28 + clampedSun * 0.34} />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
        </radialGradient>

        <linearGradient
          id={`earth-night-${uid}`}
          gradientUnits="userSpaceOnUse"
          x1={cx - radius}
          y1={cy}
          x2={cx + radius}
          y2={cy}
        >
          <stop offset="0%" stopColor="#020617" stopOpacity={0.78 - clampedSun * 0.78} />
          <stop offset="46%" stopColor="#020617" stopOpacity={0.82 - clampedSun * 0.74} />
          <stop offset="68%" stopColor="#020617" stopOpacity={0.88 - clampedSun * 0.22} />
          <stop offset="100%" stopColor="#020617" stopOpacity={0.94} />
        </linearGradient>

        <clipPath id={`earth-clip-${uid}`}>
          <circle cx={cx} cy={cy} r={radius} />
        </clipPath>
      </defs>

      {/* Moon orbit guide (subtle) */}
      {showMoon ? (
        <ellipse
          cx={cx}
          cy={cy}
          rx={radius * 1.85}
          ry={radius * 0.68}
          fill="none"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth={1.2}
          strokeDasharray="5 7"
        />
      ) : null}

      {/* Outer atmospheric scattering halo */}
      <circle cx={cx} cy={cy} r={radius * 1.24} fill={`url(#earth-atmo-${uid})`} />

      {/* Earth Sphere */}
      <circle cx={cx} cy={cy} r={radius} fill={`url(#earth-ocean-${uid})`} />

      {/* Clipped Continents, Clouds, Terminator Shadow & Rim Light */}
      <g clipPath={`url(#earth-clip-${uid})`}>
        {/* Stylized Continents */}
        <g transform={`translate(${continentOffset}, 0)`}>
          {/* Americas / Western Landmass */}
          <path
            d={`M ${cx - radius * 0.66} ${cy - radius * 0.56}
                C ${cx - radius * 0.36} ${cy - radius * 0.68}, ${cx - radius * 0.18} ${cy - radius * 0.32}, ${cx - radius * 0.34} ${cy - radius * 0.08}
                C ${cx - radius * 0.44} ${cy + radius * 0.08}, ${cx - radius * 0.22} ${cy + radius * 0.24}, ${cx - radius * 0.32} ${cy + radius * 0.58}
                C ${cx - radius * 0.48} ${cy + radius * 0.62}, ${cx - radius * 0.64} ${cy + radius * 0.28}, ${cx - radius * 0.72} ${cy - radius * 0.06}
                Z`}
            fill="#10B981"
            opacity={0.92}
          />
          {/* Eurasia / Africa Landmass */}
          <path
            d={`M ${cx + radius * 0.05} ${cy - radius * 0.62}
                C ${cx + radius * 0.48} ${cy - radius * 0.66}, ${cx + radius * 0.82} ${cy - radius * 0.28}, ${cx + radius * 0.66} ${cy + radius * 0.06}
                C ${cx + radius * 0.48} ${cy + radius * 0.14}, ${cx + radius * 0.56} ${cy + radius * 0.48}, ${cx + radius * 0.28} ${cy + radius * 0.64}
                C ${cx + radius * 0.08} ${cy + radius * 0.52}, ${cx + radius * 0.02} ${cy + radius * 0.18}, ${cx - radius * 0.06} ${cy - radius * 0.12}
                Z`}
            fill="#22C55E"
            opacity={0.86}
          />
          {/* Subtle arid desert warm accents */}
          <ellipse
            cx={cx + radius * 0.24}
            cy={cy - radius * 0.04}
            rx={radius * 0.18}
            ry={radius * 0.09}
            fill="#D97706"
            opacity={0.38}
          />
          {/* Polar Ice Caps */}
          <ellipse cx={cx} cy={cy - radius * 0.94} rx={radius * 0.52} ry={radius * 0.16} fill="#F1F5F9" opacity={0.88} />
          <ellipse cx={cx} cy={cy + radius * 0.96} rx={radius * 0.46} ry={radius * 0.14} fill="#E2E8F0" opacity={0.82} />
        </g>

        {/* Animated Drifting Cloud Bands */}
        <g transform={`translate(${cloudOffset * 0.45}, 0)`} opacity={0.62}>
          <rect
            x={cx - radius * 0.9}
            y={cy - radius * 0.48}
            width={radius * 0.72}
            height={radius * 0.11}
            rx={radius * 0.06}
            fill="#FFFFFF"
          />
          <rect
            x={cx - radius * 0.1}
            y={cy - radius * 0.14}
            width={radius * 0.85}
            height={radius * 0.12}
            rx={radius * 0.06}
            fill="#FFFFFF"
          />
          <rect
            x={cx - radius * 0.65}
            y={cy + radius * 0.26}
            width={radius * 0.92}
            height={radius * 0.11}
            rx={radius * 0.06}
            fill="#FFFFFF"
          />
        </g>

        {/* Dynamic Day / Night Terminator Shadow */}
        <rect
          x={cx - radius}
          y={cy - radius}
          width={radius * 2}
          height={radius * 2}
          fill={`url(#earth-night-${uid})`}
        />

        {/* Subtle warm city-lights on night side */}
        <g opacity={0.68}>
          <circle cx={cx + radius * 0.56} cy={cy - radius * 0.18} r={2.2} fill="#FDE047" />
          <circle cx={cx + radius * 0.64} cy={cy - radius * 0.11} r={1.8} fill="#FBBF24" />
          <circle cx={cx + radius * 0.48} cy={cy + radius * 0.22} r={2} fill="#FDE047" />
          <circle cx={cx + radius * 0.62} cy={cy + radius * 0.16} r={1.6} fill="#FBBF24" />
        </g>

        {/* Sunlit Golden-Blue Atmosphere Rim on Left Limb */}
        <path
          d={`M ${cx} ${cy - radius} A ${radius} ${radius} 0 0 0 ${cx} ${cy + radius}`}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={Math.max(3, radius * 0.045)}
          opacity={0.35 + clampedSun * 0.65}
        />
      </g>

      {/* Orbiting Cratered Moon */}
      {showMoon ? (
        <g>
          <circle cx={moonX} cy={moonY} r={Math.max(9, radius * 0.17)} fill="#CBD5E1" />
          <circle
            cx={moonX - radius * 0.04}
            cy={moonY - radius * 0.03}
            r={Math.max(2.5, radius * 0.045)}
            fill="#94A3B8"
          />
          <circle
            cx={moonX + radius * 0.05}
            cy={moonY + radius * 0.04}
            r={Math.max(2, radius * 0.035)}
            fill="#94A3B8"
          />
        </g>
      ) : null}
    </g>
  );
};
