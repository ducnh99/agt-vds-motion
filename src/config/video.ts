export type AspectRatioKey = "landscape" | "portrait" | "square";

export interface ResolutionSpec {
  width: number;
  height: number;
  aspectRatioLabel: "16:9" | "9:16" | "1:1";
}

export const VIDEO_RESOLUTIONS: Record<AspectRatioKey, ResolutionSpec> = {
  landscape: {
    width: 1920,
    height: 1080,
    aspectRatioLabel: "16:9",
  },
  portrait: {
    width: 1080,
    height: 1920,
    aspectRatioLabel: "9:16",
  },
  square: {
    width: 1080,
    height: 1080,
    aspectRatioLabel: "1:1",
  },
};

export const DEFAULT_VIDEO_CONFIG = {
  aspectRatio: "landscape" as AspectRatioKey,
  fps: 30,
  videoCodec: "h264" as const,
  audioCodec: "aac" as const,
  outputFormat: "mp4" as const,
  pixelFormat: "yuv420p" as const,
  language: "vi",
  theme: "space" as const,
};

export interface VideoRuntimeConfig {
  resolution: AspectRatioKey;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  background: string;
  theme: ThemeKey;
  language: string;
  voiceOverEnabled: boolean;
  subtitlesEnabled: boolean;
  backgroundMusicEnabled: boolean;
}

export type ThemeKey =
  | "default"
  | "space"
  | "science"
  | "history"
  | "geography"
  | "nature";

export function getResolution(aspectRatio: AspectRatioKey): ResolutionSpec {
  return VIDEO_RESOLUTIONS[aspectRatio];
}

export function secondsToFrames(seconds: number, fps = DEFAULT_VIDEO_CONFIG.fps): number {
  return Math.max(1, Math.round(seconds * fps));
}

export function framesToSeconds(frames: number, fps = DEFAULT_VIDEO_CONFIG.fps): number {
  return frames / fps;
}
