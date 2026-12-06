import React, { useMemo } from "react";
import {
  geoEqualEarth,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import countriesAtlas from "world-atlas/countries-110m.json";

export type MapProjectionType = "naturalEarth" | "equalEarth" | "mercator";

export interface WorldMapProps {
  width?: number;
  height?: number;
  projectionType?: MapProjectionType;
  oceanColor?: string;
  landColor?: string;
  borderColor?: string;
  highlightedCountryIds?: string[];
  highlightColor?: string;
  children?: (projection: GeoProjection) => React.ReactNode;
}

export function createMapProjection(
  projectionType: MapProjectionType,
  width: number,
  height: number
): GeoProjection {
  const base =
    projectionType === "equalEarth"
      ? geoEqualEarth()
      : projectionType === "mercator"
        ? geoMercator()
        : geoNaturalEarth1();

  return base.fitSize([width, height], { type: "Sphere" });
}

export const WorldMap: React.FC<WorldMapProps> = ({
  width = 1600,
  height = 820,
  projectionType = "naturalEarth",
  oceanColor = "#0B1D2A",
  landColor = "#1F3B4D",
  borderColor = "#385B73",
  highlightedCountryIds = [],
  highlightColor = "#34D399",
  children,
}) => {
  const { projection, pathGenerator, countries } = useMemo(() => {
    const proj = createMapProjection(projectionType, width, height);
    const pathGen = geoPath(proj);
    const topology = countriesAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topology, topology.objects.countries);
    return {
      projection: proj,
      pathGenerator: pathGen,
      countries: fc.features,
    };
  }, [projectionType, width, height]);

  const highlightSet = useMemo(
    () => new Set(highlightedCountryIds.map(String)),
    [highlightedCountryIds]
  );

  const spherePath = pathGenerator({ type: "Sphere" }) ?? "";

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={spherePath} fill={oceanColor} stroke={borderColor} strokeWidth={1.5} />
      <g>
        {countries.map((country, idx) => {
          const id = String(country.id ?? idx);
          const isHighlighted = highlightSet.has(id);
          const d = pathGenerator(country) ?? "";
          return (
            <path
              key={id}
              d={d}
              fill={isHighlighted ? highlightColor : landColor}
              stroke={borderColor}
              strokeWidth={isHighlighted ? 1.4 : 0.7}
            />
          );
        })}
      </g>
      {children ? children(projection) : null}
    </svg>
  );
};
