import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export interface AudioProbeInfo {
  durationInSeconds: number;
  sampleRateHz: number;
  channels: number;
  codecName: string;
  bitRate?: number;
}

export interface LoudnessStats {
  integratedLufs: number;
  truePeakDbtp: number;
  loudnessRangeLu: number;
}

export interface SilenceInterval {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export interface LoudnessTargetOptions {
  /** Target integrated loudness in LUFS (default: -16). */
  targetLufs?: number;
  /** Maximum true peak in dBTP (default: -1). */
  truePeakDb?: number;
  /** Loudness range target in LU (default: 11). */
  lra?: number;
  sampleRateHz?: number;
}

export interface MixDuckingOptions {
  musicVolume?: number;
  duckThreshold?: number;
  duckRatio?: number;
  attackMs?: number;
  releaseMs?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
  normalizeOutput?: boolean;
}

function resolveBinary(name: "ffmpeg" | "ffprobe"): string {
  const probeGlobal = spawnSync(name, ["-version"], {
    encoding: "utf-8",
    shell: true,
  });
  if (probeGlobal.status === 0) {
    return name;
  }

  const bundled = path.resolve(
    process.cwd(),
    `node_modules/@remotion/compositor-win32-x64-msvc/${name}.exe`
  );
  if (fs.existsSync(bundled)) {
    return bundled;
  }

  throw new Error(
    `Could not locate "${name}". Install FFmpeg globally or ensure Remotion compositor binaries exist.`
  );
}

function runCommandOrThrow(binary: string, args: string[]): { stdout: string; stderr: string } {
  const res = spawnSync(binary, args, {
    encoding: "utf-8",
    windowsHide: true,
  });

  if (res.error) {
    throw new Error(`Failed to execute ${binary}: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(
      `${binary} exited with code ${res.status}:\n${res.stderr || res.stdout}`
    );
  }
  return {
    stdout: res.stdout ?? "",
    stderr: res.stderr ?? "",
  };
}

/**
 * Probes exact audio duration and stream properties using FFprobe.
 */
export function detectAudioDuration(filePath: string): AudioProbeInfo {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Audio file not found: ${resolved}`);
  }

  const ffprobe = resolveBinary("ffprobe");
  const { stdout } = runCommandOrThrow(ffprobe, [
    "-v",
    "error",
    "-show_entries",
    "format=duration,bit_rate:stream=codec_name,sample_rate,channels",
    "-select_streams",
    "a:0",
    "-of",
    "json",
    resolved,
  ]);

  const parsed = JSON.parse(stdout) as {
    format?: { duration?: string; bit_rate?: string };
    streams?: Array<{
      codec_name?: string;
      sample_rate?: string;
      channels?: number;
    }>;
  };

  const duration = Number(parsed.format?.duration ?? 0);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Could not detect valid audio duration for: ${resolved}`);
  }

  const stream = parsed.streams?.[0];
  return {
    durationInSeconds: duration,
    sampleRateHz: Number(stream?.sample_rate ?? 48000),
    channels: Number(stream?.channels ?? 1),
    codecName: stream?.codec_name ?? "unknown",
    bitRate: parsed.format?.bit_rate ? Number(parsed.format.bit_rate) : undefined,
  };
}

/**
 * Measures integrated loudness (LUFS), true peak (dBTP), and LRA using FFmpeg loudnorm analysis.
 */
export function measureLoudness(filePath: string): LoudnessStats {
  const resolved = path.resolve(filePath);
  const ffmpeg = resolveBinary("ffmpeg");
  const { stderr } = runCommandOrThrow(ffmpeg, [
    "-hide_banner",
    "-i",
    resolved,
    "-af",
    "loudnorm=I=-16:TP=-1:LRA=11:print_format=json",
    "-f",
    "null",
    process.platform === "win32" ? "NUL" : "/dev/null",
  ]);

  const jsonMatch = stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Failed to parse FFmpeg loudnorm stats for ${resolved}`);
  }

  const data = JSON.parse(jsonMatch[0]) as {
    input_i: string;
    input_tp: string;
    input_lra: string;
  };

  return {
    integratedLufs: Number(data.input_i),
    truePeakDbtp: Number(data.input_tp),
    loudnessRangeLu: Number(data.input_lra),
  };
}

