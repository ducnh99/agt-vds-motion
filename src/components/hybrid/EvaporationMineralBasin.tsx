import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface EvaporationMineralBasinProps {
  volcanoImageSrc: string;
  lakeImageSrc: string;
  durationInFrames?: number;
}

/**
 * Reusable Geological & Environmental Explanatory Animation (Responsive 16:9 & 9:16):
 * Explains how volcanic mineral runoff (Ol Doinyo Lengai ash & hot springs) feeds a closed rift basin
 * where intense evaporation concentrates sodium carbonate salts and raises alkalinity (pH up to ~10.5).
 */
export const EvaporationMineralBasin: React.FC<EvaporationMineralBasinProps> = ({
  volcanoImageSrc,
  lakeImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  // Phase 1 (0 -> 38%): Real Ol Doinyo Lengai volcano & basin landscape
  // Phase 2 (32% -> 100%): Hybrid real lake + animated endorheic evaporation & mineral concentration cross-section
  const diagStart = Math.round(durationInFrames * 0.3);
  const diagFull = Math.round(durationInFrames * 0.46);
  const diagOp = interpolate(frame, [diagStart, diagFull], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const concT = interpolate(frame, [diagStart, Math.round(durationInFrames * 0.88)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const phVal = (7.4 + concT * 3.1).toFixed(1).replace(".", ",");
  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.055], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  // Responsive basin cross-section panel coordinates
  const boxX = isPortrait ? 64 : 110;
  const boxW = isPortrait ? width - 128 : width - 220;
  const boxY = isPortrait ? height * 0.42 : height * 0.42;
  const boxH = isPortrait ? height * 0.30 : height * 0.38;

  const waterSurfaceY = boxY + boxH * (0.42 + concT * 0.14);
  const basinFloorY = boxY + boxH * 0.86;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      {/* Background 1: Real Ol Doinyo Lengai volcano */}
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "center center" }}>
        <Img
          src={staticFile(volcanoImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isPortrait ? "52% 45%" : "50% 50%",
            filter: "brightness(0.92) contrast(1.04)",
          }}
        />
      </AbsoluteFill>

      {/* Background 2: Dissolve to real Lake Natron basin under the cross-section */}
      {diagOp > 0.005 && (
        <AbsoluteFill style={{ opacity: diagOp * 0.9, transform: `scale(${camScale})`, transformOrigin: "center center" }}>
          <Img
            src={staticFile(lakeImageSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 50%",
              filter: "brightness(0.45) contrast(1.08)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Scientific Endorheic Basin & Evaporation Diagram Overlay */}
      {diagOp > 0.01 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: "absolute", inset: 0, opacity: diagOp, pointerEvents: "none" }}
        >
          <defs>
            <linearGradient id="alkalineWater" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity={0.35 + concT * 0.42} />
              <stop offset="100%" stopColor="#9F1239" stopOpacity={0.65 + concT * 0.3} />
            </linearGradient>
            <linearGradient id="vaporArrow" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.1" />
              <stop offset="60%" stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Header HUD inside safe area */}
          <g transform={isPortrait ? "translate(76, 206)" : "translate(88, 96)"}>
            <text fill="#FDE68A" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body}>
              LƯU VỰC KÍN & CÔ ĐẶC KHOÁNG CHẤT
            </text>
            <text y={isPortrait ? 52 : 42} fill="#FFFFFF" fontSize={isPortrait ? 44 : 36} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.mono}>
              pH ~ {phVal}
            </text>
            <text y={isPortrait ? 82 : 68} fill="#CBD5E1" fontSize={isPortrait ? 20 : 15} fontFamily={TYPOGRAPHY.fontFamily.body}>
              Bốc hơi mạnh → Tích tụ muối natri cacbonat
            </text>
          </g>

          {/* Basin Geological Cross-Section */}
          <g>
            {/* Rift valley volcanic walls */}
            <path
              d={`M ${boxX} ${boxY + boxH * 0.2} L ${boxX + boxW * 0.22} ${basinFloorY} L ${boxX + boxW * 0.78} ${basinFloorY} L ${boxX + boxW} ${boxY + boxH * 0.2} L ${boxX + boxW} ${boxY + boxH} L ${boxX} ${boxY + boxH} Z`}
              fill="rgba(30, 41, 59, 0.84)"
              stroke="rgba(148, 163, 184, 0.45)"
              strokeWidth={2}
            />

            {/* Alkaline Water Pool shrinking slightly as evaporation intensifies */}
            <polygon
              points={`${boxX + boxW * 0.14},${waterSurfaceY} ${boxX + boxW * 0.86},${waterSurfaceY} ${boxX + boxW * 0.78},${basinFloorY} ${boxX + boxW * 0.22},${basinFloorY}`}
              fill="url(#alkalineWater)"
            />

            {/* Mineral Runoff Streamlines flowing down left volcanic slope */}
            {[0, 1, 2].map((i) => {
              const p = ((frame / 50) + i * 0.33) % 1;
              const x = interpolate(p, [0, 1], [boxX + 20, boxX + boxW * 0.24]);
              const y = interpolate(p, [0, 1], [boxY + boxH * 0.18, waterSurfaceY + 8]);
              return <circle key={`run-${i}`} cx={x} cy={y} r={5.5} fill="#7DD3FC" opacity={0.9} />;
            })}

            {/* Rising Evaporation Vapor Ribbons */}
            {[0.32, 0.44, 0.56, 0.68].map((frac, idx) => {
              const vx = boxX + boxW * frac;
              const rise = ((frame * 2.2 + idx * 32) % 110);
              return (
                <path
                  key={`vap-${idx}`}
                  d={`M ${vx} ${waterSurfaceY - 12 - rise * 0.5} Q ${vx - 14} ${waterSurfaceY - 56 - rise * 0.5} ${vx + 10} ${waterSurfaceY - 102 - rise * 0.5}`}
                  fill="none"
                  stroke="url(#vaporArrow)"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Concentrating Mineral Salt Particles settling at basin floor */}
            {Array.from({ length: 18 }, (_, i) => {
              const px = boxX + boxW * (0.24 + ((i * 0.031) % 0.52));
              const py = interpolate(concT, [0, 1], [waterSurfaceY + 18 + (i % 4) * 14, basinFloorY - 8 - (i % 3) * 7]);
              return <circle key={`salt-${i}`} cx={px} cy={py} r={3.5 + (i % 2) * 1.5} fill="#FEF9C3" opacity={0.4 + concT * 0.55} />;
            })}

            {/* Salt crust layer thickening on bottom */}
            <rect
              x={boxX + boxW * 0.22}
              y={basinFloorY - 4 - concT * 10}
              width={boxW * 0.56}
              height={4 + concT * 10}
              rx={3}
              fill="rgba(254, 243, 199, 0.85)"
            />
          </g>
        </svg>
      )}

      {/* Subtle bottom vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,9,18,0.14) 0%, rgba(4,9,18,0) 24%, rgba(4,9,18,0) 70%, rgba(4,9,18,0.56) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
