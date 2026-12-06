import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface CameraPanProps {
  fromX?: number;
  toX?: number;
  fromY?: number;
  toY?: number;
  startFrame?: number;
  durationInFrames?: number;
  children: React.ReactNode;
}

export const CameraPan: React.FC<CameraPanProps> = ({
  fromX = 0,
  toX = 0,
  fromY = 0,
  toY = 0,
  startFrame = 0,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const span = Math.max(1, durationInFrames ?? compDuration - startFrame);

  const x = interpolate(frame, [startFrame, startFrame + span], [fromX, toX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.dramatic,
  });

  const y = interpolate(frame, [startFrame, startFrame + span], [fromY, toY], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.dramatic,
  });

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${x}px, ${y}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
