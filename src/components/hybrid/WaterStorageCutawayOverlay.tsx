import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

/**
 * Responsive Hybrid Biological Explanatory Overlay for Adenium socotranum (Socotra Desert Rose / Bottle Tree):
 * Automatically aligns the translucent water-storage caudex cutaway & callout inside 16:9 or 9:16 Safe Area.
 */
export const WaterStorageCutawayOverlay: React.FC<{
  delayFrames?: number;
  durationInFrames?: number;
}> = ({ delayFrames = 18, durationInFrames: propDuration }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  const f = Math.max(0, frame - delayFrames);
  const span = Math.max(60, durationInFrames - delayFrames);

  const entryOp = interpolate(f, [0, 26, span - 24, span], [0, 1, 1, 0.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fillLevel = interpolate(f, [18, Math.round(span * 0.72)], [0.12, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // Center the bottle-trunk cutaway on the hero swollen caudex in both orientations
  const cx = isPortrait ? width * 0.49 : 1152;
  const trunkTop = isPortrait ? height * 0.37 : 365;
  const trunkBottom = isPortrait ? height * 0.67 : 770;
  const halfW = isPortrait ? 78 : 52;
  const bulgeW = isPortrait ? 105 : 78;
  const waterY = trunkBottom - (trunkBottom - trunkTop) * fillLevel;

  const caudexPath = `M ${cx - halfW} ${trunkTop} C ${cx - bulgeW} ${trunkTop + (trunkBottom - trunkTop) * 0.28} ${cx - bulgeW} ${trunkTop + (trunkBottom - trunkTop) * 0.7} ${cx - halfW} ${trunkBottom} L ${cx + halfW} ${trunkBottom} C ${cx + bulgeW} ${trunkTop + (trunkBottom - trunkTop) * 0.7} ${cx + bulgeW} ${trunkTop + (trunkBottom - trunkTop) * 0.28} ${cx + halfW} ${trunkTop} Z`;

  const bubbles = [
    { dx: -32, offset: 0.0, r: 6 },
    { dx: 0, offset: 0.25, r: 7.5 },
    { dx: 34, offset: 0.5, r: 5.5 },
    { dx: -16, offset: 0.72, r: 6.5 },
    { dx: 18, offset: 0.88, r: 6 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <clipPath id="caudexClip">
            <path d={caudexPath} />
          </clipPath>
          <linearGradient id="caudexWater" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.64" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.36" />
          </linearGradient>
        </defs>

        <g opacity={entryOp}>
          <path
            d={caudexPath}
            fill="rgba(14, 165, 233, 0.14)"
            stroke="rgba(125, 211, 252, 0.82)"
            strokeWidth={2.6}
            strokeDasharray="8 6"
          />

          <g clipPath="url(#caudexClip)">
            <rect
              x={cx - bulgeW - 20}
              y={waterY}
              width={(bulgeW + 20) * 2}
              height={trunkBottom - waterY + 24}
              fill="url(#caudexWater)"
            />
            {bubbles.map((b, idx) => {
              const prog = ((f / 90) + b.offset) % 1;
              const cy = interpolate(prog, [0, 1], [trunkBottom - 12, waterY + 14]);
              return <circle key={idx} cx={cx + b.dx} cy={cy} r={b.r} fill="#BAE6FD" opacity={0.85} />;
            })}
          </g>

          {/* Clean Scientific Label inside Safe Area */}
          {isPortrait ? (
            <g transform="translate(76, 210)">
              <text
                fill="#F9A8D4"
                fontSize={30}
                fontWeight={800}
                fontFamily={TYPOGRAPHY.fontFamily.heading}
                style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}
              >
                Adenium socotranum
              </text>
              <text
                y={36}
                fill="#E2E8F0"
                fontSize={21}
                fontFamily={TYPOGRAPHY.fontFamily.body}
                style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}
              >
                Thân phình trữ nước qua mùa khô hạn
              </text>
            </g>
          ) : (
            <g>
              <line x1={cx + bulgeW - 6} y1={560} x2={cx + bulgeW + 90} y2={510} stroke="#7DD3FC" strokeWidth={2} />
              <circle cx={cx + bulgeW - 6} cy={560} r={5} fill="#7DD3FC" />
              <text
                x={cx + bulgeW + 104}
                y={504}
                fill="#F9A8D4"
                fontSize={22}
                fontWeight={800}
                fontFamily={TYPOGRAPHY.fontFamily.heading}
                style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}
              >
                Adenium socotranum
              </text>
              <text
                x={cx + bulgeW + 104}
                y={532}
                fill="#E2E8F0"
                fontSize={16}
                fontFamily={TYPOGRAPHY.fontFamily.body}
                style={{ filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.95))" }}
              >
                Thân phình trữ nước qua mùa khô hạn
              </text>
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
