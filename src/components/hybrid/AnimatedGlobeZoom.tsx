import React, { useMemo } from "react";
import { geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface DistanceArcConfig {
  from: [number, number];
  label: string;
}

export interface AnimatedGlobeZoomProps {
  /** Target [lon, lat] */
  targetCoords: [number, number];
  /** Target display label */
  targetLabel: string;
  /** Optional ISO numeric country ID to highlight (e.g. "887" for Yemen) */
  highlightCountryId?: string;
  /** Optional distance arcs drawn once zoomed in */
  distanceArcs?: DistanceArcConfig[];
  /** Optional real satellite image to seamlessly dissolve into during final phase */
  satelliteImageSrc?: string;
  /** Explicit scene duration in frames (required inside TransitionSeries/Sequence) */
  durationInFrames?: number;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection<{ name?: string }>;
  };
}

/**
 * Deterministic 3D Orthographic Earth Globe zoom animation built with d3-geo + Natural Earth TopoJSON.
 * Continuously rotates & zooms from full globe -> regional sea -> target island -> real satellite image.
 */
export const AnimatedGlobeZoom: React.FC<AnimatedGlobeZoomProps> = ({
  targetCoords,
  targetLabel,
  highlightCountryId = "887",
  distanceArcs = [],
  satelliteImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height, fps } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as WorldAtlasTopology;
    return feature(topo, topo.objects.countries).features;
  }, []);

  const graticule = useMemo(() => geoGraticule10(), []);

  // Phase 1 (0% -> 62%): Smooth continuous 3D globe rotation & zoom from full Earth to target
  const zoomEndFrame = Math.round(durationInFrames * 0.62);
  const zoomT = interpolate(frame, [0, zoomEndFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const isPortrait = height > width;
  // Rotate from [-12, -16] (Atlantic/Africa overview) -> [-targetLon, -targetLat]
  const rotLon = interpolate(zoomT, [0, 1], [-14, -targetCoords[0]]);
  const rotLat = interpolate(zoomT, [0, 1], [-18, -targetCoords[1]]);
  // Responsive scale curve: Portrait 1080x1920 frames full globe cleanly inside 1080px width and zooms smoothly to regional view
  const startScale = isPortrait ? 390 : 420;
  const endScale = isPortrait ? 2100 : 2550;
  const scale = startScale * Math.pow(endScale / startScale, zoomT);

  const centerY = isPortrait ? height * 0.44 : height / 2;
  const centerX = isPortrait ? width * 0.46 : width / 2;

  const projection = geoOrthographic()
    .scale(scale)
    .translate([centerX, centerY])
    .rotate([rotLon, rotLat, 0])
    .clipAngle(90);

  const pathGen = geoPath(projection);
  const targetPt = projection(targetCoords);

  // Phase 2 (42% -> 76%): Geodesic distance arcs draw & labels appear
  const arcStart = Math.round(durationInFrames * 0.42);
  const arcEnd = Math.round(durationInFrames * 0.66);
  const arcProgress = interpolate(frame, [arcStart, arcEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Phase 3 (72% -> 92%): Seamless dissolve into real NASA satellite imagery
  const satStart = Math.round(durationInFrames * 0.72);
  const satEnd = Math.round(durationInFrames * 0.88);
  const satOpacity = satelliteImageSrc
    ? interpolate(frame, [satStart, satEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.sin),
      })
    : 0;
  const satScale = interpolate(frame, [satStart, durationInFrames], [1.08, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.sin),
  });

  const pulse = 1 + 0.3 * Math.sin((frame / fps) * Math.PI * 2.0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#040A14", overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <radialGradient id="oceanSphereGrad" cx="44%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#12385F" />
            <stop offset="55%" stopColor="#08203B" />
            <stop offset="100%" stopColor="#030D1B" />
          </radialGradient>
          <radialGradient id="atmoRim" cx="50%" cy="50%" r="50%">
            <stop offset="86%" stopColor="rgba(56, 189, 248, 0)" />
            <stop offset="97%" stopColor="rgba(56, 189, 248, 0.28)" />
            <stop offset="100%" stopColor="rgba(125, 211, 252, 0.55)" />
          </radialGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Deep space backdrop radial */}
        <rect width={width} height={height} fill="#030812" />

        {/* Ocean sphere */}
        <path d={pathGen({ type: "Sphere" }) ?? ""} fill="url(#oceanSphereGrad)" stroke="rgba(125,211,252,0.35)" strokeWidth={2} />

        {/* Subtle graticule lines */}
        <path d={pathGen(graticule) ?? ""} fill="none" stroke="rgba(148, 163, 184, 0.14)" strokeWidth={1} />

        {/* Continents & Countries */}
        {countries.map((c, idx) => {
          const isHighlight = String(c.id) === String(highlightCountryId);
          const d = pathGen(c) ?? "";
          if (!d) return null;
          return (
            <path
              key={`${c.id ?? idx}`}
              d={d}
              fill={isHighlight ? "#B47A2A" : "#1D3549"}
              stroke={isHighlight ? "#FDE047" : "#335470"}
              strokeWidth={isHighlight ? 1.8 : 0.8}
            />
          );
        })}

        {/* Atmospheric rim glow */}
        <circle cx={centerX} cy={centerY} r={scale} fill="url(#atmoRim)" pointerEvents="none" />

        {/* Animated Geodesic Distance Arcs */}
        {arcProgress > 0.01 &&
          distanceArcs.map((arc) => {
            const interp = geoInterpolate(arc.from, targetCoords);
            const steps = 28;
            const pts: Array<[number, number]> = [];
            for (let s = 0; s <= steps; s++) {
              const frac = (s / steps) * arcProgress;
              const p = projection(interp(frac));
              if (p) pts.push(p);
            }
            if (pts.length < 2) return null;
            const dStr = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
            const midPt = pts[Math.floor(pts.length * 0.5)];
            const fromPt = projection(arc.from);
            return (
              <g key={arc.label}>
                <path d={dStr} fill="none" stroke="#FDE047" strokeWidth={3} strokeDasharray="8 6" opacity={0.9} filter="url(#softGlow)" />
                {fromPt && <circle cx={fromPt[0]} cy={fromPt[1]} r={5} fill="#7DD3FC" />}
                {arcProgress > 0.65 && midPt && (
                  <g opacity={interpolate(arcProgress, [0.65, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
                    <rect x={midPt[0] - 88} y={midPt[1] - 32} width={176} height={30} rx={8} fill="rgba(4, 12, 24, 0.82)" stroke="rgba(253, 224, 71, 0.55)" strokeWidth={1} />
                    <text
                      x={midPt[0]}
                      y={midPt[1] - 12}
                      textAnchor="middle"
                      fill="#FEF08A"
                      fontSize={16}
                      fontWeight={700}
                      fontFamily={TYPOGRAPHY.fontFamily.mono}
                    >
                      {arc.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

        {/* Target Island Beacon */}
        {targetPt && (
          <g>
            <circle cx={targetPt[0]} cy={targetPt[1]} r={16 * pulse} fill="none" stroke="#FDE047" strokeWidth={2.4} opacity={0.75} />
            <circle cx={targetPt[0]} cy={targetPt[1]} r={6} fill="#FDE047" filter="url(#softGlow)" />
            <text
              x={targetPt[0] + 22}
              y={targetPt[1] + 7}
              fill="#FFFFFF"
              fontSize={28}
              fontWeight={800}
              fontFamily={TYPOGRAPHY.fontFamily.heading}
              style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}
            >
              {targetLabel}
            </text>
          </g>
        )}
      </svg>

      {/* Seamless dissolve into Real NASA Satellite Imagery */}
      {satelliteImageSrc && satOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            opacity: satOpacity,
            transform: `scale(${satScale})`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={staticFile(satelliteImageSrc)}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.95) contrast(1.04)" }}
          />
        </AbsoluteFill>
      )}

      {/* Subtle bottom vignette for uninterrupted subtitles */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,9,18,0.12) 0%, rgba(4,9,18,0) 24%, rgba(4,9,18,0) 70%, rgba(4,9,18,0.55) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
