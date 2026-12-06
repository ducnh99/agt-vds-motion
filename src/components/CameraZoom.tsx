import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface CameraZoomProps {
  fromScale?: number;
  toScale?: number;
  startFrame?: number;
  durationInFrames?: number;
  originX?: string;
  originY?: string;
  children: React.ReactNode;
}

export const CameraZoom: React.FC<CameraZoomProps> = ({
  fromScale = 1,
  toScale = 1.12,
  startFrame = 0,
  durationInFrames,
  originX = "50%",
  originY = "50%",
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const span = Math.max(1, durationInFrames ?? compDuration - startFrame);

  const scale = interpolate(
    frame,
    [startFrame, startFrame + span],
    [fromScale, toScale],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.dramatic,
    }
  );

  return (
    <AbsoluteFill
      style={{
        transform: `scale(${scale})`,
        transformOrigin: `${originX} ${originY}`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
