import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import sunlightV3Json from "../episodes/sunlight-to-earth-v3.json";

const outDir = path.resolve(process.cwd(), "output/demo-v3/previews");
fs.mkdirSync(outDir, { recursive: true });

interface KeyframeTarget {
  fileName: string;
  frame: number;
  label: string;
}

const scenes = sunlightV3Json.scenes;
const targets: KeyframeTarget[] = scenes.map((scene, idx) => {
  // Pick a rich representative mid-late frame inside each scene
  const offset =
    idx === 3 ? Math.round(scene.durationInFrames * 0.68) : Math.round(scene.durationInFrames * 0.62);
  return {
    fileName: `scene-${idx + 1}-${scene.id.replace(/^v3-scene-\d+-/, "")}.png`,
    frame: scene.startFrame + offset,
    label: scene.name,
  };
});

function main(): void {
  const renderedPaths: string[] = [];

  for (const target of targets) {
    const outPath = path.join(outDir, target.fileName);
    console.log(
      `Rendering V3 keyframe (${target.label}) at frame ${target.frame} -> ${outPath}`
    );
    const res = spawnSync(
      "npx",
      [
        "remotion",
        "still",
        "src/index.ts",
        "SunlightToEarthV3",
        outPath,
        `--frame=${target.frame}`,
      ],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
    renderedPaths.push(outPath);
  }

  // Stitch a crisp 3x2 contact sheet using FFmpeg xstack
  const contactSheetPath = path.join(outDir, "contact-sheet.png");
  const ffmpegArgs = ["-y", "-v", "error"];
  for (const p of renderedPaths) {
    ffmpegArgs.push("-i", p);
  }
  ffmpegArgs.push(
    "-filter_complex",
    "[0:v]scale=960:540[v0];[1:v]scale=960:540[v1];[2:v]scale=960:540[v2];[3:v]scale=960:540[v3];[4:v]scale=960:540[v4];[5:v]scale=960:540[v5];[v0][v1][v2]hstack=inputs=3[top];[v3][v4][v5]hstack=inputs=3[bot];[top][bot]vstack=inputs=2[out]",
    "-map",
    "[out]",
    contactSheetPath
  );

  const stitch = spawnSync("ffmpeg", ffmpegArgs, {
    stdio: "inherit",
    windowsHide: true,
  });
  if (stitch.status !== 0) {
    console.error("Failed to create contact sheet.");
    process.exit(stitch.status ?? 1);
  }

  console.log(`\n[OK] 6 Keyframes + Contact Sheet created at: ${contactSheetPath}`);
}

main();
