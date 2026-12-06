import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const AudioAssetCategorySchema = z.enum([
  "Ambient",
  "Documentary",
  "Science",
  "Space",
  "History",
  "Geography",
  "Nature",
  "Mystery",
  "Transition",
  "Impact",
  "Whoosh",
]);

export type AudioAssetCategory = z.infer<typeof AudioAssetCategorySchema>;

export const AudioAssetMetadataSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: AudioAssetCategorySchema,
  /** Path relative to public/ (e.g. "audio/music/cosmos-ambient.mp3") */
  filePath: z.string().min(1),
  sourceUrl: z.string().url().optional(),
  license: z.string().min(1),
  attribution: z.string().default(""),
  durationSec: z.number().positive(),
});

export type AudioAssetMetadata = z.infer<typeof AudioAssetMetadataSchema>;

export const AudioAssetCatalogSchema = z.object({
  version: z.string().default("1.0.0"),
  assets: z.array(AudioAssetMetadataSchema).default([]),
});

export type AudioAssetCatalog = z.infer<typeof AudioAssetCatalogSchema>;

const DEFAULT_CATALOG_PATH = path.resolve(
  process.cwd(),
  "public/audio/catalog.json"
);

/**
 * Loads and validates the project's music & SFX asset catalog.
 * Gracefully returns an empty catalog if the file does not exist.
 */
export function loadAudioCatalog(
  catalogPath = DEFAULT_CATALOG_PATH
): AudioAssetCatalog {
  if (!fs.existsSync(catalogPath)) {
    return { version: "1.0.0", assets: [] };
  }
  const raw = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));
  return AudioAssetCatalogSchema.parse(raw);
}

export function filterAudioAssetsByCategory(
  catalog: AudioAssetCatalog,
  category: AudioAssetCategory
): AudioAssetMetadata[] {
  return catalog.assets.filter((asset) => asset.category === category);
}

/**
 * Resolves an optional audio asset by ID only if its file actually exists
 * inside public/. Videos continue working normally if no music/SFX is present.
 */
export function resolveOptionalAudioAsset(
  assetId: string,
  catalogPath = DEFAULT_CATALOG_PATH
): AudioAssetMetadata | undefined {
  const catalog = loadAudioCatalog(catalogPath);
  const found = catalog.assets.find((item) => item.id === assetId);
  if (!found) {
    return undefined;
  }
  const fullPath = path.resolve(process.cwd(), "public", found.filePath);
  return fs.existsSync(fullPath) ? found : undefined;
}
