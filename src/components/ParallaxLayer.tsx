import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export interface ParallaxLayerProps {
  /**
   * Depth factor: < 1 moves slower (background), 1 = normal, > 1 moves faster (foreground).
   */
  depth?: number;
  panX?: number;
  panY?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  depth = 1,
  panX = 60,
  panY = 0,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: MOTION_EASINGS.standard,
  });

  const offsetX = (progress - 0.5) * panX * depth;
  const offsetY = (progress - 0.5) * panY * depth;

  return (
    <AbsoluteFill
      style={{
        transform: `translate3d(${offsetX}px, ${offsetY}px, 0)`,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
