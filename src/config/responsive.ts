import { useVideoConfig } from "remotion";

export type VideoOrientation = "landscape" | "portrait" | "square";

export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface ResponsiveLayoutInfo {
  width: number;
  height: number;
  aspectRatio: number;
  orientation: VideoOrientation;
  isPortrait: boolean;
  isLandscape: boolean;
  isSquare: boolean;
  safeArea: SafeAreaInsets;
}

/**
 * Conservative Social Media Safe Area presets (in pixels at native resolution).
 * Portrait 1080x1920 accounts for TikTok / YouTube Shorts / Facebook Reels UI:
 * - Top 180px: status bar, search, following/for-you tabs
 * - Bottom 420px: account name, post caption, audio bar, navigation bar
 * - Right 180px: avatar, like, comment, bookmark, share buttons
 * - Left 90px: comfortable reading margin
 */
export const SAFE_AREA_PRESETS: Record<VideoOrientation, SafeAreaInsets> = {
  landscape: { top: 48, bottom: 88, left: 72, right: 72 },
  portrait: { top: 180, bottom: 420, left: 90, right: 180 },
  square: { top: 64, bottom: 120, left: 64, right: 64 },
};

export function getOrientation(width: number, height: number): VideoOrientation {
  if (height > width * 1.1) return "portrait";
  if (width > height * 1.1) return "landscape";
  return "square";
}

/**
 * Responsive layout hook powered by Remotion's useVideoConfig().
 * Allows every scene and explanatory animation component to adapt seamlessly
 * across 16:9 (1920x1080), 9:16 (1080x1920), and 1:1 (1080x1080).
 */
export function useResponsiveLayout(): ResponsiveLayoutInfo {
  const { width, height } = useVideoConfig();
  const orientation = getOrientation(width, height);
  return {
    width,
    height,
    aspectRatio: width / Math.max(1, height),
    orientation,
    isPortrait: orientation === "portrait",
    isLandscape: orientation === "landscape",
    isSquare: orientation === "square",
    safeArea: SAFE_AREA_PRESETS[orientation],
  };
}
