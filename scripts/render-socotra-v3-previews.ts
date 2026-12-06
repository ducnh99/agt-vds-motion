import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import socotraV3 from "../episodes/episode-002-socotra-v3.json";

const outDir = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/previews-v3");
fs.mkdirSync(outDir, { recursive: true });

// Pick exact peak animation moment inside each scene
const FRACTIONS = [0.22, 0.56, 0.5, 0.65, 0.55, 0.56, 0.34, 0.5];

function main(): void {
  const files: string[] = [];
  for (let i = 0; i < socotraV3.scenes.length; i++) {
    const sc = socotraV3.scenes[i];
    const frame = sc.startFrame + Math.round(sc.durationInFrames * (FRACTIONS[i] ?? 0.5));
    const outPath = path.join(outDir, `scene-0${i + 1}.png`);
    console.log(`Rendering v3 audit frame (${sc.name}) @ frame ${frame}`);
    const res = spawnSync(
      "npx",
      ["remotion", "still", "src/index.ts", "SocotraIslandEp02V3", outPath, `--frame=${frame}`],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) process.exit(res.status ?? 1);
    files.push(outPath);
  }

  const sheetPath = path.join(outDir, "contact-sheet-v3.png");
  const args = ["-y", "-v", "error"];
  for (const f of files) args.push("-i", f);
  args.push(
    "-filter_complex",
    "[0:v]scale=640:360[v0];[1:v]scale=640:360[v1];[2:v]scale=640:360[v2];[3:v]scale=640:360[v3];[4:v]scale=640:360[v4];[5:v]scale=640:360[v5];[6:v]scale=640:360[v6];[7:v]scale=640:360[v7];[v0][v1][v2][v3]hstack=inputs=4[top];[v4][v5][v6][v7]hstack=inputs=4[bot];[top][bot]vstack=inputs=2[out]",
    "-map",
    "[out]",
    "-frames:v",
    "1",
    sheetPath
  );
  const st = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (st.status !== 0) process.exit(st.status ?? 1);
  console.log(`[OK] v3 8-scene Hybrid Animation Contact Sheet written -> ${sheetPath}`);
}

main();
