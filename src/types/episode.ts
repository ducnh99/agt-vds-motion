import { z } from "zod";

export const EpisodeCategorySchema = z.enum([
  "science",
  "space",
  "history",
  "geography",
  "nature",
  "phenomena",
  "general",
]);

export const AspectRatioSchema = z.enum(["landscape", "portrait", "square"]);

export const ThemeKeySchema = z.enum([
  "default",
  "space",
  "science",
  "history",
  "geography",
  "nature",
]);

export const ClaimClassificationSchema = z.enum([
  "verified_fact",
  "hypothesis_or_theory",
  "unverified_or_disputed",
]);

export const ReferenceSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  source: z.string().min(1),
  url: z.string().url().optional(),
  accessedAt: z.string().min(1),
  reliability: z.enum(["primary", "authoritative", "secondary"]),
});

export const ResearchFactSchema = z.object({
  claim: z.string().min(1),
  classification: ClaimClassificationSchema,
  unit: z.string().optional(),
  value: z.union([z.string(), z.number()]).optional(),
  referenceIds: z.array(z.string()).default([]),
});

export const ResearchSchema = z.object({
  summary: z.string().min(1),
  keyFacts: z.array(ResearchFactSchema).min(1),
  hypotheses: z.array(z.string()).default([]),
  misconceptions: z.array(z.string()).default([]),
  scaleDisclaimer: z.string().optional(),
});

export const ScriptSegmentSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  narration: z.string().min(1),
  estimatedDurationSec: z.number().positive(),
  keywords: z.array(z.string()).default([]),
  visualCue: z.string().min(1),
});

export const ScriptSchema = z.object({
  hook: z.string().min(1),
  segments: z.array(ScriptSegmentSchema).min(1),
  fullNarration: z.string().min(1),
  wordCount: z.number().int().nonnegative(),
});

export const CameraConfigSchema = z.object({
  type: z.enum([
    "static",
    "zoom-in",
    "zoom-out",
    "pan-left",
    "pan-right",
    "pan-up",
    "pan-down",
  ]),
  fromScale: z.number().positive().default(1),
  toScale: z.number().positive().default(1),
  fromX: z.number().default(0),
  toX: z.number().default(0),
  fromY: z.number().default(0),
  toY: z.number().default(0),
});

export const TransitionConfigSchema = z.object({
  type: z.enum([
    "cut",
    "fade",
    "cross-dissolve",
    "soft-dissolve",
    "match-cut",
    "slide-left",
    "slide-right",
    "slide-up",
    "wipe-right",
    "zoom",
  ]),
  durationInFrames: z.number().int().nonnegative().default(30),
});

export const PacingModeSchema = z.enum(["slow", "balanced", "fast"]);

export const PacingConfigSchema = z.object({
  mode: PacingModeSchema.default("slow"),
  preferredSceneDuration: z.tuple([z.number().positive(), z.number().positive()]).default([10, 15]),
  preferredShotDuration: z.tuple([z.number().positive(), z.number().positive()]).default([5, 8]),
  minimumShotDuration: z.number().positive().default(4),
  allowExtendedShots: z.boolean().default(true),
  transitionDuration: z.tuple([z.number().nonnegative(), z.number().nonnegative()]).default([0.8, 1.2]),
  cameraMotion: z.enum(["gentle", "moderate", "dynamic"]).default("gentle"),
  audioContinuity: z.boolean().default(true),
});

export const AnimationConfigSchema = z.object({
  preset: z.enum(["snappy", "smooth", "gentle", "pop"]).default("smooth"),
  staggerFrames: z.number().int().nonnegative().default(5),
  params: z.record(z.string(), z.unknown()).optional(),
});

export const VisualSceneTypeSchema = z.enum([
  "REAL_MEDIA",
  "ANIMATED_EXPLANATION",
  "HYBRID",
  "IMMERSIVE_3D",
]);

export const ExplanatoryAnimationSchema = z.object({
  category: z.enum([
    "geographic",
    "geological",
    "biological",
    "environmental",
    "cross-section",
    "time-based",
    "scientific",
  ]),
  component: z.string().min(1),
  description: z.string().min(1),
  durationSec: z.number().positive(),
});

export const SceneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  sceneType: VisualSceneTypeSchema.optional(),
  explanatoryAnimation: ExplanatoryAnimationSchema.optional(),
  startFrame: z.number().int().nonnegative(),
  durationInFrames: z.number().int().positive(),
  narration: z.string(),
  visualDescription: z.string().min(1),
  components: z.array(z.string()).default([]),
  animation: AnimationConfigSchema,
  camera: CameraConfigSchema,
  transition: TransitionConfigSchema,
  assets: z.array(z.string()).default([]),
});

export const StoryboardItemSchema = z.object({
  sceneId: z.string().min(1),
  beatSummary: z.string().min(1),
  layoutNotes: z.string().min(1),
  motionNotes: z.string().min(1),
  narrativePurpose: z.string().optional(),
  visualStorytellingObjective: z.string().optional(),
  mainSubject: z.string().optional(),
  environment: z.string().optional(),
  foreground: z.string().optional(),
  midground: z.string().optional(),
  background: z.string().optional(),
  visualMetaphor: z.string().optional(),
  cameraShot: z
    .enum([
      "establishing",
      "wide",
      "medium",
      "close-up",
      "top-down",
      "tracking",
    ])
    .optional(),
  cameraMovement: z.string().optional(),
  objectAnimation: z.string().optional(),
  secondaryAnimation: z.string().optional(),
  lighting: z.string().optional(),
  colorPalette: z.array(z.string()).optional(),
  onScreenText: z.array(z.string()).optional(),
  requiredImageAssets: z.array(z.string()).optional(),
  imageGenerationPrompts: z.array(z.string()).optional(),
  assetReferences: z.array(z.string()).optional(),
  subtitleSafeArea: z.string().optional(),
  transition: z.string().optional(),
  audioTiming: z.string().optional(),
  requiredAssets: z.array(z.string()).optional(),
  scientificAccuracyNotes: z.string().optional(),
  historicalAccuracyNotes: z.string().optional(),
  geographicAccuracyNotes: z.string().optional(),
});

