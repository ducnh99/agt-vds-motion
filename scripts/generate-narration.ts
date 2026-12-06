import { runNarrationPipeline } from "../src/utils/narration-pipeline";
import type {
  SupportedTTSProviderName,
  TTSAudioOutputFormat,
} from "../src/utils/tts";

function parseArg(flag: string): string | undefined {
  const prefix = `--${flag}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

async function main(): Promise<void> {
  const episodePath = process.argv[2];
  if (!episodePath || episodePath.startsWith("--")) {
    console.error(
      "Usage: npm run generate:narration -- episodes/<file>.json [--provider=edge-tts] [--voice=vi-VN-NamMinhNeural] [--rate=-5%] [--pitch=+0Hz] [--volume=+0%] [--format=mp3|wav] [--force]"
    );
    process.exit(1);
  }

  const providerName = (parseArg("provider") ?? "vieneu-tts") as SupportedTTSProviderName;
  const defaultVoice =
    providerName === "vieneu-tts" ? "Thanh Bình" : "vi-VN-HoaiMyNeural";
  const voiceId = parseArg("voice") ?? defaultVoice;
  const speedArg = parseArg("speed");
  const speakingRate = speedArg ? Number(speedArg) : 0.95;
  const rate = parseArg("rate") ?? "-5%";
  const pitch = parseArg("pitch") ?? "+0Hz";
  const volume = parseArg("volume") ?? "+0%";
  const outputFormat = (parseArg("format") ?? "mp3") as TTSAudioOutputFormat;
  const force = process.argv.includes("--force");

  console.log(`Running narration pipeline for ${episodePath}`);
  console.log(
    `Provider: ${providerName} | Voice: ${voiceId} | Speed: ${speakingRate}x | Format: ${outputFormat}`
  );

  const report = await runNarrationPipeline({
    episodePath,
    providerName,
    voice: {
      languageCode: "vi-VN",
      voiceId,
      speakingRate,
      rate,
      pitch,
      volume,
      outputFormat,
    },
    force,
  });

  console.log("\nNarration & Subtitle Pipeline Complete:");
  console.log(
    `- Total timeline: ${report.totalDurationInFrames} frames (${report.totalDurationInSeconds}s)`
  );
  console.log(
    `- Scenes generated: ${report.generatedScenes} | Cached: ${report.cachedScenes}`
  );
  console.log(`- SRT exported: ${report.srtPath}`);
  console.log(`- JSON exported: ${report.subtitleJsonPath}`);
  for (const s of report.sceneAudios) {
    console.log(
      `  • ${s.sceneId}: ${s.durationInSeconds.toFixed(2)}s -> frames [${s.startFrame}..${s.startFrame + s.durationInFrames}] (${s.cached ? "cached" : "new"}, timing=${s.precision})`
    );
  }
}

main().catch((err) => {
  console.error("[Narration Pipeline Error]", err instanceof Error ? err.message : err);
  process.exit(1);
});
