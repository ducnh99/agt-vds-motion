import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import socotraJson from "../episodes/episode-002-socotra.json";

const epOutDir = path.resolve(process.cwd(), "output/episodes/episode-002-socotra");
const previewDir = path.join(epOutDir, "previews");
fs.mkdirSync(previewDir, { recursive: true });

function main(): void {
  const renderedPaths: string[] = [];

  for (let i = 0; i < socotraJson.scenes.length; i++) {
    const scene = socotraJson.scenes[i];
    const sceneNum = String(i + 1).padStart(2, "0");
    // Sample mid-scene frame so both label & subtitle are visible
    const frame = scene.startFrame + Math.round(scene.durationInFrames * 0.45);
    const outPath = path.join(previewDir, `scene-${sceneNum}-${scene.id.replace(/^socotra-\d+-/, "")}.png`);

    console.log(`Rendering Ep02 keyframe (${scene.name}) @ frame ${frame}`);
    const res = spawnSync(
      "npx",
      [
        "remotion",
        "still",
        "src/index.ts",
        "SocotraIslandEp02",
        outPath,
        `--frame=${frame}`,
      ],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
    renderedPaths.push(outPath);
  }

  // Render clean 1920x1080 thumbnail from Scene 1 peak frame (without subtitle)
  const thumbPath = path.join(epOutDir, "thumbnail.png");
  const propsFile = path.join(os.tmpdir(), "socotra-thumb-props.json");
  fs.writeFileSync(propsFile, JSON.stringify({ enableSubtitles: false }), "utf-8");
  const thumbRes = spawnSync(
    "npx",
    [
      "remotion",
      "still",
      "src/index.ts",
      "SocotraIslandEp02",
      thumbPath,
      `--frame=38`,
      `--props=${propsFile}`,
    ],
    { stdio: "inherit", shell: true }
  );
  if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
  if (thumbRes.status !== 0) {
    process.exit(thumbRes.status ?? 1);
  }

  // Stitch 5x3 contact sheet for all 15 scenes via FFmpeg
  const contactSheet = path.join(previewDir, "contact-sheet.png");
  const args = ["-y", "-v", "error"];
  for (const p of renderedPaths) {
    args.push("-i", p);
  }
  const filters: string[] = [];
  for (let i = 0; i < renderedPaths.length; i++) {
    filters.push(`[${i}:v]scale=512:288[v${i}]`);
  }
  filters.push("[v0][v1][v2][v3][v4]hstack=inputs=5[r0]");
  filters.push("[v5][v6][v7][v8][v9]hstack=inputs=5[r1]");
  filters.push("[v10][v11][v12][v13][v14]hstack=inputs=5[r2]");
  filters.push("[r0][r1][r2]vstack=inputs=3[out]");

  args.push("-filter_complex", filters.join(";"), "-map", "[out]", "-frames:v", "1", contactSheet);
  const stitch = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (stitch.status !== 0) {
    process.exit(stitch.status ?? 1);
  }

  console.log(`\n[OK] 15 Keyframes + Contact Sheet + Thumbnail created in ${epOutDir}`);
}

main();
