import React, { useMemo } from "react";
import { geoPath, type GeoProjection } from "d3-geo";
import { interpolate, useCurrentFrame } from "remotion";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import countriesAtlas from "world-atlas/countries-110m.json";
import { MOTION_EASINGS } from "../animations/presets";

export interface CountryHighlightProps {
  /** ISO 3166-1 numeric code (e.g. "704" for Vietnam, "392" for Japan). */
  countryId: string;
  projection: GeoProjection;
  color?: string;
  strokeColor?: string;
  label?: string;
  delayFrames?: number;
  durationInFrames?: number;
}

export const CountryHighlight: React.FC<CountryHighlightProps> = ({
  countryId,
  projection,
  color = "#F59E0B",
  strokeColor = "#FEF3C7",
  label,
  delayFrames = 0,
  durationInFrames = 20,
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
      easing: MOTION_EASINGS.decelerate,
    }
  );

  const { pathD, centroid } = useMemo(() => {
    const topology = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topology, topology.objects.countries);
    const match = fc.features.find((f) => String(f.id) === String(countryId));
    if (!match) {
      return { pathD: "", centroid: null as [number, number] | null };
    }
    const pathGen = geoPath(projection);
    return {
      pathD: pathGen(match) ?? "",
      centroid: pathGen.centroid(match) as [number, number],
    };
  }, [countryId, projection]);

  if (!pathD) {
    return null;
  }

  return (
    <g opacity={progress}>
      <path
        d={pathD}
        fill={color}
        fillOpacity={0.85}
        stroke={strokeColor}
        strokeWidth={2}
      />
      {label && centroid && !Number.isNaN(centroid[0]) ? (
        <g transform={`translate(${centroid[0]}, ${centroid[1] - 14})`}>
          <rect
            x={-label.length * 4.8 - 10}
            y={-18}
            width={label.length * 9.6 + 20}
            height={26}
            rx={6}
            fill="rgba(6, 9, 24, 0.85)"
            stroke={color}
            strokeWidth={1.2}
          />
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={14}
            fontWeight={600}
            fontFamily='"Be Vietnam Pro", "Inter", sans-serif'
          >
            {label}
          </text>
        </g>
      ) : null}
    </g>
  );
};
