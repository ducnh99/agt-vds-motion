import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface KarstCrossSectionOverlayProps {
  mountainImageSrc: string;
  caveImageSrc: string;
  durationInFrames?: number;
}

/**
 * Hybrid Terrain & Karst Geological Cross-Section Animation:
 * Phase 1: Real Hajhir Granite Mountains (>1,500 m) with animated elevation contour & altitude indicator.
 * Phase 2: Smooth sliding geological cutaway wipe revealing the subterranean limestone Hoq Cave (~3 km)
 *          with subtle mineral-water dripping animation along the karst chamber.
 */
export const KarstCrossSectionOverlay: React.FC<KarstCrossSectionOverlayProps> = ({
  mountainImageSrc,
  caveImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  // Phase 1: Elevation sweep on Hajhir Mountains (0 -> 48%)
  const elevT = interpolate(frame, [12, Math.round(durationInFrames * 0.4)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const currentElev = Math.round(elevT * 1503);

  // Phase 2: Smooth vertical cutaway reveal descending underground into Hoq Cave (46% -> 68%)
  const cutStart = Math.round(durationInFrames * 0.45);
  const cutEnd = Math.round(durationInFrames * 0.66);
  const cutT = interpolate(frame, [cutStart, cutEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const mountainScale = interpolate(frame, [0, cutEnd], [1.0, 1.055], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const caveScale = interpolate(frame, [cutStart, durationInFrames], [1.06, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  // Cutaway seam sweeps from bottom (height) up to top (0), revealing the underground karst chamber
  const revealTopY = interpolate(cutT, [0, 1], [height, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      {/* Layer 1: Real Hajhir Mountains */}
      <AbsoluteFill style={{ transform: `scale(${mountainScale})`, transformOrigin: "center center" }}>
        <Img
          src={staticFile(mountainImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isPortrait ? "50% 44%" : "50% 50%",
            filter: "brightness(0.95) contrast(1.04)",
          }}
        />
      </AbsoluteFill>

      {/* Layer 2: Real Hoq Cave revealed via animated subterranean geological cutaway */}
      {cutT > 0.005 && (
        <AbsoluteFill
          style={{
            clipPath: `inset(${revealTopY.toFixed(1)}px 0px 0px 0px)`,
            transform: `scale(${caveScale})`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={staticFile(caveImageSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: isPortrait ? "64% 50%" : "50% 50%",
              filter: "brightness(0.96) contrast(1.06)",
            }}
          />
        </AbsoluteFill>
      )}

      {/* Animated Geological Cutaway Seam & Scientific Elevation / Depth HUD */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Glowing geological strata cutting line while cutaway is active */}
        {cutT > 0.02 && cutT < 0.98 && (
          <g>
            <line x1={0} y1={revealTopY} x2={width} y2={revealTopY} stroke="#FDE047" strokeWidth={3} opacity={0.85} />
            <rect x={0} y={revealTopY} width={width} height={18} fill="rgba(253, 224, 71, 0.16)" />
          </g>
        )}

        {/* Phase 1: Hajhir Elevation Gauge (inside Safe Area for 9:16 portrait) */}
        <g opacity={1 - cutT} transform={isPortrait ? "translate(76, 210)" : "translate(88, 110)"}>
          <text fill="#E2E8F0" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
            DÃY NÚI ĐÁ HOA CƯƠNG HAJHIR
          </text>
          <text y={isPortrait ? 56 : 44} fill="#FEF08A" fontSize={isPortrait ? 52 : 40} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.mono} style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}>
            {currentElev.toLocaleString("vi-VN")} m
          </text>
          <rect y={isPortrait ? 72 : 58} width={280} height={6} rx={3} fill="rgba(226,232,240,0.28)" />
          <rect y={isPortrait ? 72 : 58} width={280 * elevT} height={6} rx={3} fill="#FDE047" />
        </g>

        {/* Phase 2: Subterranean Hoq Cave Karst Depth Label */}
        {cutT > 0.55 && (
          <g opacity={interpolate(cutT, [0.55, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} transform={isPortrait ? "translate(76, 210)" : "translate(88, 110)"}>
            <text fill="#BAE6FD" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
              MẶT CẮT ĐỊA HÌNH KARST ĐÁ VÔI
            </text>
            <text y={isPortrait ? 54 : 44} fill="#FDE68A" fontSize={isPortrait ? 46 : 38} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading} style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}>
              Hang Hoq • ~3 km
            </text>
          </g>
        )}
      </svg>

      {/* Bottom vignette for uninterrupted subtitles */}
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
