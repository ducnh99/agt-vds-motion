import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

export const ImageAssetCategorySchema = z.enum([
  "science",
  "space",
  "history",
  "geography",
  "nature",
  "animals",
  "civilizations",
  "phenomena",
  "general",
]);

export const ImageAssetTypeSchema = z.enum([
  "photograph",
  "scientific-imagery",
  "historical-archive",
  "ai-illustration",
  "digital-painting",
  "texture",
  "map-satellite",
  "transparent-cutout",
]);

export const ImageAssetMetadataSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  category: ImageAssetCategorySchema,
  sourceUrl: z.string().optional(),
  author: z.string().default("unknown"),
  license: z.string().default("unspecified"),
  attribution: z.string().default(""),
  resolution: z.string().min(1), // e.g. "1920x1080"
  fileFormat: z.enum(["png", "webp", "jpg", "jpeg", "svg"]),
  /** Path relative to public/ (e.g. "images/sunlight-to-earth-v3/scene1-sun-establishing.png") */
  localFilePath: z.string().min(1),
  usageRestrictions: z.string().default("None — verify commercial terms per source"),
  assetType: ImageAssetTypeSchema,
  isAiGenerated: z.boolean().default(false),
  dateRetrieved: z.string().min(1),
});

export type ImageAssetMetadata = z.infer<typeof ImageAssetMetadataSchema>;

export const ImageAssetCatalogSchema = z.object({
  version: z.string().default("1.0.0"),
  assets: z.array(ImageAssetMetadataSchema).default([]),
});

export type ImageAssetCatalog = z.infer<typeof ImageAssetCatalogSchema>;

const DEFAULT_IMAGE_CATALOG_PATH = path.resolve(
  process.cwd(),
  "public/images/catalog.json"
);

export function loadImageCatalog(
  catalogPath = DEFAULT_IMAGE_CATALOG_PATH
): ImageAssetCatalog {
  if (!fs.existsSync(catalogPath)) {
    return { version: "1.0.0", assets: [] };
  }
  const raw = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));
  return ImageAssetCatalogSchema.parse(raw);
}

export function saveImageCatalog(
  catalog: ImageAssetCatalog,
  catalogPath = DEFAULT_IMAGE_CATALOG_PATH
): void {
  const validated = ImageAssetCatalogSchema.parse(catalog);
  fs.mkdirSync(path.dirname(catalogPath), { recursive: true });
  fs.writeFileSync(catalogPath, JSON.stringify(validated, null, 2) + "\n", "utf-8");
}

export function upsertImageAsset(
  asset: ImageAssetMetadata,
  catalogPath = DEFAULT_IMAGE_CATALOG_PATH
): ImageAssetCatalog {
  const validated = ImageAssetMetadataSchema.parse(asset);
  const catalog = loadImageCatalog(catalogPath);
  const idx = catalog.assets.findIndex((a) => a.id === validated.id);
  if (idx >= 0) {
    catalog.assets[idx] = validated;
  } else {
    catalog.assets.push(validated);
  }
  saveImageCatalog(catalog, catalogPath);
  return catalog;
}

export interface ExternalImageSearchResult {
  source: "nasa" | "wikimedia";
  title: string;
  description: string;
  imageUrl: string;
  sourcePageUrl: string;
  author: string;
  license: string;
}

/**
 * Queries NASA's official public Image and Video Library API (Public Domain / NASA Media Guidelines).
 */
export async function searchNasaImageLibrary(
  query: string,
  limit = 5
): Promise<ExternalImageSearchResult[]> {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`NASA Image API failed with HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    collection?: {
      items?: Array<{
        data?: Array<{
          nasa_id?: string;
          title?: string;
          description?: string;
          center?: string;
        }>;
        links?: Array<{ href?: string; rel?: string }>;
      }>;
    };
  };

  return (json.collection?.items ?? [])
    .slice(0, limit)
    .map((item) => {
      const meta = item.data?.[0];
      const preview = item.links?.find((l) => l.rel === "preview")?.href ?? "";
      return {
        source: "nasa" as const,
        title: meta?.title ?? "NASA Image",
        description: meta?.description ?? "",
        imageUrl: preview,
        sourcePageUrl: meta?.nasa_id
          ? `https://images.nasa.gov/details/${meta.nasa_id}`
          : "https://images.nasa.gov/",
        author: meta?.center ?? "NASA",
        license: "Public Domain (NASA Media Usage Guidelines)",
      };
    })
    .filter((item) => Boolean(item.imageUrl));
}

/**
 * Queries Wikimedia Commons official API for openly licensed images.
 */
export async function searchWikimediaCommons(
  query: string,
  limit = 5
): Promise<ExternalImageSearchResult[]> {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6` +
    `&gsrsearch=${encodeURIComponent(query)}&gsrlimit=${limit}` +
    `&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Wikimedia Commons API failed with HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          title?: string;
          imageinfo?: Array<{
            url?: string;
            descriptionurl?: string;
            extmetadata?: {
              LicenseShortName?: { value?: string };
              Artist?: { value?: string };
              ImageDescription?: { value?: string };
            };
          }>;
        }
      >;
    };
  };

  return Object.values(json.query?.pages ?? [])
    .map((page) => {
      const info = page.imageinfo?.[0];
      const stripHtml = (s?: string) => (s ?? "").replace(/<[^>]+>/g, "").trim();
      return {
        source: "wikimedia" as const,
        title: (page.title ?? "").replace(/^File:/, ""),
        description: stripHtml(info?.extmetadata?.ImageDescription?.value),
        imageUrl: info?.url ?? "",
        sourcePageUrl: info?.descriptionurl ?? "https://commons.wikimedia.org/",
        author: stripHtml(info?.extmetadata?.Artist?.value) || "Wikimedia Contributor",
        license:
          stripHtml(info?.extmetadata?.LicenseShortName?.value) ||
          "Verify Wikimedia License",
      };
    })
    .filter((item) => Boolean(item.imageUrl));
}
