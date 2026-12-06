import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const epOutDir = path.resolve(process.cwd(), "output/episodes/episode-003-lake-natron");
const landDir = path.join(epOutDir, "previews-landscape-16x9");
const portDir = path.join(epOutDir, "previews-portrait-9x16");
fs.mkdirSync(landDir, { recursive: true });
fs.mkdirSync(portDir, { recursive: true });

const FRACTIONS = [0.22, 0.56, 0.62, 0.52, 0.56, 0.5, 0.5, 0.5];

function runStill(compId: string, outPath: string, frame: number, propsObj?: Record<string, unknown>): void {
  const args = ["remotion", "still", "src/index.ts", compId, outPath, `--frame=${frame}`];
  let tmpFile: string | null = null;
  if (propsObj) {
    tmpFile = path.join(os.tmpdir(), `natron-props-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
    fs.writeFileSync(tmpFile, JSON.stringify(propsObj), "utf-8");
    args.push(`--props=${tmpFile}`);
  }
  const res = spawnSync("npx", args, { stdio: "inherit", shell: true });
  if (tmpFile && fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  if (res.status !== 0) process.exit(res.status ?? 1);
}

function stitchGrid(files: string[], outPath: string, tileW: number, tileH: number): void {
  const args = ["-y", "-v", "error"];
  for (const f of files) args.push("-i", f);
  args.push(
    "-filter_complex",
    `[0:v]scale=${tileW}:${tileH}[v0];[1:v]scale=${tileW}:${tileH}[v1];[2:v]scale=${tileW}:${tileH}[v2];[3:v]scale=${tileW}:${tileH}[v3];[4:v]scale=${tileW}:${tileH}[v4];[5:v]scale=${tileW}:${tileH}[v5];[6:v]scale=${tileW}:${tileH}[v6];[7:v]scale=${tileW}:${tileH}[v7];[v0][v1][v2][v3]hstack=inputs=4[top];[v4][v5][v6][v7]hstack=inputs=4[bot];[top][bot]vstack=inputs=2[out]`,
    "-map",
    "[out]",
    "-frames:v",
    "1",
    outPath
  );
  const st = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (st.status !== 0) process.exit(st.status ?? 1);
}

function main(): void {
  const ep = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "episodes/episode-003-lake-natron.json"), "utf-8")) as {
    scenes: Array<{ name: string; startFrame: number; durationInFrames: number }>;
  };

  const landFiles: string[] = [];
  const portFiles: string[] = [];

  for (let i = 0; i < ep.scenes.length; i++) {
    const sc = ep.scenes[i];
    const frame = sc.startFrame + Math.round(sc.durationInFrames * (FRACTIONS[i] ?? 0.5));
    const lf = path.join(landDir, `landscape-scene-0${i + 1}.png`);
    const pf = path.join(portDir, `portrait-scene-0${i + 1}.png`);
    console.log(`Rendering Scene 0${i + 1} (16:9 & 9:16) @ frame ${frame}`);
    runStill("LakeNatronEp03Landscape", lf, frame);
    runStill("LakeNatronEp03Portrait", pf, frame);
    landFiles.push(lf);
    portFiles.push(pf);
  }

  // TikTok/Shorts/Reels Safe Area QA Preview (Scene 04 Microscopic + Subtitle)
  const safeFrame = ep.scenes[3].startFrame + Math.round(ep.scenes[3].durationInFrames * 0.52);
  runStill("LakeNatronEp03Portrait", path.join(portDir, "tiktok-safe-area-preview.png"), safeFrame, {
    aspectRatio: "portrait",
    showSafeAreaGuide: true,
  });

  // Clean Thumbnails (NO subtitles, NO episode number)
  runStill("LakeNatronEp03Landscape", path.join(epOutDir, "thumbnail-landscape-16x9.png"), 50, {
    aspectRatio: "landscape",
    enableSubtitles: false,
    showSafeAreaGuide: false,
  });
  runStill("LakeNatronEp03Portrait", path.join(epOutDir, "thumbnail-portrait-9x16.png"), 50, {
    aspectRatio: "portrait",
    enableSubtitles: false,
    showSafeAreaGuide: false,
  });

  stitchGrid(landFiles, path.join(landDir, "landscape-contact-sheet.png"), 640, 360);
  stitchGrid(portFiles, path.join(portDir, "portrait-contact-sheet.png"), 405, 720);
  console.log(`\n[OK] Landscape + Portrait Keyframes, Contact Sheets, Safe Area Preview, and Both Thumbnails created!`);
}

main();
