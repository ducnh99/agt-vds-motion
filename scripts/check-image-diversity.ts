import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export interface ImageDiversityEntry {
  file: string;
  width: number;
  height: number;
  sizeBytes: number;
  sha256: string;
  dhashHex: string;
  dhashBits: bigint;
  lowRes: boolean;
}

export interface DuplicatePair {
  a: string;
  b: string;
  hammingDistance: number;
  exactDuplicate: boolean;
  severity: "duplicate" | "near-duplicate" | "similar";
}

function getDimensions(filePath: string): { width: number; height: number } {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=width,height",
      "-of",
      "csv=p=0:s=x",
      filePath,
    ],
    { encoding: "utf-8", windowsHide: true }
  );
  const out = (res.stdout ?? "").trim();
  const [wStr, hStr] = out.split("x");
  return {
    width: Number.parseInt(wStr ?? "0", 10) || 0,
    height: Number.parseInt(hStr ?? "0", 10) || 0,
  };
}

/**
 * Computes a 64-bit perceptual difference hash (dHash) using FFmpeg (9x8 grayscale).
 * Zero external image libraries required.
 */
function computeDHash(filePath: string): { bits: bigint; hex: string } {
  const res = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      filePath,
      "-vf",
      "scale=9:8:flags=area,format=gray",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "gray",
      "-frames:v",
      "1",
      "pipe:1",
    ],
    { encoding: "buffer", windowsHide: true }
  );
  const buf = res.stdout;
  if (!buf || buf.length < 72) {
    throw new Error(`Failed to compute dHash for ${filePath}`);
  }

  let bits = 0n;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const left = buf[row * 9 + col];
      const right = buf[row * 9 + col + 1];
      bits = (bits << 1n) | (left > right ? 1n : 0n);
    }
  }
  return {
    bits,
    hex: bits.toString(16).padStart(16, "0"),
  };
}

function hammingDistance(a: bigint, b: bigint): number {
  let x = a ^ b;
  let count = 0;
  while (x > 0n) {
    count += Number(x & 1n);
    x >>= 1n;
  }
  return count;
}

