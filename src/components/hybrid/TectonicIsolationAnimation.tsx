import React, { useMemo } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection<{ name?: string }>;
  };
}

// Arabian Plate countries (Yemen 887, Oman 512, Saudi Arabia 682, UAE 784, Qatar 634, Kuwait 414)
const ARABIAN_PLATE_IDS = new Set(["887", "512", "682", "784", "634", "414", "400", "368"]);

/**
 * Deterministic Geological & Time-Based Animation:
 * Illustrates Miocene rifting of the Gulf of Aden (~20 million years ago -> Present),
 * separating the Arabian Plate from Africa and isolating the Socotra continental fragment in the Indian Ocean.
 */
export const TectonicIsolationAnimation: React.FC<{ durationInFrames?: number }> = ({
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as WorldAtlasTopology;
    return feature(topo, topo.objects.countries).features;
  }, []);

  // Main tectonic rifting progress: 0 = 20 Ma (closed Gulf of Aden), 1 = Present (open Gulf of Aden)
  const riftT = interpolate(frame, [18, Math.round(durationInFrames * 0.78)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const millionYearsAgo = Math.round(interpolate(riftT, [0, 1], [20, 0]));

  const isPortrait = height > width;
  const projection = geoMercator()
    .center(isPortrait ? [50.2, 13.5] : [49.5, 13.8])
    .scale(isPortrait ? 1820 : 2250)
    .translate([isPortrait ? width * 0.48 : width / 2, isPortrait ? height * 0.47 : height / 2 + 20]);

  const pathGen = geoPath(projection);

  // Arabian plate starts closer to Horn of Africa and rifts NE to present position (0, 0)
  const arabiaTx = interpolate(riftT, [0, 1], [isPortrait ? -68 : -86, 0]);
  const arabiaTy = interpolate(riftT, [0, 1], [isPortrait ? 88 : 108, 0]);

  // Socotra continental fragment separates off southern Arabia/Somalia and settles at [53.9, 12.5]
  const socotraPresent = projection([53.9, 12.5]) ?? [width * 0.62, height * 0.56];
  const socotraX = socotraPresent[0] + interpolate(riftT, [0, 1], [isPortrait ? -56 : -72, 0]);
  const socotraY = socotraPresent[1] + interpolate(riftT, [0, 1], [isPortrait ? 34 : 44, 0]);

  // Gulf of Aden spreading ridge points
  const ridgeStart = projection([43.5, 12.0]) ?? [width * 0.3, height * 0.58];
  const ridgeMid = projection([49.0, 13.2]) ?? [width * 0.5, height * 0.52];
  const ridgeEnd = projection([56.5, 14.5]) ?? [width * 0.72, height * 0.45];

  const riftGlowOpacity = interpolate(riftT, [0.05, 0.35, 0.85, 1], [0, 0.9, 0.75, 0.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#04111F", overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="bathymetryOcean" cx="55%" cy="55%" r="65%">
            <stop offset="0%" stopColor="#0E3456" />
            <stop offset="55%" stopColor="#072038" />
            <stop offset="100%" stopColor="#030E1A" />
          </radialGradient>
          <linearGradient id="riftMagma" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F97316" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#FB923C" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FDE047" stopOpacity="0.3" />
          </linearGradient>
          <filter id="riftBlur">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        <rect width={width} height={height} fill="url(#bathymetryOcean)" />

        {/* Subtle bathymetry contour rings around Indian Ocean */}
        {[240, 380, 540, 720].map((r) => (
          <ellipse
            key={r}
            cx={socotraX}
            cy={socotraY}
            rx={r * 1.45}
            ry={r * 0.75}
            fill="none"
            stroke="rgba(125, 211, 252, 0.08)"
            strokeWidth={1.5}
          />
        ))}

        {/* Glowing Gulf of Aden Tectonic Spreading Ridge */}
        <g opacity={riftGlowOpacity}>
          <path
            d={`M ${ridgeStart[0]} ${ridgeStart[1]} Q ${ridgeMid[0]} ${ridgeMid[1]} ${ridgeEnd[0]} ${ridgeEnd[1]}`}
            fill="none"
            stroke="url(#riftMagma)"
            strokeWidth={22}
            filter="url(#riftBlur)"
          />
          <path
            d={`M ${ridgeStart[0]} ${ridgeStart[1]} Q ${ridgeMid[0]} ${ridgeMid[1]} ${ridgeEnd[0]} ${ridgeEnd[1]}`}
            fill="none"
            stroke="#FDBA74"
            strokeWidth={3}
            strokeDasharray="10 8"
          />
        </g>

        {/* African / Somali Plate (stationary reference) */}
        <g>
          {countries
            .filter((c) => !ARABIAN_PLATE_IDS.has(String(c.id)))
            .map((c, idx) => {
              const d = pathGen(c) ?? "";
              if (!d) return null;
              return <path key={`af-${c.id ?? idx}`} d={d} fill="#253E52" stroke="#476A85" strokeWidth={1.2} />;
            })}
        </g>

        {/* Arabian Plate drifting northeast */}
        <g transform={`translate(${arabiaTx.toFixed(1)}, ${arabiaTy.toFixed(1)})`}>
          {countries
            .filter((c) => ARABIAN_PLATE_IDS.has(String(c.id)))
            .map((c, idx) => {
              const d = pathGen(c) ?? "";
              if (!d) return null;
              return <path key={`ar-${c.id ?? idx}`} d={d} fill="#3A505F" stroke="#7AA2BC" strokeWidth={1.4} />;
            })}
        </g>

        {/* Socotra Continental Fragment isolating into the ocean */}
        <g transform={`translate(${socotraX.toFixed(1)}, ${socotraY.toFixed(1)})`}>
          <circle r={42 * (0.6 + 0.4 * riftT)} fill="rgba(253, 224, 71, 0.14)" stroke="rgba(253, 224, 71, 0.65)" strokeWidth={1.8} />
          <path
            d="M -28,2 C -18,-10 10,-12 28,-2 C 20,9 -8,12 -28,2 Z"
            fill="#EAB308"
            stroke="#FEF9C3"
            strokeWidth={2}
          />
          <text
            x={38}
            y={8}
            fill="#FEF08A"
            fontSize={26}
            fontWeight={800}
            fontFamily={TYPOGRAPHY.fontFamily.heading}
            style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}
          >
            Socotra
          </text>
        </g>

        {/* Clean Scientific Plate Labels */}
        <text
          x={width * 0.46 + arabiaTx * 0.6}
          y={height * 0.23 + arabiaTy * 0.6}
          fill="#E2E8F0"
          fontSize={22}
          fontWeight={700}
          letterSpacing="0.12em"
          fontFamily={TYPOGRAPHY.fontFamily.body}
          opacity={0.85}
        >
          MẢNG Ả RẬP
        </text>
        <text
          x={width * 0.16}
          y={height * 0.72}
          fill="#CBD5E1"
          fontSize={22}
          fontWeight={700}
          letterSpacing="0.12em"
          fontFamily={TYPOGRAPHY.fontFamily.body}
          opacity={0.85}
        >
          MẢNG CHÂU PHI
        </text>

        {/* Geological Simulation Timeline Bar (positioned inside portrait safe area when 9:16) */}
        <g transform={isPortrait ? "translate(76, 206)" : "translate(84, 70)"}>
          <text fill="#94A3B8" fontSize={isPortrait ? 18 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body}>
            MÔ PHỎNG KIẾN TẠO KỶ MIOCENE
          </text>
          <text y={isPortrait ? 52 : 44} fill="#FEF08A" fontSize={isPortrait ? 44 : 36} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.mono}>
            {millionYearsAgo > 0 ? `${millionYearsAgo} triệu năm trước` : "Hiện tại"}
          </text>
          <rect y={isPortrait ? 72 : 62} width={380} height={6} rx={3} fill="rgba(148, 163, 184, 0.25)" />
          <rect y={isPortrait ? 72 : 62} width={380 * riftT} height={6} rx={3} fill="#F59E0B" />
        </g>
      </svg>

      {/* Bottom vignette for uninterrupted subtitles */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,9,18,0.12) 0%, rgba(4,9,18,0) 24%, rgba(4,9,18,0) 70%, rgba(4,9,18,0.58) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
