import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema } from "../src/types/episode";
import { DEFAULT_DOCUMENTARY_PACING } from "../src/config/pacing";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function main(): void {
  const epArg = process.argv[2];
  if (!epArg) {
    console.error("Usage: tsx scripts/check-timeline-pacing.ts <episode.json> [--report=<out.md>]");
    process.exit(1);
  }
  const reportArg = process.argv.find((a) => a.startsWith("--report="))?.slice("--report=".length);
  const animReportArg = process.argv.find((a) => a.startsWith("--animation-report="))?.slice("--animation-report=".length);

  const epPath = path.resolve(process.cwd(), epArg);
  const raw = JSON.parse(fs.readFileSync(epPath, "utf-8"));
  const ep = EpisodeSchema.parse(raw);

  const fps = ep.fps;
  const pacing = ep.pacing ?? DEFAULT_DOCUMENTARY_PACING;
  const totalSec = ep.durationInFrames / fps;

  const sbByScene = new Map(ep.storyboard.map((b) => [b.sceneId, b]));

  interface ShotSpan {
    sceneId: string;
    sceneName: string;
    shotIndex: number;
    asset: string;
    startSec: number;
    endSec: number;
    durationSec: number;
  }

  const sceneDurations: number[] = [];
  const shots: ShotSpan[] = [];
  const transitionDurations: number[] = [];
  const transitionTypes = new Map<string, number>();

  for (let i = 0; i < ep.scenes.length; i++) {
    const s = ep.scenes[i];
    const startSec = s.startFrame / fps;
    const durSec = s.durationInFrames / fps;
    sceneDurations.push(durSec);

    if (i < ep.scenes.length - 1) {
      const tSec = s.transition.durationInFrames / fps;
      transitionDurations.push(tSec);
      transitionTypes.set(s.transition.type, (transitionTypes.get(s.transition.type) ?? 0) + 1);
    }

    const sb = sbByScene.get(s.id);
    const assets = sb?.requiredImageAssets && sb.requiredImageAssets.length > 0 ? sb.requiredImageAssets : ["(single-shot)"];
    const perShot = durSec / assets.length;
    for (let k = 0; k < assets.length; k++) {
      shots.push({
        sceneId: s.id,
        sceneName: s.name,
        shotIndex: shots.length + 1,
        asset: path.basename(assets[k]),
        startSec: startSec + k * perShot,
        endSec: startSec + (k + 1) * perShot,
        durationSec: perShot,
      });
    }
  }

  const avgScene = sceneDurations.reduce((a, b) => a + b, 0) / sceneDurations.length;
  const minScene = Math.min(...sceneDurations);
  const maxScene = Math.max(...sceneDurations);

  const shotDurs = shots.map((s) => s.durationSec);
  const avgShot = shotDurs.reduce((a, b) => a + b, 0) / shotDurs.length;
  const minShot = Math.min(...shotDurs);
  const maxShot = Math.max(...shotDurs);
  const shortShots = shots.filter((s) => s.durationSec < pacing.minimumShotDuration);

  const avgTrans =
    transitionDurations.length > 0
      ? transitionDurations.reduce((a, b) => a + b, 0) / transitionDurations.length
      : 0;

  // Detect any 10-second window with >= 4 shot starts (fast-cut cluster)
  const fastClusters: string[] = [];
  for (let i = 0; i < shots.length; i++) {
    const winStart = shots[i].startSec;
    const winEnd = winStart + 10;
    const count = shots.filter((x) => x.startSec >= winStart && x.startSec < winEnd).length;
    if (count >= 4) {
      fastClusters.push(`${round2(winStart)}s–${round2(winEnd)}s (${count} shots in 10s)`);
    }
  }

  // Unique asset reuse check
  const assetCounts = new Map<string, number>();
  for (const sh of shots) {
    assetCounts.set(sh.asset, (assetCounts.get(sh.asset) ?? 0) + 1);
  }
  const reusedAssets = [...assetCounts.entries()].filter(([, c]) => c > 1);

  console.log(`\nTimeline & Pacing Audit: ${ep.id} (mode=${pacing.mode})`);
  console.log(`- Total Duration: ${round2(totalSec)}s (${ep.durationInFrames} frames @ ${fps}fps)`);
  console.log(`- Scenes: ${ep.scenes.length} (min=${round2(minScene)}s, avg=${round2(avgScene)}s, max=${round2(maxScene)}s)`);
  console.log(`- Shots: ${shots.length} (min=${round2(minShot)}s, avg=${round2(avgShot)}s, max=${round2(maxShot)}s)`);
  console.log(`- Shots < ${pacing.minimumShotDuration}s: ${shortShots.length}`);
  console.log(`- Scene Transitions: ${transitionDurations.length} (avg=${round2(avgTrans)}s, types=${[...transitionTypes.entries()].map(([k, v]) => `${k}:${v}`).join(", ")})`);
  console.log(`- Rapid-cut clusters (>=4 shots/10s): ${fastClusters.length}`);
  console.log(`- Reused image assets: ${reusedAssets.length}`);

  // Animation & Scene Type Coverage Audit
  const typeDurs: Record<string, number> = {
    REAL_MEDIA: 0,
    HYBRID: 0,
    ANIMATED_EXPLANATION: 0,
    IMMERSIVE_3D: 0,
  };
  const explanatoryList: Array<{ scene: string; type: string; category: string; component: string; durationSec: number; description: string }> = [];
  for (const s of ep.scenes) {
    const durSec = s.durationInFrames / fps;
    const st = s.sceneType ?? "REAL_MEDIA";
    typeDurs[st] = (typeDurs[st] ?? 0) + durSec;
    if (s.explanatoryAnimation) {
      explanatoryList.push({
        scene: s.name,
        type: st,
        category: s.explanatoryAnimation.category,
        component: s.explanatoryAnimation.component,
        durationSec: s.explanatoryAnimation.durationSec,
        description: s.explanatoryAnimation.description,
      });
    }
  }
  const totalExplanatorySec = explanatoryList.reduce((a, b) => a + b.durationSec, 0);
  console.log(
    `- Scene Type Mix: REAL_MEDIA=${round2((typeDurs.REAL_MEDIA / totalSec) * 100)}%, HYBRID=${round2((typeDurs.HYBRID / totalSec) * 100)}%, ANIMATED_EXPLANATION=${round2((typeDurs.ANIMATED_EXPLANATION / totalSec) * 100)}%, IMMERSIVE_3D=${round2((typeDurs.IMMERSIVE_3D / totalSec) * 100)}%`
  );
  console.log(`- Explanatory Animations: ${explanatoryList.length} (total ${round2(totalExplanatorySec)}s)`);

  if (animReportArg) {
    const outAnim = path.resolve(process.cwd(), animReportArg);
    fs.mkdirSync(path.dirname(outAnim), { recursive: true });
    const aLines: string[] = [
      `# Animation Coverage & Explanatory Report — ${ep.title}`,
      ``,
      `- **Episode ID**: \`${ep.id}\``,
      `- **Total Duration**: \`${round2(totalSec)}s\``,
      `- **Explanatory Animations Implemented**: \`${explanatoryList.length}\` (excluding camera zoom/pan/dissolve)`,
      `- **Total Explanatory Animation Duration**: \`${round2(totalExplanatorySec)}s\` (\`${round2((totalExplanatorySec / totalSec) * 100)}%\` of video)`,
      `- **Scene Type Breakdown**:`,
      `  - \`REAL_MEDIA\`: \`${round2(typeDurs.REAL_MEDIA)}s\` (\`${round2((typeDurs.REAL_MEDIA / totalSec) * 100)}%\`)`,
      `  - \`HYBRID\` (Real Media + Explanatory Animation): \`${round2(typeDurs.HYBRID)}s\` (\`${round2((typeDurs.HYBRID / totalSec) * 100)}%\`)`,
      `  - \`ANIMATED_EXPLANATION\`: \`${round2(typeDurs.ANIMATED_EXPLANATION)}s\` (\`${round2((typeDurs.ANIMATED_EXPLANATION / totalSec) * 100)}%\`)`,
      `  - \`IMMERSIVE_3D\`: \`${round2(typeDurs.IMMERSIVE_3D)}s\` (\`${round2((typeDurs.IMMERSIVE_3D / totalSec) * 100)}%\`)`,
      ``,
      `## Explanatory Animation Inventory`,
      ``,
      `| # | Scene | Scene Type | Category | Component | Duration | Purpose |`,
      `| --- | --- | --- | --- | --- | --- | --- |`,
      ...explanatoryList.map(
        (x, idx) =>
          `| ${idx + 1} | ${x.scene} | \`${x.type}\` | \`${x.category}\` | \`${x.component}\` | \`${round2(x.durationSec)}s\` | ${x.description} |`
      ),
    ];
    fs.writeFileSync(outAnim, aLines.join("\n") + "\n", "utf-8");
    console.log(`- Animation report written: ${outAnim}`);
  }

  if (reportArg) {
    const outPath = path.resolve(process.cwd(), reportArg);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const lines: string[] = [
      `# Timeline & Pacing Report — ${ep.title}`,
      ``,
      `- **Episode ID**: \`${ep.id}\``,
      `- **Pacing Mode**: \`${pacing.mode}\` (preferred scene: \`${pacing.preferredSceneDuration[0]}–${pacing.preferredSceneDuration[1]}s\`, preferred shot: \`${pacing.preferredShotDuration[0]}–${pacing.preferredShotDuration[1]}s\`, min shot: \`${pacing.minimumShotDuration}s\`)`,
      `- **Total Duration**: \`${round2(totalSec)}s\` (\`${ep.durationInFrames} frames\` @ \`${fps} FPS\`)`,
      `- **Scenes**: \`${ep.scenes.length}\` (min \`${round2(minScene)}s\`, avg \`${round2(avgScene)}s\`, max \`${round2(maxScene)}s\`)`,
      `- **Total Shots**: \`${shots.length}\` (min \`${round2(minShot)}s\`, avg \`${round2(avgShot)}s\`, max \`${round2(maxShot)}s\`)`,
      `- **Scene Transitions**: \`${transitionDurations.length}\` (avg \`${round2(avgTrans)}s\`, types: ${[...transitionTypes.entries()].map(([k, v]) => `\`${k}\` (${v})`).join(", ")})`,
      `- **Shots < ${pacing.minimumShotDuration}s**: \`${shortShots.length}\``,
      `- **Rapid-Cut Clusters (>=4 shots in 10s)**: \`${fastClusters.length}\``,
      `- **Reused Image Assets**: \`${reusedAssets.length}\``,
      ``,
      `## Scene & Shot Breakdown`,
      ``,
      `| # | Scene | Time Range | Scene Dur | Shots | Avg Shot Dur | Transition Out |`,
      `| --- | --- | --- | --- | --- | --- | --- |`,
    ];
    for (let i = 0; i < ep.scenes.length; i++) {
      const s = ep.scenes[i];
      const scShots = shots.filter((x) => x.sceneId === s.id);
      const tOut = i < ep.scenes.length - 1 ? `${s.transition.type} (${round2(s.transition.durationInFrames / fps)}s)` : "Fade out";
      lines.push(
        `| ${String(i + 1).padStart(2, "0")} | ${s.name} | ${round2(s.startFrame / fps)}s – ${round2((s.startFrame + s.durationInFrames) / fps)}s | ${round2(s.durationInFrames / fps)}s | ${scShots.length} | ${round2(s.durationInFrames / fps / scShots.length)}s | ${tOut} |`
      );
    }
    lines.push(``, `## Individual Shot List`, ``, `| Shot # | Scene | Time | Duration | Asset |`, `| --- | --- | --- | --- | --- |`);
    for (const sh of shots) {
      lines.push(
        `| ${String(sh.shotIndex).padStart(2, "0")} | ${sh.sceneId} | ${round2(sh.startSec)}s – ${round2(sh.endSec)}s | ${round2(sh.durationSec)}s | \`${sh.asset}\` |`
      );
    }

    fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf-8");
    console.log(`- Timeline report written: ${outPath}`);
  }
}

main();
