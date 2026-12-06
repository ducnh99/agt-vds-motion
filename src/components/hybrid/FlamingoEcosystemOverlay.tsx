import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface FlamingoEcosystemOverlayProps {
  flamingoImageSrc: string;
  mode: "feeding" | "sanctuary";
  durationInFrames?: number;
}

/**
 * Reusable Biological & Ecosystem Adaptation Overlay for Lesser Flamingo (Phoeniconaias minor):
 * - "feeding" mode: visualizes carotenoid-rich Arthrospira filter-feeding stream from lake water.
 * - "sanctuary" mode: visualizes the caustic alkaline water moat protecting breeding colonies (~75% global population).
 */
export const FlamingoEcosystemOverlay: React.FC<FlamingoEcosystemOverlayProps> = ({
  flamingoImageSrc,
  mode,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  const entry = interpolate(frame, [16, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const camScale = interpolate(frame, [0, durationInFrames], mode === "feeding" ? [1.0, 1.055] : [1.055, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "center center" }}>
        <Img
          src={staticFile(flamingoImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isPortrait ? "50% 50%" : "50% 50%",
            filter: "brightness(0.92) contrast(1.04)",
          }}
        />
      </AbsoluteFill>

      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, opacity: entry, pointerEvents: "none" }}>
        {mode === "feeding" ? (
          <>
            {/* Subtle glowing Arthrospira nutrient particles drifting in shallow water */}
            {Array.from({ length: 16 }, (_, i) => {
              const p = ((frame / 80) + i * 0.062) % 1;
              const x = interpolate(p, [0, 1], [width * 0.14, width * 0.84]);
              const y = height * (isPortrait ? 0.58 : 0.66) + Math.sin(p * Math.PI * 3 + i) * 26;
              return <circle key={i} cx={x} cy={y} r={isPortrait ? 5.5 : 4.5} fill="#FB7185" opacity={0.78} />;
            })}

            <g transform={isPortrait ? "translate(76, 206)" : "translate(88, 98)"}>
              <text fill="#FDA4AF" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
                CHUỖI THỨC ĂN THÍCH NGHI
              </text>
              <text y={isPortrait ? 46 : 38} fill="#FFFFFF" fontSize={isPortrait ? 38 : 30} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading} style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}>
                Phoeniconaias minor
              </text>
              <text y={isPortrait ? 78 : 64} fill="#FDE68A" fontSize={isPortrait ? 21 : 16} fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
                Lọc ăn vi khuẩn lam Arthrospira giàu sắc tố
              </text>
            </g>
          </>
        ) : (
          <>
            {/* Sanctuary Protective Alkaline Moat Ring */}
            <ellipse
              cx={width * 0.5}
              cy={height * (isPortrait ? 0.53 : 0.56)}
              rx={isPortrait ? 320 : 440}
              ry={isPortrait ? 110 : 120}
              fill="rgba(244, 63, 94, 0.12)"
              stroke="#FDA4AF"
              strokeWidth={2.4}
              strokeDasharray="12 10"
            />
            <g transform={isPortrait ? "translate(76, 206)" : "translate(88, 98)"}>
              <text fill="#5EEAD4" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
                PHÁO ĐÀI SINH SẢN TỰ NHIÊN
              </text>
              <text y={isPortrait ? 52 : 42} fill="#FEF08A" fontSize={isPortrait ? 48 : 38} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.mono} style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}>
                ~75% quần thể
              </text>
              <text y={isPortrait ? 84 : 68} fill="#E2E8F0" fontSize={isPortrait ? 21 : 16} fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
                Nước kiềm khắc nghiệt ngăn thú săn mồi tiếp cận tổ
              </text>
            </g>
          </>
        )}
      </svg>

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
