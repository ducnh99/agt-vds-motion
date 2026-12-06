import { interpolate } from "remotion";
import { MOTION_EASINGS } from "./presets";

/**
 * Smooth organic floating displacement (e.g. celestial bodies, clouds, particles).
 */
export function organicFloat(
  frame: number,
  fps: number,
  amplitude = 8,
  cyclesPerSec = 0.25,
  phase = 0
): number {
  return Math.sin((frame / fps) * Math.PI * 2 * cyclesPerSec + phase) * amplitude;
}

/**
 * Smooth organic breathing / pulsing scale or opacity factor.
 */
export function organicPulse(
  frame: number,
  fps: number,
  base = 1,
  delta = 0.04,
  cyclesPerSec = 0.4,
  phase = 0
): number {
  return base + Math.sin((frame / fps) * Math.PI * 2 * cyclesPerSec + phase) * delta;
}

/**
 * Anticipation + primary movement + subtle settle (classic animation principle).
 */
export function anticipateAndMove(
  frame: number,
  startFrame: number,
  durationInFrames: number,
  fromValue: number,
  toValue: number,
  anticipationRatio = 0.14
): number {
  const delta = toValue - fromValue;
  const local = frame - startFrame;
  const dur = Math.max(4, durationInFrames);
  const antEnd = Math.round(dur * 0.22);
  const overshootEnd = Math.round(dur * 0.82);

  if (local <= 0) return fromValue;
  if (local >= dur) return toValue;

  if (local < antEnd) {
    return interpolate(
      local,
      [0, antEnd],
      [fromValue, fromValue - delta * anticipationRatio],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MOTION_EASINGS.standard }
    );
  }

  if (local < overshootEnd) {
    return interpolate(
      local,
      [antEnd, overshootEnd],
      [fromValue - delta * anticipationRatio, toValue + delta * 0.04],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MOTION_EASINGS.decelerate }
    );
  }

  return interpolate(
    local,
    [overshootEnd, dur],
    [toValue + delta * 0.04, toValue],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: MOTION_EASINGS.standard }
  );
}

/**
 * Normalized 0..1 progress for SVG stroke-dashoffset path drawing.
 */
export function pathDrawProgress(
  frame: number,
  startFrame: number,
  durationInFrames: number
): number {
  return interpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationInFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.dramatic,
    }
  );
}

/**
 * Computes light sweep intensity (0..1) as a beam reaches a target surface.
 */
export function lightSweepIntensity(
  frame: number,
  arrivalStartFrame: number,
  rampFrames = 28
): number {
  return interpolate(
    frame,
    [arrivalStartFrame, arrivalStartFrame + Math.max(1, rampFrames)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: MOTION_EASINGS.decelerate,
    }
  );
}