/**
 * Loudness normalization (EBU R128) targeting -16 LUFS and true peak <= -1 dBTP.
 */
export function normalizeLoudness(
  inputPath: string,
  outputPath: string,
  options: LoudnessTargetOptions = {}
): string {
  const targetLufs = options.targetLufs ?? -16;
  const truePeakDb = options.truePeakDb ?? -1;
  const lra = options.lra ?? 11;
  const sampleRateHz = options.sampleRateHz ?? 48000;

  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const ffmpeg = resolveBinary("ffmpeg");
  runCommandOrThrow(ffmpeg, [
    "-y",
    "-v",
    "error",
    "-i",
    path.resolve(inputPath),
    "-af",
    `loudnorm=I=${targetLufs}:TP=${truePeakDb}:LRA=${lra}`,
    "-ar",
    String(sampleRateHz),
    resolvedOut,
  ]);

  return resolvedOut;
}

/**
 * Simple peak volume adjustment / normalization using FFmpeg volume filter.
 */
export function normalizeAudioPeak(
  inputPath: string,
  outputPath: string,
  gainDb = 0
): string {
  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const ffmpeg = resolveBinary("ffmpeg");
  runCommandOrThrow(ffmpeg, [
    "-y",
    "-v",
    "error",
    "-i",
    path.resolve(inputPath),
    "-af",
    `volume=${gainDb}dB,alimiter=limit=0.89`,
    resolvedOut,
  ]);

  return resolvedOut;
}

/**
 * Trims an audio file between startSec and endSec without disturbing natural pauses inside the range.
 */
export function trimAudio(
  inputPath: string,
  outputPath: string,
  startSec: number,
  endSec?: number
): string {
  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const ffmpeg = resolveBinary("ffmpeg");
  const args = ["-y", "-v", "error", "-ss", String(Math.max(0, startSec)), "-i", path.resolve(inputPath)];
  if (typeof endSec === "number" && endSec > startSec) {
    args.push("-to", String(endSec));
  }
  args.push(resolvedOut);

  runCommandOrThrow(ffmpeg, args);
  return resolvedOut;
}

/**
 * Applies smooth fade-in and/or fade-out curves to an audio file.
 */
export function applyAudioFade(
  inputPath: string,
  outputPath: string,
  options: { fadeInSec?: number; fadeOutSec?: number }
): string {
  const { durationInSeconds } = detectAudioDuration(inputPath);
  const filters: string[] = [];

  if (options.fadeInSec && options.fadeInSec > 0) {
    filters.push(`afade=t=in:st=0:d=${options.fadeInSec}`);
  }
  if (options.fadeOutSec && options.fadeOutSec > 0) {
    const startOut = Math.max(0, durationInSeconds - options.fadeOutSec);
    filters.push(`afade=t=out:st=${startOut.toFixed(3)}:d=${options.fadeOutSec}`);
  }

  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const ffmpeg = resolveBinary("ffmpeg");
  const args = ["-y", "-v", "error", "-i", path.resolve(inputPath)];
  if (filters.length > 0) {
    args.push("-af", filters.join(","));
  }
  args.push(resolvedOut);

  runCommandOrThrow(ffmpeg, args);
  return resolvedOut;
}

/**
 * Concatenates multiple audio clips in order using FFmpeg filter_complex.
 */
export function concatenateAudios(
  inputPaths: string[],
  outputPath: string
): string {
  if (inputPaths.length === 0) {
    throw new Error("concatenateAudios requires at least one input file.");
  }

  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const ffmpeg = resolveBinary("ffmpeg");
  const args: string[] = ["-y", "-v", "error"];
  for (const file of inputPaths) {
    args.push("-i", path.resolve(file));
  }

  const concatInputs = inputPaths.map((_, i) => `[${i}:a]`).join("");
  args.push(
    "-filter_complex",
    `${concatInputs}concat=n=${inputPaths.length}:v=0:a=1[outa]`,
    "-map",
    "[outa]",
    resolvedOut
  );

  runCommandOrThrow(ffmpeg, args);
  return resolvedOut;
}