function buildContactSheet(files: string[], outPath: string, cols = 6): void {
  if (files.length === 0) return;
  const rows = Math.ceil(files.length / cols);
  const tileW = 480;
  const tileH = 270;

  const args = ["-y", "-v", "error"];
  for (const f of files) {
    args.push("-i", f);
  }

  const filterParts: string[] = [];
  for (let i = 0; i < files.length; i++) {
    filterParts.push(
      `[${i}:v]scale=${tileW}:${tileH}:force_original_aspect_ratio=increase,crop=${tileW}:${tileH}[t${i}]`
    );
  }

  // Pad remaining cells in last row with black if needed
  const totalCells = rows * cols;
  for (let i = files.length; i < totalCells; i++) {
    filterParts.push(`color=c=black:s=${tileW}x${tileH}:d=1[t${i}]`);
  }

  const rowLabels: string[] = [];
  for (let r = 0; r < rows; r++) {
    const inputs = [];
    for (let c = 0; c < cols; c++) {
      inputs.push(`[t${r * cols + c}]`);
    }
    filterParts.push(`${inputs.join("")}hstack=inputs=${cols}[r${r}]`);
    rowLabels.push(`[r${r}]`);
  }

  if (rows === 1) {
    filterParts.push(`[r0]copy[out]`);
  } else {
    filterParts.push(`${rowLabels.join("")}vstack=inputs=${rows}[out]`);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  args.push("-filter_complex", filterParts.join(";"), "-map", "[out]", "-frames:v", "1", outPath);

  const res = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (res.status !== 0) {
    throw new Error(`FFmpeg contact sheet generation failed (exit ${res.status})`);
  }
}

function main(): void {
  const dirArg = process.argv[2];
  if (!dirArg) {
    console.error("Usage: tsx scripts/check-image-diversity.ts <image-dir> [--contact-sheet=<out.png>] [--json=<out.json>] [--threshold=8]");
    process.exit(1);
  }

  const contactSheetArg = process.argv.find((a) => a.startsWith("--contact-sheet="))?.slice("--contact-sheet=".length);
  const jsonArg = process.argv.find((a) => a.startsWith("--json="))?.slice("--json=".length);
  const thresholdArg = process.argv.find((a) => a.startsWith("--threshold="))?.slice("--threshold=".length);
  const nearDupThreshold = thresholdArg ? Number.parseInt(thresholdArg, 10) : 8;

  const targetDir = path.resolve(process.cwd(), dirArg);
  if (!fs.existsSync(targetDir)) {
    console.error(`Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const exts = new Set([".jpg", ".jpeg", ".png", ".webp"]);
  const files = fs
    .readdirSync(targetDir)
    .filter((f) => exts.has(path.extname(f).toLowerCase()))
    .sort()
    .map((f) => path.join(targetDir, f));

  const entries: ImageDiversityEntry[] = [];
  for (const file of files) {
    const buf = fs.readFileSync(file);
    const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
    const { width, height } = getDimensions(file);
    const { bits, hex } = computeDHash(file);
    entries.push({
      file: path.basename(file),
      width,
      height,
      sizeBytes: buf.length,
      sha256,
      dhashHex: hex,
      dhashBits: bits,
      lowRes: width < 1280 || height < 720,
    });
  }

  const pairs: DuplicatePair[] = [];
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i];
      const b = entries[j];
      const exact = a.sha256 === b.sha256;
      const dist = hammingDistance(a.dhashBits, b.dhashBits);
      if (exact || dist <= nearDupThreshold) {
        pairs.push({
          a: a.file,
          b: b.file,
          hammingDistance: dist,
          exactDuplicate: exact,
          severity: exact ? "duplicate" : "near-duplicate",
        });
      } else if (dist <= nearDupThreshold + 4) {
        pairs.push({
          a: a.file,
          b: b.file,
          hammingDistance: dist,
          exactDuplicate: false,
          severity: "similar",
        });
      }
    }
  }

  const duplicates = pairs.filter((p) => p.severity !== "similar");
  const lowRes = entries.filter((e) => e.lowRes);

  console.log(`\nImage Diversity & Quality Audit: ${targetDir}`);
  console.log(`- Total images analyzed: ${entries.length}`);
  console.log(`- Low-resolution (<1280x720): ${lowRes.length}`);
  for (const l of lowRes) {
    console.log(`  [LOW-RES] ${l.file} (${l.width}x${l.height})`);
  }
  console.log(`- Exact/Near Duplicates (dHash <= ${nearDupThreshold}): ${duplicates.length}`);
  for (const d of duplicates) {
    console.log(`  [${d.severity.toUpperCase()}] ${d.a} <-> ${d.b} (hamming=${d.hammingDistance})`);
  }
  const similar = pairs.filter((p) => p.severity === "similar");
  if (similar.length > 0) {
    console.log(`- Visually similar pairs (review on contact sheet): ${similar.length}`);
    for (const s of similar) {
      console.log(`  [SIMILAR] ${s.a} <-> ${s.b} (hamming=${s.hammingDistance})`);
    }
  }

  if (contactSheetArg) {
    const outSheet = path.resolve(process.cwd(), contactSheetArg);
    buildContactSheet(files, outSheet);
    console.log(`- Contact sheet written: ${outSheet}`);
  }

  if (jsonArg) {
    const outJson = path.resolve(process.cwd(), jsonArg);
    fs.mkdirSync(path.dirname(outJson), { recursive: true });
    fs.writeFileSync(
      outJson,
      JSON.stringify(
        {
          directory: targetDir,
          totalImages: entries.length,
          lowResCount: lowRes.length,
          duplicateCount: duplicates.length,
          nearDupThreshold,
          entries: entries.map(({ dhashBits: _bits, ...rest }) => rest),
          pairs,
        },
        null,
        2
      ),
      "utf-8"
    );
    console.log(`- JSON report written: ${outJson}`);
  }

  if (duplicates.length > 0) {
    process.exitCode = 2;
  }
}

main();
