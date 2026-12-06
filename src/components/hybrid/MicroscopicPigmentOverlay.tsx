import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface MicroscopicPigmentOverlayProps {
  lakeImageSrc: string;
  durationInFrames?: number;
}

/**
 * Reusable Biological & Microscopic Macro-to-Micro Transition (Responsive 16:9 & 9:16):
 * Starts on the real red/pink surface of Lake Natron, opens a circular illustrative optical lens
 * revealing halophilic Haloarchaea & Arthrospira producing red carotenoid pigments, then zooms back out.
 */
export const MicroscopicPigmentOverlay: React.FC<MicroscopicPigmentOverlayProps> = ({
  lakeImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  // Lens smoothly expands 16% -> 34%, holds 34% -> 76%, contracts cleanly 76% -> 92%
  const openT = interpolate(frame, [Math.round(durationInFrames * 0.16), Math.round(durationInFrames * 0.34)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const closeT = interpolate(frame, [Math.round(durationInFrames * 0.76), Math.round(durationInFrames * 0.92)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lensScale = Math.min(openT, closeT);

  const cx = isPortrait ? width * 0.48 : width * 0.5;
  const cy = isPortrait ? height * 0.48 : height * 0.48;
  const maxR = isPortrait ? 310 : 275;
  const curR = maxR * lensScale;

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  // Deterministic illustrative Haloarchaea rods & Arthrospira spirals
  const microbes = Array.from({ length: 16 }, (_, i) => ({
    angle: (i / 16) * Math.PI * 2,
    dist: 42 + (i % 4) * 52,
    rot: (i * 37) % 180,
    isSpiral: i % 3 === 0,
    speed: 0.012 + (i % 3) * 0.005,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${camScale})`, transformOrigin: "center center" }}>
        <Img
          src={staticFile(lakeImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 50%",
            filter: "brightness(0.92) contrast(1.04)",
          }}
        />
      </AbsoluteFill>

      {lensScale > 0.02 && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            <clipPath id="microLensClip">
              <circle cx={cx} cy={cy} r={curR} />
            </clipPath>
            <radialGradient id="microFluid" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#4C0519" stopOpacity="0.94" />
              <stop offset="65%" stopColor="#881337" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1E0710" stopOpacity="0.96" />
            </radialGradient>
          </defs>

          {/* Scientific Lens Backdrop */}
          <circle cx={cx} cy={cy} r={curR} fill="url(#microFluid)" />

          {/* Floating illustrative Haloarchaea & Arthrospira cells inside lens */}
          <g clipPath="url(#microLensClip)">
            {microbes.map((m, idx) => {
              const a = m.angle + frame * m.speed;
              const mx = cx + Math.cos(a) * m.dist;
              const my = cy + Math.sin(a) * m.dist;
              const rDeg = m.rot + frame * 0.6;
              return m.isSpiral ? (
                <path
                  key={idx}
                  d="M -22,0 C -16,-12 -8,12 0,0 C 8,-12 16,12 22,0"
                  transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${rDeg.toFixed(1)})`}
                  fill="none"
                  stroke="#FB7185"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  opacity={0.88}
                />
              ) : (
                <rect
                  key={idx}
                  x={-16}
                  y={-6}
                  width={32}
                  height={12}
                  rx={6}
                  transform={`translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${rDeg.toFixed(1)})`}
                  fill="#F97316"
                  stroke="#FDE68A"
                  strokeWidth={1.6}
                  opacity={0.86}
                />
              );
            })}
          </g>

          {/* Precision Optical Ring */}
          <circle cx={cx} cy={cy} r={curR} fill="none" stroke="#FDA4AF" strokeWidth={3.2} opacity={0.9} />
          <circle cx={cx} cy={cy} r={curR + 10} fill="none" stroke="rgba(253, 164, 175, 0.35)" strokeWidth={1.5} strokeDasharray="8 8" />

          {/* Scientific Label inside Safe Area */}
          <g opacity={lensScale} transform={isPortrait ? "translate(76, 206)" : "translate(88, 98)"}>
            <text fill="#FDA4AF" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
              MINH HỌA VI SINH VẬT ƯA MẶN
            </text>
            <text y={isPortrait ? 46 : 38} fill="#FFFFFF" fontSize={isPortrait ? 38 : 30} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading} style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}>
              Haloarchaea & Arthrospira
            </text>
            <text y={isPortrait ? 78 : 64} fill="#FDE68A" fontSize={isPortrait ? 21 : 16} fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
              Sắc tố carotenoid tạo màu đỏ – hồng tự nhiên
            </text>
          </g>
        </svg>
      )}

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
