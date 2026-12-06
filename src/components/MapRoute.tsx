import React, { useMemo } from "react";
import { geoInterpolate, type GeoProjection } from "d3-geo";
import { interpolate, useCurrentFrame } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface MapRouteProps {
  /** Coordinates in [longitude, latitude] */
  from: [number, number];
  /** Coordinates in [longitude, latitude] */
  to: [number, number];
  projection: GeoProjection;
  delayFrames?: number;
  durationInFrames?: number;
  color?: string;
  strokeWidth?: number;
  steps?: number;
  showMarkers?: boolean;
}

export const MapRoute: React.FC<MapRouteProps> = ({
  from,
  to,
  projection,
  delayFrames = 0,
  durationInFrames = 45,
  color = "#F97316",
  strokeWidth = 3.5,
  steps = 48,
  showMarkers = true,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - delayFrames);

  const progress = interpolate(
    localFrame,
    [0, Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.dramatic,
    }
  );

  const points = useMemo(() => {
    const interp = geoInterpolate(from, to);
    const projected: Array<[number, number]> = [];
    for (let i = 0; i <= steps; i++) {
      const coord = interp(i / steps);
      const pt = projection(coord);
      if (pt) {
        projected.push(pt);
      }
    }
    return projected;
  }, [from, to, projection, steps]);

  if (points.length < 2) {
    return null;
  }

  const visibleCount = Math.max(2, Math.round(points.length * progress));
  const activePoints = points.slice(0, visibleCount);
  const pathD = activePoints
    .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");

  const startPt = points[0];
  const headPt = activePoints[activePoints.length - 1];

  return (
    <g>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {showMarkers ? (
        <>
          <circle cx={startPt[0]} cy={startPt[1]} r={5} fill="#F8FAFC" stroke={color} strokeWidth={2.5} />
          <circle cx={headPt[0]} cy={headPt[1]} r={6} fill={color} stroke="#FFFFFF" strokeWidth={2} />
        </>
      ) : null}
    </g>
  );
};
