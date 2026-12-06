import fs from "node:fs";
import path from "node:path";
import { buildCinematicImagePrompt, type ImagePromptSpec } from "./image-prompts";

export interface ImageGenerationRequest {
  id: string;
  spec: ImagePromptSpec;
  outputPath: string;
  sourceImagePath?: string;
}

export interface ImageGenerationResult {
  provider: string;
  outputPath: string;
  prompt: string;
  negativePrompt: string;
  isAiGenerated: boolean;
  existsOnDisk: boolean;
}

export interface ImageGenerationProvider {
  readonly name: string;
  generate(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}

/**
 * AntigravityImageProvider integrates with Antigravity's authorized built-in
 * `image-generator` subagent workflow: verifies generated local assets and
 * emits structured prompts when invoking the subagent.
 */
export class AntigravityImageProvider implements ImageGenerationProvider {
  public readonly name = "antigravity-image";

  async generate(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const built = buildCinematicImagePrompt(request.spec);
    const resolved = path.resolve(request.outputPath);
    const existsOnDisk = fs.existsSync(resolved);

    return {
      provider: this.name,
      outputPath: resolved,
      prompt: built.prompt,
      negativePrompt: built.negativePrompt,
      isAiGenerated: true,
      existsOnDisk,
    };
  }
}

/**
 * ManualImageProvider imports an existing verified local image into the project
 * without invoking any external paid API.
 */
export class ManualImageProvider implements ImageGenerationProvider {
  public readonly name = "manual-image";

  async generate(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
    const built = buildCinematicImagePrompt(request.spec);
    const source = path.resolve(request.sourceImagePath ?? request.outputPath);
    if (!fs.existsSync(source)) {
      throw new Error(`ManualImageProvider: image not found at ${source}`);
    }
    const target = path.resolve(request.outputPath);
    if (source !== target) {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(source, target);
    }

    return {
      provider: this.name,
      outputPath: target,
      prompt: built.prompt,
      negativePrompt: built.negativePrompt,
      isAiGenerated: false,
      existsOnDisk: true,
    };
  }
}

class UnconfiguredImageProvider implements ImageGenerationProvider {
  public readonly name: string;
  constructor(name: string) {
    this.name = name;
  }
  async generate(): Promise<ImageGenerationResult> {
    throw new Error(
      `Image provider "${this.name}" is a future integration stub and is not enabled. Use "antigravity-image" or "manual-image" instead.`
    );
  }
}

export class GeminiImageProvider extends UnconfiguredImageProvider {
  constructor() {
    super("gemini-image");
  }
}
export class ImagenProvider extends UnconfiguredImageProvider {
  constructor() {
    super("imagen");
  }
}
export class OpenAIImageProvider extends UnconfiguredImageProvider {
  constructor() {
    super("openai-image");
  }
}
export class StableDiffusionProvider extends UnconfiguredImageProvider {
  constructor() {
    super("stable-diffusion");
  }
}
export class FluxProvider extends UnconfiguredImageProvider {
  constructor() {
    super("flux");
  }
}
export class ComfyUIProvider extends UnconfiguredImageProvider {
  constructor() {
    super("comfyui");
  }
}

export type SupportedImageProviderName =
  | "antigravity-image"
  | "manual-image"
  | "gemini-image"
  | "imagen"
  | "openai-image"
  | "stable-diffusion"
  | "flux"
  | "comfyui";

export function createImageGenerationProvider(
  name: SupportedImageProviderName
): ImageGenerationProvider {
  switch (name) {
    case "antigravity-image":
      return new AntigravityImageProvider();
    case "manual-image":
      return new ManualImageProvider();
    case "gemini-image":
      return new GeminiImageProvider();
    case "imagen":
      return new ImagenProvider();
    case "openai-image":
      return new OpenAIImageProvider();
    case "stable-diffusion":
      return new StableDiffusionProvider();
    case "flux":
      return new FluxProvider();
    case "comfyui":
      return new ComfyUIProvider();
  }
}
