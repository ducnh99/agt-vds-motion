import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DOCUMENTARY_ART_DIRECTION } from "../config/design-system";
import { SpaceEnvironment } from "./SpaceEnvironment";

export type EnvironmentDomain = "space" | "history" | "geography" | "nature";

export interface EnvironmentBackdropProps {
  domain: EnvironmentDomain;
  driftSpeedX?: number;
  showVignette?: boolean;
}

export const EnvironmentBackdrop: React.FC<EnvironmentBackdropProps> = ({
  domain,
  driftSpeedX = 8,
  showVignette = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const drift = ((frame / fps) * driftSpeedX) % 240;

  if (domain === "space") {
    return (
      <SpaceEnvironment driftSpeedX={driftSpeedX} showVignette={showVignette} />
    );
  }

  const skyGradient =
    domain === "history"
      ? "linear-gradient(180deg, #1E1510 0%, #3E2719 52%, #7C4421 100%)"
      : domain === "geography"
        ? "linear-gradient(180deg, #071A2B 0%, #0E3452 55%, #165B7A 100%)"
        : "linear-gradient(180deg, #092018 0%, #134433 52%, #1E6B4F 100%)";

  const farHillColor =
    domain === "history"
      ? "#3B2418"
      : domain === "geography"
        ? "#0F3A54"
        : "#124231";
  const midHillColor =
    domain === "history"
      ? "#261710"
      : domain === "geography"
        ? "#0A2538"
        : "#0B2C21";

  return (
    <AbsoluteFill style={{ background: skyGradient, overflow: "hidden" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Far atmospheric horizon silhouettes */}
        <path
          d={`M ${-drift} ${height * 0.72} Q ${width * 0.25 - drift} ${height * 0.58} ${width * 0.5 - drift} ${height * 0.7} T ${width * 1.25 - drift} ${height * 0.66} L ${width * 1.5} ${height} L ${-300} ${height} Z`}
          fill={farHillColor}
          opacity={0.75}
        />
        {/* Midground terrain */}
        <path
          d={`M ${-drift * 1.6} ${height * 0.82} Q ${width * 0.3 - drift * 1.6} ${height * 0.72} ${width * 0.65 - drift * 1.6} ${height * 0.82} T ${width * 1.4 - drift * 1.6} ${height * 0.78} L ${width * 1.6} ${height} L ${-400} ${height} Z`}
          fill={midHillColor}
          opacity={0.92}
        />
      </svg>

      {showVignette ? (
        <AbsoluteFill
          style={{
            background: DOCUMENTARY_ART_DIRECTION.lighting.cinematicVignette,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
