import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

interface Candidate {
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
}

const ALLOWED = [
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

function isSafeLic(lic: string): boolean {
  const l = lic.toLowerCase();
  if (l.includes("nc") || l.includes("nd") || l.includes("fair")) return false;
  return ALLOWED.some((a) => l.includes(a));
}

function strip(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function searchCommons(query: string, bucket: string, limit = 18): Candidate[] {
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
  const res = spawnSync(
    "curl.exe",
    ["-4", "-s", "-L", "--max-time", "20", "-A", "VDSMotionStudio/1.0", `https://commons.wikimedia.org/w/api.php?${params.toString()}`],
    { encoding: "utf-8", windowsHide: true, maxBuffer: 25 * 1024 * 1024 }
  );
  if (res.status !== 0 || !res.stdout) return [];
  let data: {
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
  };
  try {
    data = JSON.parse(res.stdout);
  } catch {
    return [];
  }
  const out: Candidate[] = [];
  for (const p of Object.values(data.query?.pages ?? {})) {
    const info = p.imageinfo?.[0];
    if (!info || info.width < 1200 || info.height < 720 || info.width / info.height < 1.1) continue;
    const tl = p.title.toLowerCase();
    if (tl.endsWith(".svg") || tl.endsWith(".tif") || tl.endsWith(".tiff") || tl.endsWith(".gif")) continue;
    if (bucket !== "satellite" && (tl.includes("map") || tl.includes("stamp") || tl.includes("flag"))) continue;
    const lic = strip(info.extmetadata?.LicenseShortName?.value ?? "");
    if (!isSafeLic(lic)) continue;
    out.push({
      title: p.title,
      url: info.url,
      thumbUrl: info.thumburl,
      width: info.width,
      height: info.height,
      author: strip(info.extmetadata?.Artist?.value ?? "Wikimedia Commons Contributor"),
      license: lic,
      descriptionUrl: info.descriptionurl,
      description: strip(info.extmetadata?.ImageDescription?.value ?? p.title).slice(0, 240),
      bucket,
    });
  }
  return out;
}

const BUCKETS = [
  { bucket: "natron_red_aerial", queries: ["Lake Natron aerial", "Lake Natron red", "Lake Natron Tanzania"], max: 8 },
  { bucket: "satellite", queries: ["Lake Natron NASA", "Lake Natron ISS", "Lake Natron satellite"], max: 5 },
  { bucket: "ol_doinyo_lengai", queries: ["Ol Doinyo Lengai", "Ol Doinyo Lengai Lake Natron"], max: 6 },
  { bucket: "natron_salt_shore", queries: ["Lake Natron salt", "Lake Natron shore", "Lake Natron rift"], max: 6 },
  { bucket: "flamingos", queries: ["Lake Natron flamingo", "Phoeniconaias minor Tanzania", "Lesser Flamingo Lake Natron"], max: 8 },
];

function main(): void {
  const outDir = path.resolve(process.cwd(), "output/episodes/episode-003-lake-natron");
  fs.mkdirSync(outDir, { recursive: true });
  const seen = new Set<string>();
  const all: Candidate[] = [];

  for (const b of BUCKETS) {
    const items: Candidate[] = [];
    for (const q of b.queries) {
      for (const c of searchCommons(q, b.bucket, 18)) {
        if (seen.has(c.title)) continue;
        seen.add(c.title);
        items.push(c);
      }
    }
    items.sort((a, d) => d.width * d.height - a.width * a.height);
    const keep = items.slice(0, b.max);
    console.log(`[${b.bucket}] found ${items.length}, kept ${keep.length}`);
    all.push(...keep);
  }

  const outPath = path.join(outDir, "commons-candidates.json");
  fs.writeFileSync(outPath, JSON.stringify(all, null, 2), "utf-8");
  all.forEach((x, i) =>
    console.log(String(i).padStart(2, "0"), "|", x.bucket.padEnd(18), "|", `${x.width}x${x.height}`.padEnd(11), "|", x.license.padEnd(14), "|", x.title)
  );
}

main();
