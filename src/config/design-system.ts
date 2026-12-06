import type { AspectRatioKey, ThemeKey } from "./video";

export interface ThemePalette {
  name: string;
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  secondary: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
}

export const COLOR_PALETTES: Record<ThemeKey, ThemePalette> = {
  default: {
    name: "Modern Educational",
    background: "#0B1221",
    backgroundSecondary: "#13203B",
    surface: "#182848",
    surfaceElevated: "#21365F",
    primary: "#38BDF8",
    secondary: "#818CF8",
    accent: "#F59E0B",
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    border: "rgba(148, 163, 184, 0.24)",
    success: "#34D399",
    warning: "#FBBF24",
    danger: "#F87171",
  },
  space: {
    name: "Deep Cosmos",
    background: "#060918",
    backgroundSecondary: "#0F1736",
    surface: "#152048",
    surfaceElevated: "#1F2D63",
    primary: "#60A5FA",
    secondary: "#A78BFA",
    accent: "#FBBF24",
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    border: "rgba(148, 163, 184, 0.22)",
    success: "#34D399",
    warning: "#FB923C",
    danger: "#F87171",
  },
  science: {
    name: "Clean Laboratory",
    background: "#0A192F",
    backgroundSecondary: "#112240",
    surface: "#1B3358",
    surfaceElevated: "#244370",
    primary: "#2DD4BF",
    secondary: "#38BDF8",
    accent: "#FB7185",
    textPrimary: "#F1F5F9",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    border: "rgba(45, 212, 191, 0.25)",
    success: "#4ADE80",
    warning: "#FACC15",
    danger: "#F87171",
  },
  history: {
    name: "Archival Chronicle",
    background: "#1A1412",
    backgroundSecondary: "#2A201C",
    surface: "#382B24",
    surfaceElevated: "#4A3A31",
    primary: "#EAB308",
    secondary: "#D97706",
    accent: "#EF4444",
    textPrimary: "#FAF5EE",
    textSecondary: "#E7DDD0",
    textMuted: "#B8A99A",
    border: "rgba(234, 179, 8, 0.25)",
    success: "#84CC16",
    warning: "#F59E0B",
    danger: "#DC2626",
  },
  geography: {
    name: "Cartographic Atlas",
    background: "#0B1D2A",
    backgroundSecondary: "#112D40",
    surface: "#173D56",
    surfaceElevated: "#1F4E6E",
    primary: "#34D399",
    secondary: "#38BDF8",
    accent: "#F97316",
    textPrimary: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
    border: "rgba(56, 189, 248, 0.25)",
    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
  },
  nature: {
    name: "Living Biosphere",
    background: "#0A1F17",
    backgroundSecondary: "#123326",
    surface: "#1A4735",
    surfaceElevated: "#245C46",
    primary: "#4ADE80",
    secondary: "#2DD4BF",
    accent: "#FACC15",
    textPrimary: "#F0FDF4",
    textSecondary: "#D1FAE5",
    textMuted: "#86EFAC",
    border: "rgba(74, 222, 128, 0.25)",
    success: "#22C55E",
    warning: "#EAB308",
    danger: "#F87171",
  },
};

export const TYPOGRAPHY = {
  fontFamily: {
    heading:
      '"Be Vietnam Pro", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    body: '"Be Vietnam Pro", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", "Cascadia Code", "Consolas", monospace',
  },
  scale: {
    display: 76,
    h1: 56,
    h2: 40,
    h3: 30,
    body: 24,
    caption: 18,
    micro: 15,
  },
  lineHeight: {
    tight: 1.15,
    normal: 1.35,
    relaxed: 1.55,
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
} as const;

export const SPACING = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 40,
  xl: 64,
  xxl: 96,
} as const;

export interface SafeAreaSpec {
  top: number;
  right: number;
  bottom: number;
  left: number;
  subtitleBottom: number;
}

