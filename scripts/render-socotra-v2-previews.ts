import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import socotraV2 from "../episodes/episode-002-socotra-v2.json";

const outDir = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/previews-v2");
fs.mkdirSync(outDir, { recursive: true });

function main(): void {
  // Sample 4 transition midpoints (scenes 0->1, 2->3, 4->5, 6->7) to audit dissolve smoothness & subtitle stability
  const indices = [0, 2, 4, 6];
  const files: string[] = [];

  for (const idx of indices) {
    const sc = socotraV2.scenes[idx];
    const nextSc = socotraV2.scenes[idx + 1];
    // Transition starts at nextSc.startFrame and lasts sc.transition.durationInFrames; midpoint is +half
    const midFrame = nextSc.startFrame + Math.round(sc.transition.durationInFrames / 2);
    const outPath = path.join(outDir, `transition-${idx + 1}-to-${idx + 2}.png`);
    console.log(`Rendering transition midpoint (${idx + 1}->${idx + 2}, ${sc.transition.type}) @ frame ${midFrame}`);
    const res = spawnSync(
      "npx",
      ["remotion", "still", "src/index.ts", "SocotraIslandEp02V2", outPath, `--frame=${midFrame}`],
      { stdio: "inherit", shell: true }
    );
    if (res.status !== 0) process.exit(res.status ?? 1);
    files.push(outPath);
  }

  const sheetPath = path.join(outDir, "transitions-contact-sheet.png");
  const args = [
    "-y",
    "-v",
    "error",
    "-i",
    files[0],
    "-i",
    files[1],
    "-i",
    files[2],
    "-i",
    files[3],
    "-filter_complex",
    "[0:v]scale=960:540[v0];[1:v]scale=960:540[v1];[2:v]scale=960:540[v2];[3:v]scale=960:540[v3];[v0][v1]hstack=inputs=2[top];[v2][v3]hstack=inputs=2[bot];[top][bot]vstack=inputs=2[out]",
    "-map",
    "[out]",
    "-frames:v",
    "1",
    sheetPath,
  ];
  const st = spawnSync("ffmpeg", args, { stdio: "inherit", windowsHide: true });
  if (st.status !== 0) process.exit(st.status ?? 1);
  console.log(`[OK] Transition-midpoint audit sheet written -> ${sheetPath}`);
}

main();
