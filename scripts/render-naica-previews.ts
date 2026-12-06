import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import naicaJson from "../episodes/ep01-naica-crystal-cave.json";

const epOutDir = path.resolve(process.cwd(), "output/ep01-naica-crystal-cave");
const previewDir = path.join(epOutDir, "previews");
fs.mkdirSync(previewDir, { recursive: true });

function parseOnlyFilter(): Set<number> | null {
  const arg = process.argv.find((a) => a.startsWith("--only="));
  if (!arg) return null;
  const nums = arg
    .slice("--only=".length)
    .split(",")
    .map((s) => Number.parseInt(s.trim(), 10))
    .filter((n) => Number.isFinite(n));
  return nums.length > 0 ? new Set(nums) : null;
}

function main(): void {
  const only = parseOnlyFilter();
  const renderedPaths: string[] = [];

  for (let i = 0; i < naicaJson.scenes.length; i++) {
    const scene = naicaJson.scenes[i];
    const sceneNum = i + 1;
    const frame = scene.startFrame + Math.round(scene.durationInFrames * 0.62);
    const outPath = path.join(previewDir, `scene-${sceneNum}-${scene.id.replace(/^naica-scene-\d+-/, "")}.png`);
    renderedPaths.push(outPath);

    if (only && !only.has(sceneNum) && fs.existsSync(outPath)) {
      console.log(`Skipping unchanged Ep01 keyframe (Scene ${sceneNum})`);
      continue;
    }

    console.log(`Rendering Ep01 keyframe (${scene.name}) @ frame ${frame}`);
    const res = spawnSync(
      "npx",
      [
        "remotion",
        "still",
        "src/index.ts",
        "NaicaCrystalCaveEp01",
        outPath,
        `--frame=${frame}`,
      ],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
  }

  // Render clean 1920x1080 thumbnail from Scene 1 peak frame (without subtitle)
  const thumbPath = path.join(epOutDir, "thumbnail.png");
  const propsFile = path.join(os.tmpdir(), "naica-thumb-props.json");
  fs.writeFileSync(propsFile, JSON.stringify({ enableSubtitles: false }), "utf-8");

  const thumbRes = spawnSync(
    "npx",
    [
      "remotion",
      "still",
      "src/index.ts",
      "NaicaCrystalCaveEp01",
      thumbPath,
      `--frame=45`,
      `--props=${propsFile}`,
    ],
    { stdio: "inherit", shell: true }
  );
  if (fs.existsSync(propsFile)) {
    fs.unlinkSync(propsFile);
  }
  if (thumbRes.status !== 0) {
    process.exit(thumbRes.status ?? 1);
  }

  // Stitch 4x2 contact sheet via FFmpeg
  const contactSheet = path.join(previewDir, "contact-sheet.png");
  const args = ["-y", "-v", "error"];
  for (const p of renderedPaths) {
    args.push("-i", p);
  }
  args.push(
    "-filter_complex",
    "[0:v]scale=640:360[v0];[1:v]scale=640:360[v1];[2:v]scale=640:360[v2];[3:v]scale=640:360[v3];[4:v]scale=640:360[v4];[5:v]scale=640:360[v5];[6:v]scale=640:360[v6];[7:v]scale=640:360[v7];[v0][v1][v2][v3]hstack=inputs=4[top];[v4][v5][v6][v7]hstack=inputs=4[bot];[top][bot]vstack=inputs=2[out]",
    "-map",
    "[out]",
    contactSheet
  );

  const stitch = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (stitch.status !== 0) {
    process.exit(stitch.status ?? 1);
  }

  console.log(`\n[OK] 8 Keyframes + Contact Sheet + Thumbnail created in ${epOutDir}`);
}

main();
