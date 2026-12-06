import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export interface CommonsCandidate {
  title: string;
  url: string;
  thumbUrl?: string;
  width: number;
  height: number;
  author: string;
  license: string;
  descriptionUrl: string;
  description: string;
  bucket: string;
  source: "wikimedia" | "openverse";
}

const ALLOWED_LICENSES = [
  "public domain",
  "pd",
  "cc0",
  "cc-by-4.0",
  "cc by 4.0",
  "cc-by-3.0",
  "cc by 3.0",
  "cc-by-2.5",
  "cc by 2.5",
  "cc-by-2.0",
  "cc by 2.0",
  "cc-by-sa-4.0",
  "cc by-sa 4.0",
  "cc-by-sa-3.0",
  "cc by-sa 3.0",
  "cc-by-sa-2.5",
  "cc by-sa 2.5",
  "cc-by-sa-2.0",
  "cc by-sa 2.0",
  "nasa",
];

const EXCLUDE_KEYWORDS = [
  "gran canaria",
  "tenerife",
  "canary",
  "botanical garden",
  "botanic garden",
  "jardin botanico",
  "jardín botánico",
  "botanischer garten",
  "kew garden",
  "greenhouse",
  "herbarium",
  "museum",
  "zoo",
  "stamp",
  "flag",
  "coat of arms",
  "logo",
  "portrait",
  "selfie",
  "caricature",
  "drawing",
  "painting",
];

function isCommercialSafeLicense(lic: string): boolean {
  const lower = lic.toLowerCase();
  if (lower.includes("nc") || lower.includes("nd") || lower.includes("non-commercial") || lower.includes("fair use")) {
    return false;
  }
  return ALLOWED_LICENSES.some((a) => lower.includes(a));
}

function stripHtml(str: string): string {
  return str.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function curlJson(url: string): unknown | null {
  const res = spawnSync(
    "curl.exe",
    [
      "-4",
      "-s",
      "-L",
      "--max-time",
      "20",
      "-A",
      "VDSMotionStudio/1.0 (https://github.com/vds-motion-studio; educational-documentary)",
      url,
    ],
    { encoding: "utf-8", windowsHide: true, maxBuffer: 25 * 1024 * 1024 }
  );
  if (res.status !== 0 || !res.stdout) return null;
  try {
    return JSON.parse(res.stdout);
  } catch {
    return null;
  }
}

function searchCommons(query: string, bucket: string, limit = 20): CommonsCandidate[] {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: String(limit),
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: "1920",
  });

  const data = curlJson(`https://commons.wikimedia.org/w/api.php?${params.toString()}`) as {
    query?: {
      pages?: Record<
        string,
        {
          title: string;
          imageinfo?: Array<{
            url: string;
            thumburl?: string;
            width: number;
            height: number;
            descriptionurl: string;
            extmetadata?: Record<string, { value?: string }>;
          }>;
        }
      >;
    };
  } | null;

  if (!data) return [];

  const pages = Object.values(data.query?.pages ?? {});
  const results: CommonsCandidate[] = [];

  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    if (info.width < 1200 || info.height < 720) continue;
    if (info.width / info.height < 1.15) continue;

    const ext = info.extmetadata ?? {};
    const license = stripHtml(ext.LicenseShortName?.value ?? "");
    if (!isCommercialSafeLicense(license)) continue;

    const author = stripHtml(ext.Artist?.value ?? ext.Credit?.value ?? "Wikimedia Commons Contributor");
    const desc = stripHtml(ext.ImageDescription?.value ?? p.title);
    const combinedText = `${p.title} ${desc}`.toLowerCase();

    const titleLower = p.title.toLowerCase();
    if (titleLower.endsWith(".svg") || titleLower.endsWith(".tif") || titleLower.endsWith(".tiff") || titleLower.endsWith(".gif")) {
      continue;
    }
    if (EXCLUDE_KEYWORDS.some((kw) => combinedText.includes(kw))) {
      continue;
    }
    if (bucket !== "satellite" && (titleLower.includes("map") || titleLower.includes("chart"))) {
      continue;
    }

    results.push({
      title: p.title,
      url: info.url,
      thumbUrl: info.thumburl,
      width: info.width,
      height: info.height,
      author,
      license,
      descriptionUrl: info.descriptionurl,
      description: desc.slice(0, 260),
      bucket,
      source: "wikimedia",
    });
  }

  return results;
}

const BUCKETS: Array<{ bucket: string; queries: string[]; targetCount: number }> = [
  { bucket: "satellite", queries: ["Socotra NASA", "Socotra ISS", "Socotra MODIS"], targetCount: 3 },
  { bucket: "dragon_tree_wide", queries: ["Dracaena cinnabari Socotra", "Dragon blood tree Socotra"], targetCount: 6 },
  { bucket: "dragon_tree_detail", queries: ["Dracaena cinnabari canopy", "Dracaena cinnabari resin", "Dracaena cinnabari trunk", "Dragon blood resin"], targetCount: 5 },
  { bucket: "desert_rose", queries: ["Adenium socotranum", "Adenium obesum Socotra", "Socotra bottle tree"], targetCount: 5 },
  { bucket: "dixam", queries: ["Dixam Socotra", "Firmihin Socotra", "Wadi Dirhur Socotra", "Homhil Socotra"], targetCount: 5 },
  { bucket: "hajhir", queries: ["Hajhir Socotra", "Haggeher Socotra", "Socotra mountains", "Socotra valley"], targetCount: 5 },
  { bucket: "hoq_cave", queries: ["Hoq cave Socotra", "Socotra cave"], targetCount: 4 },
  { bucket: "arher_dunes", queries: ["Arher Socotra", "Socotra sand dunes", "Zahaq Socotra"], targetCount: 5 },
  { bucket: "detwah_coast", queries: ["Detwah Socotra", "Qalansiyah Socotra", "Shoab Socotra", "Socotra beach"], targetCount: 6 },
  { bucket: "wildlife_endemic", queries: ["Socotra bird", "Chamaeleo monachus", "Dendrosicyos socotranus", "Socotra lizard crab", "Onychognathus frater"], targetCount: 5 },
];

function main(): void {
  const outMetaPath = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/commons-candidates.json");
  fs.mkdirSync(path.dirname(outMetaPath), { recursive: true });

  const seenTitles = new Set<string>();
  const allCandidates: CommonsCandidate[] = [];

  for (const b of BUCKETS) {
    const bucketItems: CommonsCandidate[] = [];
    for (const q of b.queries) {
      const found = searchCommons(q, b.bucket, 20);
      for (const item of found) {
        if (seenTitles.has(item.title)) continue;
        seenTitles.add(item.title);
        bucketItems.push(item);
      }
    }
    bucketItems.sort((a, c) => c.width * c.height - a.width * a.height);
    const selected = bucketItems.slice(0, b.targetCount + 3);
    console.log(`[${b.bucket}] found ${bucketItems.length}, kept ${selected.length}`);
    allCandidates.push(...selected);
  }

  fs.writeFileSync(outMetaPath, JSON.stringify(allCandidates, null, 2), "utf-8");
  console.log(`\nTotal verified Wikimedia Commons candidates: ${allCandidates.length} -> ${outMetaPath}`);
}

main();
