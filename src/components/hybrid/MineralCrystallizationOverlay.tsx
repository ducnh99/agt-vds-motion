import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface MineralCrystallizationOverlayProps {
  shoreImageSrc: string;
  durationInFrames?: number;
}

/**
 * Reusable Material-Level Scientific Crystallization Animation (Responsive 16:9 & 9:16):
 * Accurately explains natural salt preservation / calcification (dissolved sodium carbonate ->
 * evaporation -> gradual mineral crust crystallization) without gruesome imagery or the "instant stone" myth.
 */
export const MineralCrystallizationOverlay: React.FC<MineralCrystallizationOverlayProps> = ({
  shoreImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  const progress = interpolate(frame, [16, Math.round(durationInFrames * 0.82)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const camScale = interpolate(frame, [0, durationInFrames], [1.05, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const cx = isPortrait ? width * 0.48 : width * 0.5;
  const cy = isPortrait ? height * 0.50 : height * 0.50;

  // Deterministic salt crystal polygons forming gradually around a delicate feather silhouette
  const crystals = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const dist = (isPortrait ? 130 : 120) + (i % 3) * 32;
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist * 0.72,
      size: (isPortrait ? 24 : 20) + (i % 3) * 8,
      delay: (i / 14) * 0.55,
    };
  });

  const stageIdx = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
  const stageLabels = [
    "1. Muối natri cacbonat hòa tan đậm đặc",
    "2. Nước bay hơi nhanh trong khí hậu khô nóng",
    "3. Tinh thể muối kết tinh — bảo tồn xác tự nhiên",
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "center center" }}>
        <Img
          src={staticFile(shoreImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 50%",
            filter: "brightness(0.55) contrast(1.06)",
          }}
        />
      </AbsoluteFill>

      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {/* Header inside Safe Area */}
        <g transform={isPortrait ? "translate(76, 206)" : "translate(88, 98)"}>
          <text fill="#FDE68A" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body}>
            CƠ CHẾ KẾT TINH KHOÁNG CHẤT
          </text>
          <text y={isPortrait ? 46 : 38} fill="#FFFFFF" fontSize={isPortrait ? 34 : 28} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading}>
            {stageLabels[stageIdx]}
          </text>
        </g>

        {/* Central delicate organic feather/specimen silhouette being gradually coated by white salt crystals */}
        <g transform={`translate(${cx}, ${cy})`}>
          <path
            d="M -110,45 Q -20,-45 115,-55 Q 45,35 -110,45 Z"
            fill="rgba(226, 232, 240, 0.16)"
            stroke="rgba(248, 250, 252, 0.72)"
            strokeWidth={2.4}
          />
          <line x1={-120} y1={52} x2={112} y2={-52} stroke="rgba(254, 243, 199, 0.75)" strokeWidth={2.5} />
          {/* Translucent crystalline sheen growing across surface */}
          <path
            d="M -110,45 Q -20,-45 115,-55 Q 45,35 -110,45 Z"
            fill={`rgba(254, 249, 195, ${(progress * 0.55).toFixed(2)})`}
          />
        </g>

        {/* Growing salt crystal lattice nodes */}
        {crystals.map((c, idx) => {
          const grow = interpolate(progress, [c.delay, Math.min(1, c.delay + 0.35)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          });
          if (grow <= 0.02) return null;
          const s = c.size * grow;
          return (
            <polygon
              key={idx}
              points={`${c.x},${c.y - s} ${c.x + s * 0.75},${c.y} ${c.x},${c.y + s} ${c.x - s * 0.75},${c.y}`}
              fill="rgba(254, 249, 195, 0.38)"
              stroke="#FEF08A"
              strokeWidth={1.8}
              opacity={0.9 * grow}
            />
          );
        })}

        {/* Progress step bar */}
        <g transform={isPortrait ? `translate(76, ${height * 0.67})` : `translate(88, ${height - 210})`}>
          <rect width={isPortrait ? width - 250 : 480} height={6} rx={3} fill="rgba(148,163,184,0.3)" />
          <rect width={(isPortrait ? width - 250 : 480) * progress} height={6} rx={3} fill="#FDE047" />
        </g>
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
