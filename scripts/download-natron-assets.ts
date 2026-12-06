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

// Curated authentic Lake Natron & Ol Doinyo Lengai indices from commons-candidates.json (excluding #22 Hungary)
const SELECTED_INDICES = [0, 1, 2, 3, 4, 5, 8, 9, 10, 13, 15, 16, 19, 20, 23, 24];

function slug(bucket: string, idx: number, title: string): string {
  const c = title
    .replace(/^File:/i, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${String(idx).padStart(2, "0")}-${bucket}-${c}.jpg`;
}

function downloadFile(url: string, outPath: string): boolean {
  const res = spawnSync(
    "curl.exe",
    ["-4", "-s", "-L", "--fail", "--max-time", "35", "-A", "VDSMotionStudio/1.0", "-o", outPath, url],
    { encoding: "utf-8", windowsHide: true }
  );
  if (res.status !== 0 || !fs.existsSync(outPath)) return false;
  if (fs.statSync(outPath).size < 20_000) {
    fs.unlinkSync(outPath);
    return false;
  }
  return true;
}

function fetchLesserFlamingos(): Candidate[] {
  const queries = ["Lesser Flamingo Tanzania", "Phoenicopterus minor", "Flamingos Lake Natron", "Lesser flamingos flock"];
  const found: Candidate[] = [];
  const seen = new Set<string>();
  for (const q of queries) {
    const u =
      "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=" +
      encodeURIComponent(`${q} filetype:bitmap`) +
      "&gsrlimit=12&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1920";
    const r = spawnSync("curl.exe", ["-4", "-s", "-L", "--max-time", "18", "-A", "VDSMotionStudio/1.0", u], {
      encoding: "utf-8",
      windowsHide: true,
      maxBuffer: 20 * 1024 * 1024,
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
        const tl = p.title.toLowerCase();
        if (tl.includes("zoo") || tl.includes("captive") || tl.includes("garden") || tl.includes("park")) continue;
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
          bucket: "flamingos",
        });
      }
    } catch {
      // ignore
    }
  }
  found.sort((a, b) => b.width * b.height - a.width * a.height);
  return found.slice(0, 8);
}

function sleepSync(ms: number): void {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // polite delay
  }
}

function main(): void {
  const epOutDir = path.resolve(process.cwd(), "output/episodes/episode-003-lake-natron");
  const cands = JSON.parse(fs.readFileSync(path.join(epOutDir, "commons-candidates.json"), "utf-8")) as Candidate[];
  const selected: Candidate[] = [];
  const seen = new Set<string>();

  for (const idx of SELECTED_INDICES) {
    const c = cands[idx];
    if (c && !seen.has(c.title)) {
      seen.add(c.title);
      selected.push(c);
    }
  }
  for (const f of fetchLesserFlamingos()) {
    if (!seen.has(f.title)) {
      seen.add(f.title);
      selected.push(f);
    }
  }

  const imgDir = path.resolve(process.cwd(), "public/images/episode-003-lake-natron");
  fs.mkdirSync(imgDir, { recursive: true });

  const downloaded: Array<Candidate & { localFile: string; relativePath: string }> = [];

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i];
    const fileName = slug(item.bucket, i + 1, item.title);
    const outPath = path.join(imgDir, fileName);

    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20_000) {
      downloaded.push({ ...item, localFile: fileName, relativePath: `images/episode-003-lake-natron/${fileName}` });
      continue;
    }

    // For giant >8000px PNGs, try 1920px thumb first, then original; otherwise original first
    const isHugePng = item.title.toLowerCase().endsWith(".png") && item.width > 7000;
    const primary = isHugePng && item.thumbUrl ? item.thumbUrl : item.url;
    const fallback = isHugePng ? item.url : item.thumbUrl;

    const ok = downloadFile(primary, outPath) || (fallback ? downloadFile(fallback, outPath) : false);
    if (ok) {
      // Normalize large >2MB files or PNG-in-JPG cleanly to crisp 2560px JPG
      const tmp = `${outPath}.norm.jpg`;
      const conv = spawnSync(
        "ffmpeg",
        ["-y", "-v", "error", "-i", outPath, "-vf", "scale='min(2560,iw)':-2:flags=lanczos", "-q:v", "2", tmp],
        { windowsHide: true }
      );
      if (conv.status === 0 && fs.existsSync(tmp)) {
        fs.renameSync(tmp, outPath);
      }
      const kb = Math.round(fs.statSync(outPath).size / 1024);
      console.log(`[OK ${i + 1}/${selected.length}] ${fileName} (${kb} KB)`);
      downloaded.push({ ...item, localFile: fileName, relativePath: `images/episode-003-lake-natron/${fileName}` });
    } else {
      console.warn(`[FAIL ${i + 1}/${selected.length}] ${item.title}`);
    }
    sleepSync(450);
  }

  fs.writeFileSync(path.join(epOutDir, "downloaded-assets.json"), JSON.stringify(downloaded, null, 2), "utf-8");
  console.log(`\nDownloaded ${downloaded.length}/${selected.length} real Lake Natron images -> ${imgDir}`);
}

main();