export const SAFE_AREAS: Record<AspectRatioKey, SafeAreaSpec> = {
  landscape: {
    top: 72,
    right: 96,
    bottom: 84,
    left: 96,
    subtitleBottom: 56,
  },
  portrait: {
    top: 220,
    right: 64,
    bottom: 320,
    left: 64,
    subtitleBottom: 240,
  },
  square: {
    top: 64,
    right: 64,
    bottom: 96,
    left: 64,
    subtitleBottom: 56,
  },
};

export const ILLUSTRATION_STYLE = {
  strokeWidth: {
    thin: 1.5,
    regular: 2.5,
    bold: 4,
  },
  cornerRadius: {
    sm: 8,
    md: 16,
    lg: 24,
    pill: 9999,
  },
  shadow: {
    soft: "0 12px 32px rgba(0, 0, 0, 0.35)",
    glow: (color: string) => `0 0 28px ${color}66`,
  },
} as const;

export const BACKGROUND_STYLES = {
  radialGlow: (centerColor: string, edgeColor: string) =>
    `radial-gradient(circle at 50% 45%, ${centerColor} 0%, ${edgeColor} 78%)`,
  linearHorizon: (topColor: string, bottomColor: string) =>
    `linear-gradient(180deg, ${topColor} 0%, ${bottomColor} 100%)`,
} as const;

export type SubtitleDisplayMode = "none" | "minimal" | "standard" | "keyword";

export const DOCUMENTARY_ART_DIRECTION = {
  style: "animated-educational-documentary",
  visualFirstBudget: {
    visualsAndAnimationPercent: 85,
    metricsAndLabelsPercent: 10,
    minimalTitlesPercent: 5,
  },
  lighting: {
    solarKey: "#FDE047",
    solarWarmGlow: "rgba(251, 146, 60, 0.45)",
    atmosphereRim: "#38BDF8",
    deepSpaceShadow: "#030712",
    cinematicVignette:
      "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 56%, rgba(2,6,23,0.68) 100%)",
  },
  depthLayers: {
    farBackground: 0.15,
    background: 0.35,
    midground: 0.7,
    subject: 1.0,
    foreground: 1.35,
  },
} as const;

export const SUBTITLE_STYLES = {
  defaultMode: "minimal" as SubtitleDisplayMode,
  maxWidthPercent: 76,
  fontSize: {
    landscape: 32,
    portrait: 36,
    square: 30,
  },
  minimalFontSize: {
    landscape: 26,
    portrait: 30,
    square: 25,
  },
  paddingX: 24,
  paddingY: 10,
  borderRadius: 12,
  backgroundColor: "rgba(4, 8, 22, 0.72)",
  minimalBackgroundColor: "rgba(4, 8, 22, 0.48)",
  textColor: "#F8FAFC",
  highlightColor: "#FBBF24",
} as const;

export const CAMERA_PRESETS = {
  subtleZoomIn: { fromScale: 1, toScale: 1.08 },
  dramaticZoomIn: { fromScale: 1, toScale: 1.24 },
  pullBack: { fromScale: 1.18, toScale: 1 },
  panLeftToRight: { fromX: -48, toX: 48, fromY: 0, toY: 0 },
  panRightToLeft: { fromX: 48, toX: -48, fromY: 0, toY: 0 },
  panUp: { fromX: 0, toX: 0, fromY: 36, toY: -36 },
} as const;

export const TRANSITION_PRESETS = {
  fastFade: { type: "fade" as const, durationInFrames: 12 },
  smoothFade: { type: "fade" as const, durationInFrames: 20 },
  slideLeft: { type: "slide-left" as const, durationInFrames: 18 },
  slideUp: { type: "slide-up" as const, durationInFrames: 18 },
  wipeRight: { type: "wipe-right" as const, durationInFrames: 18 },
  zoomBlur: { type: "zoom" as const, durationInFrames: 16 },
} as const;

export function getThemePalette(theme: ThemeKey = "default"): ThemePalette {
  return COLOR_PALETTES[theme] ?? COLOR_PALETTES.default;
}
