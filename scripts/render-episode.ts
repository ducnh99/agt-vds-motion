import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { EpisodeSchema, type Episode } from "../src/types/episode";

type ProfileKey = "landscape" | "portrait" | "square";

function parseFlag(flag: string): string | undefined {
  const prefix = `--${flag}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

interface RenderTarget {
  profile: ProfileKey;
  compositionId: string;
  outputFile: string;
}

function resolveTargets(
  episode: Episode,
  requestedProfiles: ProfileKey[] | null,
  outputDirOverride?: string
): RenderTarget[] {
  const profiles = episode.outputProfiles;
  const targets: RenderTarget[] = [];

  if (requestedProfiles && requestedProfiles.length > 0) {
    for (const profile of requestedProfiles) {
      const cfg = profiles?.[profile];
      const compositionId = cfg?.compositionId ?? episode.renderConfig.compositionId;
      const defaultName =
        profile === "landscape"
          ? `${episode.id}-landscape-16x9.mp4`
          : profile === "portrait"
            ? `${episode.id}-portrait-9x16.mp4`
            : `${episode.id}-square-1x1.mp4`;
      const outputFile = outputDirOverride
        ? path.join(outputDirOverride, defaultName)
        : (cfg?.outputFile ??
          path.join(path.dirname(episode.renderConfig.outputFile), defaultName));
      targets.push({ profile, compositionId, outputFile });
    }
    return targets;
  }

  // Default behavior: if outputProfiles defines multiple compositions, render default renderConfig
  const fallbackOutput = outputDirOverride
    ? path.join(outputDirOverride, path.basename(episode.renderConfig.outputFile))
    : episode.renderConfig.outputFile;

  return [
    {
      profile: episode.aspectRatio,
      compositionId: episode.renderConfig.compositionId,
      outputFile: fallbackOutput,
    },
  ];
}

function applyFastStart(inputMp4: string, finalMp4: string): boolean {
  const ff = spawnSync(
    "ffmpeg",
    ["-y", "-i", inputMp4, "-c", "copy", "-movflags", "+faststart", finalMp4],
    { stdio: "inherit" }
  );
  if ((ff.status ?? 1) === 0) {
    try {
      fs.unlinkSync(inputMp4);
    } catch {
      // ignore cleanup error
    }
    return true;
  }
  // Fallback: keep raw file if ffmpeg faststart fails
  if (fs.existsSync(inputMp4)) {
    fs.renameSync(inputMp4, finalMp4);
  }
  return false;
}

function main(): void {
  const episodeArg =
    process.argv.find((a, idx) => idx >= 2 && !a.startsWith("--")) ??
    "episodes/solar-system-demo.json";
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
  const profilesFlag = parseFlag("profiles");
  const outputDirOverride = parseFlag("output-dir");
  const skipFastStart = process.argv.includes("--no-faststart");

  const requestedProfiles = profilesFlag
    ? (profilesFlag
        .split(",")
        .map((p) => p.trim().toLowerCase())
        .filter((p): p is ProfileKey =>
          p === "landscape" || p === "portrait" || p === "square"
        ))
    : null;

  const targets = resolveTargets(episode, requestedProfiles, outputDirOverride);
  const { codec, audioCodec } = episode.renderConfig;

  console.log(
    `[render-episode] Episode "${episode.title}" (${episode.id}) — ${targets.length} target(s)`
  );

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    const finalPath = path.resolve(process.cwd(), target.outputFile);
    fs.mkdirSync(path.dirname(finalPath), { recursive: true });

    const rawPath = skipFastStart
      ? finalPath
      : finalPath.replace(/\.mp4$/i, "-raw.mp4");

    console.log(
      `\n[${i + 1}/${targets.length}] Rendering profile=${target.profile} (${target.compositionId}) -> ${target.outputFile}`
    );

    const args = [
      "remotion",
      "render",
      "src/index.ts",
      target.compositionId,
      rawPath,
      `--codec=${codec}`,
      "--pixel-format=yuv420p",
      `--audio-codec=${audioCodec}`,
      "--overwrite",
    ];

    const result = spawnSync("npx", args, {
      stdio: "inherit",
      shell: true,
    });

    if ((result.status ?? 1) !== 0) {
      console.error(`[render-episode] Failed on profile=${target.profile}`);
      process.exit(result.status ?? 1);
    }

    if (!skipFastStart && rawPath !== finalPath) {
      console.log(`[render-episode] Applying FFmpeg +faststart -> ${finalPath}`);
      applyFastStart(rawPath, finalPath);
    }

    // Copy synchronized subtitles beside output MP4
    const audioDir = path.resolve(process.cwd(), "public/audio", episode.id);
    const outBase = finalPath.replace(/\.[^.]+$/, "");
    for (const ext of [".srt", ".subtitles.json"]) {
      const srcSub = path.join(audioDir, `${episode.id}${ext}`);
      if (fs.existsSync(srcSub)) {
        fs.copyFileSync(srcSub, `${outBase}${ext}`);
      }
    }
  }

  console.log(`\n[render-episode] Completed ${targets.length} target(s) successfully.`);
}

main();
