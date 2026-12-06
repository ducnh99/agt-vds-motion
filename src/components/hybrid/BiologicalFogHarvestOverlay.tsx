import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

/**
 * Responsive Hybrid Biological Explanatory Overlay for Dracaena cinnabari (Dragon's Blood Tree):
 * Automatically adapts coordinates & safe-area label placement for both 16:9 Landscape and 9:16 Portrait.
 */
export const BiologicalFogHarvestOverlay: React.FC<{
  delayFrames?: number;
  durationInFrames?: number;
}> = ({ delayFrames = 20, durationInFrames: propDuration }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  const f = Math.max(0, frame - delayFrames);
  const activeSpan = Math.max(60, durationInFrames - delayFrames);

  const fogOpacity = interpolate(f, [0, 30, activeSpan - 25, activeSpan], [0, 0.9, 0.9, 0.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dripProgress = interpolate(f, [28, activeSpan * 0.85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const shadeOpacity = interpolate(f, [44, 84], [0, 0.52], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Responsive coordinates aligned to the real Dracaena cinnabari hero tree
  const canopyY = isPortrait ? height * 0.36 : 330;
  const trunkX = isPortrait ? width * 0.48 : 960;
  const rootY = isPortrait ? height * 0.72 : 810;

  const fogStreams = isPortrait
    ? [
        { y: height * 0.25, amp: 20 },
        { y: height * 0.30, amp: 24 },
        { y: height * 0.35, amp: 18 },
        { y: height * 0.40, amp: 16 },
      ]
    : [
        { y: 170, amp: 18 },
        { y: 235, amp: 22 },
        { y: 300, amp: 16 },
        { y: 360, amp: 14 },
      ];

  const stemDrops = [
    { startX: trunkX - width * 0.08, startY: canopyY + 25, endX: trunkX - 18, endY: rootY, offset: 0.0 },
    { startX: trunkX, startY: canopyY, endX: trunkX, endY: rootY + 15, offset: 0.2 },
    { startX: trunkX + width * 0.08, startY: canopyY + 25, endX: trunkX + 18, endY: rootY, offset: 0.4 },
    { startX: trunkX - width * 0.04, startY: canopyY + 45, endX: trunkX - 8, endY: rootY + 8, offset: 0.6 },
    { startX: trunkX + width * 0.04, startY: canopyY + 40, endX: trunkX + 8, endY: rootY + 8, offset: 0.8 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="fogStreamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0" />
            <stop offset="45%" stopColor="#E0F2FE" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="coolShadeGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(14, 165, 233, 0.36)" />
            <stop offset="100%" stopColor="rgba(14, 165, 233, 0)" />
          </radialGradient>
        </defs>

        {/* Marine Fog Streamlines drifting onto umbrella crown */}
        <g opacity={fogOpacity}>
          {fogStreams.map((st, i) => {
            const driftX = ((f * 4.5 + i * 90) % 440) - 160;
            const spanW = isPortrait ? width * 0.85 : 1040;
            return (
              <path
                key={st.y}
                d={`M ${60 + driftX} ${st.y} Q ${60 + spanW * 0.3 + driftX} ${st.y - st.amp} ${60 + spanW * 0.6 + driftX} ${st.y + 8} T ${60 + spanW + driftX} ${st.y - 6}`}
                fill="none"
                stroke="url(#fogStreamGrad)"
                strokeWidth={isPortrait ? 4 : 3.5}
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* Umbrella Canopy Condensation Arc */}
        <path
          d={`M ${trunkX - width * 0.24} ${canopyY + 28} Q ${trunkX} ${canopyY - (isPortrait ? 120 : 110)} ${trunkX + width * 0.24} ${canopyY + 28}`}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={3.2}
          strokeDasharray="10 10"
          opacity={fogOpacity * 0.78}
        />

        {/* Stemflow Water Droplets descending down branches & trunk to root zone */}
        {dripProgress > 0.02 && (
          <g>
            {stemDrops.map((d, idx) => {
              const cycle = (dripProgress * 2.2 + d.offset) % 1;
              const cx = interpolate(cycle, [0, 1], [d.startX, d.endX]);
              const cy = interpolate(cycle, [0, 1], [d.startY, d.endY]);
              const op = interpolate(cycle, [0, 0.15, 0.85, 1], [0, 0.94, 0.94, 0]);
              return (
                <g key={idx} opacity={op}>
                  <line
                    x1={d.startX}
                    y1={d.startY}
                    x2={d.endX}
                    y2={d.endY}
                    stroke="rgba(125, 211, 252, 0.26)"
                    strokeWidth={1.8}
                    strokeDasharray="5 7"
                  />
                  <circle cx={cx} cy={cy} r={isPortrait ? 7 : 5.5} fill="#38BDF8" />
                  <circle cx={cx} cy={cy} r={isPortrait ? 13 : 10} fill="rgba(56, 189, 248, 0.3)" />
                </g>
              );
            })}
          </g>
        )}

        {/* Cool Shade & Root Moisture Zone */}
        <ellipse cx={trunkX} cy={rootY + 24} rx={isPortrait ? 240 : 320} ry={isPortrait ? 58 : 68} fill="url(#coolShadeGrad)" opacity={shadeOpacity} />

        {/* Clean Scientific Micro-Labels inside Safe Area */}
        <g opacity={fogOpacity} transform={isPortrait ? "translate(76, 210)" : "translate(88, 128)"}>
          <text fill="#BAE6FD" fontSize={isPortrait ? 26 : 18} fontWeight={700} fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}>
            Hứng sương mù biển
          </text>
          <text y={isPortrait ? 34 : 26} fill="#E2E8F0" fontSize={isPortrait ? 20 : 15} fontFamily={TYPOGRAPHY.fontFamily.body} opacity={0.9} style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}>
            Ngưng tụ trên tán ô → Dẫn nước xuống rễ
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
