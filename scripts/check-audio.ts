import {
  detectAudioDuration,
  measureLoudness,
} from "../src/utils/audio-processing";

function main(): void {
  const target = process.argv[2];
  if (!target) {
    console.error("Usage: npm run audio:check -- <path-to-audio-or-mp4>");
    process.exit(1);
  }

  const probe = detectAudioDuration(target);
  const loudness = measureLoudness(target);

  console.log(`Audio QA Report for: ${target}`);
  console.log(`- Duration: ${probe.durationInSeconds.toFixed(3)}s`);
  console.log(`- Codec: ${probe.codecName} | Sample Rate: ${probe.sampleRateHz} Hz | Channels: ${probe.channels}`);
  console.log(`- Integrated Loudness: ${loudness.integratedLufs.toFixed(2)} LUFS (target ~ -16 LUFS)`);
  console.log(`- True Peak: ${loudness.truePeakDbtp.toFixed(2)} dBTP (limit <= -1 dBTP)`);
  console.log(`- Loudness Range (LRA): ${loudness.loudnessRangeLu.toFixed(2)} LU`);
}

main();
