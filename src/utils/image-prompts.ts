export interface ImagePromptSpec {
  mainSubject: string;
  environment: string;
  historicalPeriod?: string;
  scientificContext?: string;
  geographicContext?: string;
  composition?: string;
  cameraAngle?: string;
  lighting?: string;
  materials?: string;
  textures?: string;
  colorPalette?: string[];
  levelOfDetail?: "high" | "ultra";
  visualStyle?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1";
  foreground?: string;
  midground?: string;
  background?: string;
  atmosphericEffects?: string;
  referenceImages?: string[];
  negativeConstraints?: string[];
}

export const DEFAULT_DOCUMENTARY_VISUAL_STYLE =
  "Highly detailed cinematic documentary illustration, semi-realistic digital painting, realistic materials, natural lighting, atmospheric depth, accurate proportions, immersive environment, professional scientific visualization, rich environmental details, realistic textures, coherent visual composition, cinematic color grading";

export const DEFAULT_NEGATIVE_CONSTRAINTS: readonly string[] = [
  "simple geometric shapes",
  "minimalist flat vector",
  "childish cartoon",
  "stick figures",
  "generic icons",
  "excessive text",
  "subtitles or numbers baked into image",
  "infographic cards",
  "PowerPoint layout",
  "low-detail objects",
  "inaccurate anatomy",
  "inaccurate geography",
  "inaccurate historical clothing",
  "watermark",
  "blurry textures",
];

export interface BuiltImagePrompt {
  prompt: string;
  negativePrompt: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
}

/**
 * Builds a structured, consistent cinematic documentary image generation prompt
 * with strict no-text and anti-flat-vector negative constraints.
 */
export function buildCinematicImagePrompt(spec: ImagePromptSpec): BuiltImagePrompt {
  const parts: string[] = [
    spec.visualStyle ?? DEFAULT_DOCUMENTARY_VISUAL_STYLE,
    `Main subject: ${spec.mainSubject}`,
    `Environment: ${spec.environment}`,
  ];

  if (spec.scientificContext) parts.push(`Scientific context: ${spec.scientificContext}`);
  if (spec.historicalPeriod) parts.push(`Historical period: ${spec.historicalPeriod}`);
  if (spec.geographicContext) parts.push(`Geographic context: ${spec.geographicContext}`);
  if (spec.composition) parts.push(`Composition: ${spec.composition}`);
  if (spec.cameraAngle) parts.push(`Camera angle: ${spec.cameraAngle}`);
  if (spec.foreground) parts.push(`Foreground: ${spec.foreground}`);
  if (spec.midground) parts.push(`Midground: ${spec.midground}`);
  if (spec.background) parts.push(`Background: ${spec.background}`);
  if (spec.lighting) parts.push(`Lighting: ${spec.lighting}`);
  if (spec.materials) parts.push(`Materials: ${spec.materials}`);
  if (spec.textures) parts.push(`Textures: ${spec.textures}`);
  if (spec.atmosphericEffects) parts.push(`Atmosphere: ${spec.atmosphericEffects}`);
  if (spec.colorPalette?.length) {
    parts.push(`Color palette harmony: ${spec.colorPalette.join(", ")}`);
  }
  parts.push(
    spec.levelOfDetail === "ultra"
      ? "Ultra-high detail, crisp micro-textures, filmic dynamic range"
      : "High detail, crisp realistic textures, cinematic depth"
  );
  parts.push("Strictly no text, no labels, no numbers, no watermarks inside the image.");

  const mergedNegatives = Array.from(
    new Set([...DEFAULT_NEGATIVE_CONSTRAINTS, ...(spec.negativeConstraints ?? [])])
  );

  return {
    prompt: parts.join(". "),
    negativePrompt: mergedNegatives.join(", "),
    aspectRatio: spec.aspectRatio ?? "16:9",
  };
}
