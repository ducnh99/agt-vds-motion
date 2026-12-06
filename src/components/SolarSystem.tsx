import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../config/design-system";
import { Orbit } from "./Orbit";
import { Planet } from "./Planet";

export interface PlanetOrbitSpec {
  id: string;
  name: string;
  orbitRadiusX: number;
  orbitRadiusY?: number;
  radius: number;
  color: string;
  secondaryColor?: string;
  /** Degrees per second (counter-clockwise). */
  angularSpeedDegPerSec: number;
  initialAngleDeg: number;
  hasRings?: boolean;
  ringColor?: string;
}

export const DEFAULT_SOLAR_PLANETS: PlanetOrbitSpec[] = [
  {
    id: "mercury",
    name: "Sao Thủy",
    orbitRadiusX: 112,
    radius: 7,
    color: "#A8A29E",
    secondaryColor: "#57534E",
    angularSpeedDegPerSec: 46,
    initialAngleDeg: 25,
  },
  {
    id: "venus",
    name: "Sao Kim",
    orbitRadiusX: 158,
    radius: 11,
    color: "#FBBF24",
    secondaryColor: "#B45309",
    angularSpeedDegPerSec: 32,
    initialAngleDeg: 140,
  },
  {
    id: "earth",
    name: "Trái Đất",
    orbitRadiusX: 212,
    radius: 13,
    color: "#38BDF8",
    secondaryColor: "#1D4ED8",
    angularSpeedDegPerSec: 24,
    initialAngleDeg: 250,
  },
  {
    id: "mars",
    name: "Sao Hỏa",
    orbitRadiusX: 266,
    radius: 10,
    color: "#F97316",
    secondaryColor: "#9A3412",
    angularSpeedDegPerSec: 18,
    initialAngleDeg: 35,
  },
  {
    id: "jupiter",
    name: "Sao Mộc",
    orbitRadiusX: 342,
    radius: 25,
    color: "#E7B98A",
    secondaryColor: "#92400E",
    angularSpeedDegPerSec: 11,
    initialAngleDeg: 195,
  },
  {
    id: "saturn",
    name: "Sao Thổ",
    orbitRadiusX: 432,
    radius: 21,
    color: "#FDE68A",
    secondaryColor: "#A16207",
    angularSpeedDegPerSec: 8,
    initialAngleDeg: 315,
    hasRings: true,
    ringColor: "#E2C799",
  },
  {
    id: "uranus",
    name: "Sao Thiên Vương",
    orbitRadiusX: 510,
    radius: 15,
    color: "#67E8F9",
    secondaryColor: "#0E7490",
    angularSpeedDegPerSec: 5.5,
    initialAngleDeg: 95,
  },
  {
    id: "neptune",
    name: "Sao Hải Vương",
    orbitRadiusX: 582,
    radius: 15,
    color: "#60A5FA",
    secondaryColor: "#1E3A8A",
    angularSpeedDegPerSec: 4,
    initialAngleDeg: 230,
  },
];

export interface SolarSystemProps {
  width?: number;
  height?: number;
  planets?: PlanetOrbitSpec[];
  sunRadius?: number;
  orbitTiltRatio?: number;
  speedMultiplier?: number;
  showLabels?: boolean;
  showScaleDisclaimer?: boolean;
  scaleDisclaimerText?: string;
}

export const SolarSystem: React.FC<SolarSystemProps> = ({
  width = 1600,
  height = 900,
  planets = DEFAULT_SOLAR_PLANETS,
  sunRadius = 46,
  orbitTiltRatio = 0.62,
  speedMultiplier = 1,
  showLabels = true,
  showScaleDisclaimer = true,
  scaleDisclaimerText = "* Minh họa quỹ đạo và kích thước không theo tỷ lệ thực tế",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsedSec = frame / fps;

  const cx = width / 2;
  const cy = height / 2;

  return (
    <div style={{ position: "relative", width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="vds-sun-core" cx="40%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </radialGradient>
          <radialGradient id="vds-sun-corona" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#F97316" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Orbits */}
        {planets.map((planet) => (
          <Orbit
            key={`orbit-${planet.id}`}
            cx={cx}
            cy={cy}
            rx={planet.orbitRadiusX}
            ry={planet.orbitRadiusY ?? planet.orbitRadiusX * orbitTiltRatio}
          />
        ))}

        {/* Sun */}
        <circle cx={cx} cy={cy} r={sunRadius * 2.5} fill="url(#vds-sun-corona)" />
        <circle cx={cx} cy={cy} r={sunRadius} fill="url(#vds-sun-core)" />

        {/* Planets orbiting counter-clockwise */}
        {planets.map((planet) => {
          const rx = planet.orbitRadiusX;
          const ry = planet.orbitRadiusY ?? rx * orbitTiltRatio;
          const angleDeg =
            planet.initialAngleDeg -
            elapsedSec * planet.angularSpeedDegPerSec * speedMultiplier;
          const rad = (angleDeg * Math.PI) / 180;
          const px = cx + rx * Math.cos(rad);
          const py = cy + ry * Math.sin(rad);

          return (
            <Planet
              key={planet.id}
              cx={px}
              cy={py}
              radius={planet.radius}
              color={planet.color}
              secondaryColor={planet.secondaryColor}
              name={planet.name}
              hasRings={planet.hasRings}
              ringColor={planet.ringColor}
              showLabel={showLabels}
              glow={planet.id === "earth"}
            />
          );
        })}
      </svg>

      {showScaleDisclaimer ? (
        <div
          style={{
            position: "absolute",
            right: 24,
            bottom: 12,
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 15,
            color: "#94A3B8",
            fontStyle: "italic",
          }}
        >
          {scaleDisclaimerText}
        </div>
      ) : null}
    </div>
  );
};
