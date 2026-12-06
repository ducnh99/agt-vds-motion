import type { z } from "zod";
import type { PacingConfigSchema, PacingModeSchema } from "../types/episode";

export type PacingMode = z.infer<typeof PacingModeSchema>;
export type PacingConfig = z.infer<typeof PacingConfigSchema>;

/**
 * Configurable Documentary Pacing Presets (durations in seconds).
 * Default for Nature & Geography Discovery series: "slow".
 */
export const PACING_PRESETS: Record<PacingMode, PacingConfig> = {
  slow: {
    mode: "slow",
    preferredSceneDuration: [10, 15],
    preferredShotDuration: [5, 8],
    minimumShotDuration: 4,
    allowExtendedShots: true,
    transitionDuration: [0.8, 1.2],
    cameraMotion: "gentle",
    audioContinuity: true,
  },
  balanced: {
    mode: "balanced",
    preferredSceneDuration: [7, 11],
    preferredShotDuration: [3.5, 6],
    minimumShotDuration: 3,
    allowExtendedShots: true,
    transitionDuration: [0.6, 1.0],
    cameraMotion: "moderate",
    audioContinuity: true,
  },
  fast: {
    mode: "fast",
    preferredSceneDuration: [4, 7],
    preferredShotDuration: [2, 3.5],
    minimumShotDuration: 1.5,
    allowExtendedShots: false,
    transitionDuration: [0.3, 0.5],
    cameraMotion: "dynamic",
    audioContinuity: true,
  },
};

export const DEFAULT_DOCUMENTARY_PACING: PacingConfig = PACING_PRESETS.slow;
