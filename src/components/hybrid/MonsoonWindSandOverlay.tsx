import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TYPOGRAPHY } from "../../config/design-system";

export interface MonsoonWindSandOverlayProps {
  dunesImageSrc: string;
  lagoonImageSrc: string;
  durationInFrames?: number;
}

/**
 * Hybrid Environmental Explanatory Animation:
 * Phase 1 (Arher Sand Dunes): Curved monsoon wind streamlines sweeping off the Arabian Sea,
 *         transporting white sand particles up the dark coastal cliff face.
 * Phase 2 (Detwah Lagoon): Smooth 1.0s dissolve into Detwah Lagoon with gentle tidal current ribbons
 *         tracing the turquoise water around the white sandbar.
 */
export const MonsoonWindSandOverlay: React.FC<MonsoonWindSandOverlayProps> = ({
  dunesImageSrc,
  lagoonImageSrc,
  durationInFrames: propDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration, width, height } = useVideoConfig();
  const durationInFrames = propDuration ?? compDuration;
  const isPortrait = height > width;

  const half = Math.round(durationInFrames * 0.5);
  const dissolve = 30;
  const lagoonOp = interpolate(frame, [half - dissolve, half], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const dunePanX = interpolate(frame, [0, half], [18, -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const lagoonScale = interpolate(frame, [half - dissolve, durationInFrames], [1.055, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  // Deterministic sand grains carried upward by monsoon wind
  const grains = Array.from({ length: 22 }, (_, i) => ({
    offset: (i * 0.047) % 1,
    baseY: 420 + (i % 7) * 55,
    r: 2.2 + (i % 3) * 0.9,
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      {/* Phase 1: Real Arher Sand Dunes */}
      <AbsoluteFill style={{ transform: `translate3d(${dunePanX}px, 0, 0) scale(1.05)` }}>
        <Img
          src={staticFile(dunesImageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isPortrait ? "54% 55%" : "50% 50%",
            filter: "brightness(0.96) contrast(1.04)",
          }}
        />
      </AbsoluteFill>

      {/* Monsoon Wind Streamlines & Sand Transport Particles (fades out cleanly as Lagoon enters) */}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", inset: 0, opacity: 1 - lagoonOp, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="windGrad" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0" />
            <stop offset="50%" stopColor="#FEF08A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[360, 470, 580, 690].map((y, idx) => {
          const shift = ((frame * 6 + idx * 130) % 700) - 200;
          return (
            <path
              key={y}
              d={`M ${1820 - shift} ${y + 60} Q ${1350 - shift} ${y - 25} ${880 - shift} ${y - 55} T ${320 - shift} ${y - 120}`}
              fill="none"
              stroke="url(#windGrad)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {grains.map((g, idx) => {
          const prog = ((frame / 75) + g.offset) % 1;
          const x = interpolate(prog, [0, 1], [1680, 380]);
          const y = g.baseY - prog * 150 + Math.sin(prog * Math.PI * 3 + idx) * 14;
          const op = interpolate(prog, [0, 0.15, 0.85, 1], [0, 0.82, 0.82, 0]);
          return <circle key={idx} cx={x} cy={y} r={g.r} fill="#FEF9C3" opacity={op} />;
        })}

        <g transform={isPortrait ? "translate(76, 210)" : "translate(88, 112)"}>
          <text fill="#FEF08A" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
            GIÓ MÙA & VẬN CHUYỂN CÁT
          </text>
          <text y={isPortrait ? 48 : 38} fill="#FFFFFF" fontSize={isPortrait ? 44 : 34} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading} style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}>
            Cồn cát Arher
          </text>
        </g>
      </svg>

      {/* Phase 2: Real Detwah Lagoon + Gentle Tidal Current Ribbons */}
      {lagoonOp > 0.005 && (
        <AbsoluteFill style={{ opacity: lagoonOp }}>
          <AbsoluteFill style={{ transform: `scale(${lagoonScale})`, transformOrigin: "center center" }}>
            <Img
              src={staticFile(lagoonImageSrc)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: isPortrait ? "36% 52%" : "50% 50%",
                filter: "brightness(0.96) contrast(1.04)",
              }}
            />
          </AbsoluteFill>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <defs>
              <linearGradient id="tideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#5EEAD4" stopOpacity="0" />
                <stop offset="50%" stopColor="#99F6E4" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#5EEAD4" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 1, 2].map((idx) => {
              const flow = ((frame * 3.5 + idx * 140) % 420) - 120;
              return (
                <path
                  key={idx}
                  d={`M ${220 + flow} ${340 + idx * 42} Q ${620 + flow} ${290 + idx * 36} ${980 + flow} ${350 + idx * 32}`}
                  fill="none"
                  stroke="url(#tideGrad)"
                  strokeWidth={3}
                  strokeDasharray="16 14"
                  strokeLinecap="round"
                />
              );
            })}
            <g transform={isPortrait ? "translate(76, 210)" : "translate(88, 112)"}>
              <text fill="#5EEAD4" fontSize={isPortrait ? 19 : 14} fontWeight={700} letterSpacing="0.16em" fontFamily={TYPOGRAPHY.fontFamily.body} style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.95))" }}>
                HỆ SINH THÁI ĐẦM PHÁ VEN BỜ
              </text>
              <text y={isPortrait ? 48 : 38} fill="#FFFFFF" fontSize={isPortrait ? 44 : 34} fontWeight={800} fontFamily={TYPOGRAPHY.fontFamily.heading} style={{ filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.95))" }}>
                Đầm phá Detwah
              </text>
            </g>
          </svg>
        </AbsoluteFill>
      )}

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