export const NarrationTrackSchema = z.object({
  language: z.string().default("vi-VN"),
  speakingRate: z.number().positive().default(1.0),
  provider: z.string().default("none"),
  audioFile: z.string().optional(),
  segments: z
    .array(
      z.object({
        sceneId: z.string().min(1),
        text: z.string().min(1),
        normalizedText: z.string().optional(),
        startFrame: z.number().int().nonnegative(),
        durationInFrames: z.number().int().positive(),
      })
    )
    .default([]),
});

export const AudioTrackConfigSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["voiceover", "bgm", "sfx"]),
  src: z.string().optional(),
  startFrame: z.number().int().nonnegative().default(0),
  durationInFrames: z.number().int().positive().optional(),
  volume: z.number().min(0).max(1.5).default(1),
  fadeInFrames: z.number().int().nonnegative().default(0),
  fadeOutFrames: z.number().int().nonnegative().default(0),
  loop: z.boolean().default(false),
  license: z.string().optional(),
});

export const SubtitleWordTimingSchema = z.object({
  word: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
});

export const SubtitleCueSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  text: z.string().min(1),
  highlights: z.array(z.string()).default([]),
  precision: z.enum(["word", "sentence", "estimated"]).optional(),
  words: z.array(SubtitleWordTimingSchema).optional(),
});

export const AssetItemSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["svg", "image", "audio", "map", "font", "data"]),
  path: z.string().min(1),
  license: z.string().min(1),
  attribution: z.string().optional(),
});

export const SubtitleDisplayModeSchema = z.enum([
  "none",
  "minimal",
  "standard",
  "keyword",
]);

export const RenderConfigSchema = z.object({
  compositionId: z.string().min(1),
  outputFile: z.string().min(1),
  codec: z.enum(["h264", "h265", "vp8", "vp9", "prores"]).default("h264"),
  audioCodec: z.enum(["aac", "mp3", "opus", "pcm-16"]).default("aac"),
  theme: ThemeKeySchema.default("space"),
  background: z.string().optional(),
  enableSubtitles: z.boolean().default(true),
  burnInSubtitles: z.boolean().default(true),
  exportSRT: z.boolean().default(true),
  exportSubtitleJSON: z.boolean().default(true),
  subtitleMode: SubtitleDisplayModeSchema.default("minimal"),
  enableAudio: z.boolean().default(false),
});

export const OutputProfileItemSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive().default(30),
  aspectRatio: z.string().min(1),
  platform: z.string().optional(),
  compositionId: z.string().optional(),
  outputFile: z.string().optional(),
  safeArea: z
    .object({
      top: z.number().int().nonnegative(),
      bottom: z.number().int().nonnegative(),
      left: z.number().int().nonnegative(),
      right: z.number().int().nonnegative(),
    })
    .optional(),
});

export const OutputProfilesSchema = z.object({
  landscape: OutputProfileItemSchema.optional(),
  portrait: OutputProfileItemSchema.optional(),
  square: OutputProfileItemSchema.optional(),
});

export const EpisodeSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    category: EpisodeCategorySchema,
    language: z.string().default("vi"),
    aspectRatio: AspectRatioSchema.default("landscape"),
    fps: z.number().int().positive().default(30),
    durationInFrames: z.number().int().positive(),
    research: ResearchSchema,
    references: z.array(ReferenceSchema).min(1),
    script: ScriptSchema,
    storyboard: z.array(StoryboardItemSchema).min(1),
    scenes: z.array(SceneSchema).min(1),
    narration: NarrationTrackSchema,
    audio: z.array(AudioTrackConfigSchema).default([]),
    subtitles: z.array(SubtitleCueSchema).default([]),
    assets: z.array(AssetItemSchema).default([]),
    pacing: PacingConfigSchema.optional(),
    outputProfiles: OutputProfilesSchema.optional(),
    renderConfig: RenderConfigSchema,
  })
  .superRefine((episode, ctx) => {
    for (let i = 0; i < episode.subtitles.length; i++) {
      const cue = episode.subtitles[i];
      if (cue.endFrame <= cue.startFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["subtitles", i, "endFrame"],
          message: `Subtitle "${cue.id}" endFrame must be greater than startFrame.`,
        });
      }
      if (i > 0 && cue.startFrame < episode.subtitles[i - 1].endFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["subtitles", i, "startFrame"],
          message: `Subtitle "${cue.id}" overlaps with previous subtitle "${episode.subtitles[i - 1].id}".`,
        });
      }
    }
  });

export type Episode = z.infer<typeof EpisodeSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type SubtitleCue = z.infer<typeof SubtitleCueSchema>;
export type AudioTrackConfig = z.infer<typeof AudioTrackConfigSchema>;
export type CameraConfig = z.infer<typeof CameraConfigSchema>;
export type TransitionConfig = z.infer<typeof TransitionConfigSchema>;
export type Reference = z.infer<typeof ReferenceSchema>;
