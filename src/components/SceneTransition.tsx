import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS } from "../animations/presets";

export type TransitionType =
  | "cut"
  | "fade"
  | "slide-left"
  | "slide-right"
  | "slide-up"
  | "wipe-right"
  | "zoom";

export interface SceneTransitionProps {
  type?: TransitionType;
  enterFrames?: number;
  exitFrames?: number;
  durationInFrames?: number;
  children: React.ReactNode;
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  type = "fade",
  enterFrames = 15,
  exitFrames = 15,
  durationInFrames,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const total = durationInFrames ?? compDuration;

  if (type === "cut") {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const enterProgress =
    enterFrames > 0
      ? interpolate(frame, [0, enterFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASINGS.decelerate,
        })
      : 1;

  const exitProgress =
    exitFrames > 0
      ? interpolate(frame, [total - exitFrames, total], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASINGS.accelerate,
        })
      : 1;

  const progress = Math.min(enterProgress, exitProgress);

  let transform = "none";
  let clipPath: string | undefined;

  switch (type) {
    case "slide-left":
      transform = `translateX(${interpolate(enterProgress, [0, 1], [120, 0])}px)`;
      break;
    case "slide-right":
      transform = `translateX(${interpolate(enterProgress, [0, 1], [-120, 0])}px)`;
      break;
    case "slide-up":
      transform = `translateY(${interpolate(enterProgress, [0, 1], [90, 0])}px)`;
      break;
    case "zoom":
      transform = `scale(${interpolate(enterProgress, [0, 1], [0.92, 1])})`;
      break;
    case "wipe-right":
      clipPath = `inset(0 ${Math.max(0, (1 - enterProgress) * 100)}% 0 0)`;
      break;
    case "fade":
    default:
      break;
  }

  return (
    <AbsoluteFill
      style={{
        opacity: progress,
        transform,
        clipPath,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
