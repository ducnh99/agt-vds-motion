import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import socotraV3 from "../episodes/episode-002-socotra-v3.json";

const epOutDir = path.resolve(process.cwd(), "output/episodes/episode-002-socotra");
const previewDir = path.join(epOutDir, "previews-portrait-9x16");
fs.mkdirSync(previewDir, { recursive: true });

// Peak visual/animation moments inside each of the 8 scenes
const FRACTIONS = [0.22, 0.56, 0.5, 0.65, 0.55, 0.58, 0.34, 0.5];

function main(): void {
  // Attach outputProfiles into episode-002-socotra-v3.json cleanly if not yet set
  const epPath = path.resolve(process.cwd(), "episodes/episode-002-socotra-v3.json");
  const epRaw = JSON.parse(fs.readFileSync(epPath, "utf-8"));
  epRaw.outputProfiles = {
    landscape: {
      width: 1920,
      height: 1080,
      fps: 30,
      aspectRatio: "16:9",
      compositionId: "SocotraIslandEp02V3",
      outputFile: "output/episodes/episode-002-socotra/episode-002-socotra-v3.mp4",
    },
    portrait: {
      width: 1080,
      height: 1920,
      fps: 30,
      aspectRatio: "9:16",
      platform: "tiktok",
      compositionId: "SocotraIslandEp02V3Portrait",
      outputFile: "output/episodes/episode-002-socotra/episode-002-socotra-portrait-9x16.mp4",
      safeArea: { top: 180, bottom: 420, left: 90, right: 180 },
    },
    square: {
      width: 1080,
      height: 1080,
      fps: 30,
      aspectRatio: "1:1",
    },
  };
  fs.writeFileSync(epPath, JSON.stringify(epRaw, null, 2), "utf-8");
  fs.writeFileSync(path.join(epOutDir, "episode-v3.json"), JSON.stringify(epRaw, null, 2), "utf-8");

  const files: string[] = [];
  for (let i = 0; i < socotraV3.scenes.length; i++) {
    const sc = socotraV3.scenes[i];
    const frame = sc.startFrame + Math.round(sc.durationInFrames * (FRACTIONS[i] ?? 0.5));
    const outPath = path.join(previewDir, `portrait-scene-0${i + 1}.png`);
    console.log(`Rendering 9:16 portrait keyframe (${sc.name}) @ frame ${frame}`);
    const res = spawnSync(
      "npx",
      ["remotion", "still", "src/index.ts", "SocotraIslandEp02V3Portrait", outPath, `--frame=${frame}`],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) process.exit(res.status ?? 1);
    files.push(outPath);
  }

  // Render QA-only TikTok/Shorts/Reels Safe Area Simulation Preview (Scene 04 Hybrid + Subtitle)
  const safeProps = path.join(os.tmpdir(), "socotra-safe-guide.json");
  fs.writeFileSync(safeProps, JSON.stringify({ aspectRatio: "portrait", showSafeAreaGuide: true }), "utf-8");
  const safeFrame = socotraV3.scenes[3].startFrame + Math.round(socotraV3.scenes[3].durationInFrames * 0.65);
  const safeOut = path.join(previewDir, "tiktok-safe-area-preview.png");
  const safeRes = spawnSync(
    "npx",
    ["remotion", "still", "src/index.ts", "SocotraIslandEp02V3Portrait", safeOut, `--frame=${safeFrame}`, `--props=${safeProps}`],
    { stdio: "inherit", shell: true }
  );
  if (fs.existsSync(safeProps)) fs.unlinkSync(safeProps);
  if (safeRes.status !== 0) process.exit(safeRes.status ?? 1);

  // Render clean 1080x1920 Portrait Thumbnail (Scene 01 peak, NO subtitles, NO episode number)
  const thumbProps = path.join(os.tmpdir(), "socotra-portrait-thumb.json");
  fs.writeFileSync(thumbProps, JSON.stringify({ aspectRatio: "portrait", enableSubtitles: false, showSafeAreaGuide: false }), "utf-8");
  const thumbOut = path.join(epOutDir, "thumbnail-portrait-9x16.png");
  const thumbRes = spawnSync(
    "npx",
    ["remotion", "still", "src/index.ts", "SocotraIslandEp02V3Portrait", thumbOut, "--frame=50", `--props=${thumbProps}`],
    { stdio: "inherit", shell: true }
  );
  if (fs.existsSync(thumbProps)) fs.unlinkSync(thumbProps);
  if (thumbRes.status !== 0) process.exit(thumbRes.status ?? 1);

  // Stitch 4x2 Portrait Contact Sheet via FFmpeg
  const sheetPath = path.join(previewDir, "portrait-contact-sheet.png");
  const args = ["-y", "-v", "error"];
  for (const f of files) args.push("-i", f);
  args.push(
    "-filter_complex",
    "[0:v]scale=405:720[v0];[1:v]scale=405:720[v1];[2:v]scale=405:720[v2];[3:v]scale=405:720[v3];[4:v]scale=405:720[v4];[5:v]scale=405:720[v5];[6:v]scale=405:720[v6];[7:v]scale=405:720[v7];[v0][v1][v2][v3]hstack=inputs=4[top];[v4][v5][v6][v7]hstack=inputs=4[bot];[top][bot]vstack=inputs=2[out]",
    "-map",
    "[out]",
    "-frames:v",
    "1",
    sheetPath
  );
  const st = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (st.status !== 0) process.exit(st.status ?? 1);
  console.log(`\n[OK] 8 Portrait Keyframes + Contact Sheet + Safe Area QA Preview + 1080x1920 Thumbnail written`);
}

main();
