import React, { useId } from "react";
import { TYPOGRAPHY } from "../config/design-system";

export interface PlanetProps {
  cx: number;
  cy: number;
  radius: number;
  color: string;
  secondaryColor?: string;
  name?: string;
  hasRings?: boolean;
  ringColor?: string;
  showLabel?: boolean;
  labelOffsetY?: number;
  glow?: boolean;
}

export const Planet: React.FC<PlanetProps> = ({
  cx,
  cy,
  radius,
  color,
  secondaryColor,
  name,
  hasRings = false,
  ringColor = "#E2C799",
  showLabel = true,
  labelOffsetY = 20,
  glow = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `planet-grad-${uid}`;

  return (
    <g>
      <defs>
        <radialGradient id={gradId} cx="32%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="28%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={secondaryColor ?? "#090D16"} stopOpacity="1" />
        </radialGradient>
      </defs>

      {glow ? (
        <circle cx={cx} cy={cy} r={radius * 1.65} fill={color} opacity={0.18} />
      ) : null}

      {hasRings ? (
        <ellipse
          cx={cx}
          cy={cy}
          rx={radius * 2.15}
          ry={radius * 0.62}
          fill="none"
          stroke={ringColor}
          strokeWidth={Math.max(2, radius * 0.24)}
          opacity={0.78}
          transform={`rotate(-18 ${cx} ${cy})`}
        />
      ) : null}

      <circle cx={cx} cy={cy} r={radius} fill={`url(#${gradId})`} />

      {showLabel && name ? (
        <text
          x={cx}
          y={cy + radius + labelOffsetY}
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize={16}
          fontWeight={600}
          fontFamily={TYPOGRAPHY.fontFamily.body}
        >
          {name}
        </text>
      ) : null}
    </g>
  );
};
