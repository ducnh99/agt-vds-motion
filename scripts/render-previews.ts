import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { EpisodeSchema } from "../src/types/episode";

type ProfileKey = "landscape" | "portrait" | "square";

function parseFlag(flag: string): string | undefined {
  const prefix = `--${flag}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

function main(): void {
  const episodeArg = process.argv.find((a, idx) => idx >= 2 && !a.startsWith("--"));
  if (!episodeArg) {
    console.error(
      "Usage: tsx scripts/render-previews.ts <episode.json> [--profile=landscape|portrait|square] [--output-dir=<dir>]"
    );
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), episodeArg);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`Episode file not found: ${resolvedPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(resolvedPath, "utf-8"));
  const parsed = EpisodeSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("Episode validation failed:", parsed.error.issues);
    process.exit(1);
  }

  const episode = parsed.data;
  const profile = (parseFlag("profile") ?? episode.aspectRatio ?? "landscape") as ProfileKey;
  const profileCfg = episode.outputProfiles?.[profile];
  const compositionId = profileCfg?.compositionId ?? episode.renderConfig.compositionId;

  const outDir = path.resolve(
    process.cwd(),
    parseFlag("output-dir") ??
      path.join("output", "episodes", episode.id, `previews-${profile}`)
  );
  fs.mkdirSync(outDir, { recursive: true });

  console.log(
    `[render-previews] Episode=${episode.id} | Profile=${profile} | Composition=${compositionId}`
  );
  console.log(`[render-previews] Output Dir=${outDir}`);

  const renderedFiles: string[] = [];

  for (let i = 0; i < episode.scenes.length; i++) {
    const scene = episode.scenes[i];
    const midFrame = Math.min(
      episode.durationInFrames - 1,
      Math.max(0, scene.startFrame + Math.floor(scene.durationInFrames * 0.5))
    );
    const sceneNum = String(i + 1).padStart(2, "0");
    const outFile = path.join(outDir, `${profile}-scene-${sceneNum}.png`);

    console.log(
      `[${i + 1}/${episode.scenes.length}] Rendering still frame=${midFrame} (${scene.id}) -> ${path.basename(outFile)}`
    );

    const res = spawnSync(
      "npx",
      [
        "remotion",
        "still",
        "src/index.ts",
        compositionId,
        outFile,
        `--frame=${midFrame}`,
        "--overwrite",
      ],
      { stdio: "inherit", shell: true }
    );

    if ((res.status ?? 1) !== 0) {
      console.error(`[render-previews] Failed on scene ${scene.id}`);
      process.exit(res.status ?? 1);
    }
    renderedFiles.push(outFile);
  }

  // Generate contact sheet using FFmpeg tile filter
  if (renderedFiles.length > 0) {
    const cols = profile === "portrait" ? 4 : 2;
    const rows = Math.ceil(renderedFiles.length / cols);
    const tileW = profile === "portrait" ? 360 : 640;
    const tileH = profile === "portrait" ? 640 : 360;
    const contactSheet = path.join(outDir, `${profile}-contact-sheet.png`);

    const ffArgs: string[] = ["-y"];
    for (const file of renderedFiles) {
      ffArgs.push("-i", file);
    }
    const filterInputs = renderedFiles
      .map(
        (_, idx) =>
          `[${idx}:v]scale=${tileW}:${tileH}:force_original_aspect_ratio=decrease,pad=${tileW}:${tileH}:(ow-iw)/2:(oh-ih)/2:color=#0b1020[v${idx}]`
      )
      .join(";");
    const concatInputs = renderedFiles.map((_, idx) => `[v${idx}]`).join("");
    const filterComplex = `${filterInputs};${concatInputs}concat=n=${renderedFiles.length}:v=1:a=0,tile=${cols}x${rows}:padding=12:color=#0b1020[out]`;

    ffArgs.push("-filter_complex", filterComplex, "-map", "[out]", contactSheet);
    const ffRes = spawnSync("ffmpeg", ffArgs, { stdio: "inherit" });
    if ((ffRes.status ?? 1) === 0) {
      console.log(`[render-previews] Contact sheet generated: ${contactSheet}`);
    }
  }

  console.log("[render-previews] Done.");
}

main();