/**
 * Detects silence intervals in an audio file using FFmpeg silencedetect.
 */
export function detectSilence(
  filePath: string,
  options: { noiseDb?: number; minDurationSec?: number } = {}
): SilenceInterval[] {
  const noiseDb = options.noiseDb ?? -35;
  const minDurationSec = options.minDurationSec ?? 0.35;
  const ffmpeg = resolveBinary("ffmpeg");

  const { stderr } = runCommandOrThrow(ffmpeg, [
    "-hide_banner",
    "-i",
    path.resolve(filePath),
    "-af",
    `silencedetect=noise=${noiseDb}dB:d=${minDurationSec}`,
    "-f",
    "null",
    process.platform === "win32" ? "NUL" : "/dev/null",
  ]);

  const intervals: SilenceInterval[] = [];
  let currentStart: number | null = null;

  for (const line of stderr.split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*([\d.]+)/);
    if (startMatch) {
      currentStart = Number(startMatch[1]);
      continue;
    }
    const endMatch = line.match(
      /silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/
    );
    if (endMatch && currentStart !== null) {
      intervals.push({
        startSec: currentStart,
        endSec: Number(endMatch[1]),
        durationSec: Number(endMatch[2]),
      });
      currentStart = null;
    }
  }

  return intervals;
}

/**
 * Mixes background music under narration with automatic sidechain audio ducking
 * and optional -16 LUFS / -1 dBTP loudness normalization.
 */
export function mixBackgroundMusic(
  voicePath: string,
  musicPath: string,
  outputPath: string,
  options: MixDuckingOptions = {}
): string {
  const musicVolume = options.musicVolume ?? 0.22;
  const duckThreshold = options.duckThreshold ?? 0.03;
  const duckRatio = options.duckRatio ?? 6;
  const attackMs = options.attackMs ?? 40;
  const releaseMs = options.releaseMs ?? 350;
  const fadeInSec = options.fadeInSec ?? 0.8;
  const fadeOutSec = options.fadeOutSec ?? 1.2;
  const normalizeOutput = options.normalizeOutput ?? true;

  const voiceInfo = detectAudioDuration(voicePath);
  const fadeOutStart = Math.max(0, voiceInfo.durationInSeconds - fadeOutSec);

  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

  const filterParts = [
    `[1:a]aloop=loop=-1:size=2e+09,atrim=0:${voiceInfo.durationInSeconds.toFixed(3)},volume=${musicVolume},afade=t=in:st=0:d=${fadeInSec},afade=t=out:st=${fadeOutStart.toFixed(3)}:d=${fadeOutSec}[bgm]`,
    `[0:a]asplit=2[voice_main][voice_sc]`,
    `[bgm][voice_sc]sidechaincompress=threshold=${duckThreshold}:ratio=${duckRatio}:attack=${attackMs}:release=${releaseMs}[bgm_ducked]`,
    `[voice_main][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=2${normalizeOutput ? ",loudnorm=I=-16:TP=-1:LRA=11" : ""}[outa]`,
  ];

  const ffmpeg = resolveBinary("ffmpeg");
  runCommandOrThrow(ffmpeg, [
    "-y",
    "-v",
    "error",
    "-i",
    path.resolve(voicePath),
    "-i",
    path.resolve(musicPath),
    "-filter_complex",
    filterParts.join(";"),
    "-map",
    "[outa]",
    "-ar",
    "48000",
    resolvedOut,
  ]);

  return resolvedOut;
}

/**
 * Converts an audio file to MP3 or WAV using FFmpeg.
 */
export function convertAudioFormat(
  inputPath: string,
  outputPath: string,
  format: "mp3" | "wav"
): string {
  const resolvedOut = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  const ffmpeg = resolveBinary("ffmpeg");

  const args = ["-y", "-v", "error", "-i", path.resolve(inputPath)];
  if (format === "wav") {
    args.push("-acodec", "pcm_s16le", "-ar", "48000");
  } else {
    args.push("-acodec", "libmp3lame", "-b:a", "192k", "-ar", "48000");
  }
  args.push(resolvedOut);

  runCommandOrThrow(ffmpeg, args);
  return resolvedOut;
}
