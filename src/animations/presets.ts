import { Easing, interpolate, spring } from "remotion";

export const MOTION_SPRINGS = {
  snappy: { damping: 200, stiffness: 260, mass: 0.8 },
  smooth: { damping: 200, stiffness: 120, mass: 1 },
  gentle: { damping: 180, stiffness: 80, mass: 1.2 },
  pop: { damping: 14, stiffness: 180, mass: 0.8 },
} as const;

export const MOTION_EASINGS = {
  standard: Easing.bezier(0.25, 0.1, 0.25, 1),
  decelerate: Easing.out(Easing.cubic),
  accelerate: Easing.in(Easing.cubic),
  dramatic: Easing.inOut(Easing.cubic),
  linear: Easing.linear,
} as const;

export function clampInterpolate(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing: (t: number) => number = MOTION_EASINGS.decelerate
): number {
  return interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

export function fadeIn(
  frame: number,
  startFrame = 0,
  durationInFrames = 15
): number {
  return clampInterpolate(
    frame,
    [startFrame, startFrame + Math.max(1, durationInFrames)],
    [0, 1],
    MOTION_EASINGS.decelerate
  );
}

export function fadeOut(
  frame: number,
  endFrame: number,
  durationInFrames = 15
): number {
  return clampInterpolate(
    frame,
    [endFrame - Math.max(1, durationInFrames), endFrame],
    [1, 0],
    MOTION_EASINGS.accelerate
  );
}

export function springProgress(
  frame: number,
  fps: number,
  delayFrames = 0,
  preset: keyof typeof MOTION_SPRINGS = "smooth"
): number {
  return spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: MOTION_SPRINGS[preset],
  });
}

export function staggerDelay(index: number, stepFrames = 5): number {
  return Math.max(0, index * stepFrames);
}

/**
 * Deterministic pseudo-random generator (Mulberry32) for particle fields,
 * starfields, and procedural SVG layouts without violating Remotion determinism.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
