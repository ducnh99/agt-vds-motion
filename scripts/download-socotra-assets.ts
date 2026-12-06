import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import type { CommonsCandidate } from "./fetch-socotra-assets";

const SELECTED_INDICES = [
  0, 2, 3, 4, // satellite / ISS NASA
  6, 7, 8, 9, 10, 11, 12, 13, 14, 15, // dragon blood trees + resin
  19, 20, 21, // Socotra bottle trees / desert rose
  25, 26, 27, 28, 29, 31, 32, // Dixam / Firmihin / Homhil plateaus
  33, // Hajhir / Socotra mountain
  41, 42, 44, 45, 47, // Hoq & Dogub caves
  48, 49, 50, 51, 52, 53, // Arher & Socotra sand dunes
  56, 57, 59, 60, 61, 62, 63, 64, // Detwah Lagoon, Qalansiyah, beaches, sunset
  65, 68, 69, 71, // Endemic birds & Cucumber tree
];

function slugify(bucket: string, idx: number, title: string): string {
  const clean = title
    .replace(/^File:/i, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
  return `${String(idx).padStart(2, "0")}-${bucket}-${clean}.jpg`;
}

function sleepSync(ms: number): void {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // brief polite delay
  }
}

function downloadFile(url: string, outPath: string): boolean {
  const res = spawnSync(
    "curl.exe",
    [
      "-4",
      "-s",
      "-L",
      "--fail",
      "--max-time",
      "30",
      "-A",
      "VDSMotionStudio/1.0 (https://github.com/vds-motion-studio; educational-documentary)",
      "-o",
      outPath,
      url,
    ],
    { encoding: "utf-8", windowsHide: true }
  );
  if (res.status !== 0 || !fs.existsSync(outPath)) return false;
  const stat = fs.statSync(outPath);
  if (stat.size < 20_000) {
    fs.unlinkSync(outPath);
    return false;
  }
  return true;
}

function searchExtraHajhir(): CommonsCandidate[] {
  const queries = ["Wadi Dirhur Socotra", "Haggeher Socotra", "Socotra mountain"];
  const found: CommonsCandidate[] = [];
  const seen = new Set<string>();
  for (const q of queries) {
    const u =
      "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=" +
      encodeURIComponent(`${q} filetype:bitmap`) +
      "&gsrlimit=8&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920";
    const r = spawnSync("curl.exe", ["-4", "-s", "-L", "--max-time", "15", "-A", "VDSMotionStudio/1.0", u], {
      encoding: "utf-8",
      windowsHide: true,
      maxBuffer: 15 * 1024 * 1024,
    });
    if (r.status !== 0 || !r.stdout) continue;
    try {
      const data = JSON.parse(r.stdout) as {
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
      for (const p of Object.values(data.query?.pages ?? {})) {
        const info = p.imageinfo?.[0];
        if (!info || info.width < 1200 || info.height < 720 || info.width / info.height < 1.15) continue;
        if (seen.has(p.title)) continue;
        const lic = (info.extmetadata?.LicenseShortName?.value ?? "").replace(/<[^>]+>/g, "").trim();
        if (/nc|nd|fair/i.test(lic) || !lic) continue;
        seen.add(p.title);
        found.push({
          title: p.title,
          url: info.url,
          thumbUrl: info.thumburl,
          width: info.width,
          height: info.height,
          author: (info.extmetadata?.Artist?.value ?? "Wikimedia Commons Contributor").replace(/<[^>]+>/g, "").trim(),
          license: lic,
          descriptionUrl: info.descriptionurl,
          description: (info.extmetadata?.ImageDescription?.value ?? p.title).replace(/<[^>]+>/g, "").trim().slice(0, 240),
          bucket: "hajhir",
          source: "wikimedia",
        });
      }
    } catch {
      // ignore
    }
  }
  return found.slice(0, 4);
}

function main(): void {
  const candPath = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/commons-candidates.json");
  const candidates = JSON.parse(fs.readFileSync(candPath, "utf-8")) as CommonsCandidate[];

  const selected: CommonsCandidate[] = [];
  const seenTitles = new Set<string>();
  for (const idx of SELECTED_INDICES) {
    const c = candidates[idx];
    if (c && !seenTitles.has(c.title)) {
      seenTitles.add(c.title);
      selected.push(c);
    }
  }

  for (const extra of searchExtraHajhir()) {
    if (!seenTitles.has(extra.title)) {
      seenTitles.add(extra.title);
      selected.push(extra);
    }
  }

  const outDir = path.resolve(process.cwd(), "public/images/episode-002-socotra");
  fs.mkdirSync(outDir, { recursive: true });

  const downloaded: Array<CommonsCandidate & { localFile: string; relativePath: string }> = [];

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i];
    const fileName = slugify(item.bucket, i + 1, item.title);
    const outPath = path.join(outDir, fileName);

    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20_000) {
      console.log(`[SKIP] ${fileName} (already downloaded)`);
      downloaded.push({
        ...item,
        localFile: fileName,
        relativePath: `images/episode-002-socotra/${fileName}`,
      });
      continue;
    }

    // Prefer original URL (avoids Wikimedia thumbnail 429/403 rate limit), fallback to thumbUrl
    const ok =
      downloadFile(item.url, outPath) ||
      (item.thumbUrl ? downloadFile(item.thumbUrl, outPath) : false);

    if (ok) {
      const kb = Math.round(fs.statSync(outPath).size / 1024);
      console.log(`[OK ${i + 1}/${selected.length}] ${fileName} (${kb} KB)`);
      downloaded.push({
        ...item,
        localFile: fileName,
        relativePath: `images/episode-002-socotra/${fileName}`,
      });
    } else {
      console.warn(`[FAIL ${i + 1}/${selected.length}] ${item.title}`);
    }
    sleepSync(450);
  }

  const metaOut = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/downloaded-assets.json");
  fs.writeFileSync(metaOut, JSON.stringify(downloaded, null, 2), "utf-8");
  console.log(`\nDownloaded ${downloaded.length}/${selected.length} real Socotra images -> ${outDir}`);
}

main();
