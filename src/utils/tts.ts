import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { EdgeTTS } from "@andresaya/edge-tts";
import { convertAudioFormat, detectAudioDuration } from "./audio-processing";
import {
  DEFAULT_PRONUNCIATION_DICTIONARY,
  normalizeVietnameseForTTS,
} from "./vi-normalization";

export { DEFAULT_PRONUNCIATION_DICTIONARY, normalizeVietnameseForTTS };

export type VietnameseEdgeVoice =
  | "vi-VN-NamMinhNeural"
  | "vi-VN-HoaiMyNeural";

export const SUPPORTED_VIETNAMESE_VOICES: ReadonlyArray<{
  id: VietnameseEdgeVoice;
  label: string;
  gender: "male" | "female";
  region: "north" | "south";
  locale: "vi-VN";
}> = [
  {
    id: "vi-VN-NamMinhNeural",
    label: "Nam Minh (Giọng nam miền Nam — Edge TTS chưa có giọng nam miền Bắc)",
    gender: "male",
    region: "south",
    locale: "vi-VN",
  },
  {
    id: "vi-VN-HoaiMyNeural",
    label: "Hoài My (Giọng nữ miền Bắc — Edge TTS)",
    gender: "female",
    region: "north",
    locale: "vi-VN",
  },
] as const;

export type TTSAudioOutputFormat = "mp3" | "wav";

export interface TTSVoiceOptions {
  languageCode: string;
  voiceId?: string;
  /** Numeric multiplier (e.g. 0.95) or Edge percentage string (e.g. "-5%"). */
  speakingRate?: number;
  rate?: string;
  /** Pitch string (e.g. "+0Hz", "+2Hz") or numeric offset. */
  pitch?: string | number;
  /** Volume string (e.g. "+0%", "+10%"). */
  volume?: string;
  outputFormat?: TTSAudioOutputFormat;
}

export interface TTSBoundaryTimestamp {
  text: string;
  /** Start time in milliseconds. */
  offsetMs: number;
  /** Duration in milliseconds. */
  durationMs: number;
}

export interface TTSSynthesisRequest {
  text: string;
  outputPath: string;
  voice: TTSVoiceOptions;
  /** Optional custom pronunciation overrides for proper nouns / terms. */
  pronunciationDict?: Record<string, string>;
  /** Used by ManualAudioProvider to reference a pre-recorded file. */
  sourceAudioPath?: string;
}

export interface TTSSynthesisResult {
  provider: string;
  outputPath: string;
  durationInSeconds: number;
  sampleRateHz: number;
  normalizedText: string;
  isMock: boolean;
  wordBoundaries?: TTSBoundaryTimestamp[];
  sentenceBoundaries?: TTSBoundaryTimestamp[];
  timestampPrecision: "word" | "sentence" | "estimated";
}

export interface TTSProvider {
  readonly name: string;
  synthesize(request: TTSSynthesisRequest): Promise<TTSSynthesisResult>;
}

export const DEFAULT_EDGE_TTS_VOICE: Required<
  Pick<
    TTSVoiceOptions,
    "languageCode" | "voiceId" | "rate" | "pitch" | "volume" | "outputFormat"
  >
> = {
  languageCode: "vi-VN",
  voiceId: "vi-VN-NamMinhNeural",
  rate: "-5%",
  pitch: "+0Hz",
  volume: "+0%",
  outputFormat: "mp3",
};

/**
 * Estimates spoken duration in frames for Vietnamese narration (fallback only
 * when no real audio exists yet).
 */
export function estimateNarrationDurationFrames(
  text: string,
  fps = 30,
  wordsPerSecond = 2.6
): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const seconds = Math.max(1, words / wordsPerSecond);
  return Math.ceil(seconds * fps);
}

function toRateString(voice: TTSVoiceOptions): string {
  if (voice.rate) {
    return voice.rate;
  }
  if (typeof voice.speakingRate === "number" && Number.isFinite(voice.speakingRate)) {
    const pct = Math.round((voice.speakingRate - 1) * 100);
    return `${pct >= 0 ? "+" : ""}${pct}%`;
  }
  return DEFAULT_EDGE_TTS_VOICE.rate;
}

function toPitchString(pitch?: string | number): string {
  if (typeof pitch === "string" && pitch.trim().length > 0) {
    return pitch;
  }
  if (typeof pitch === "number" && Number.isFinite(pitch)) {
    return `${pitch >= 0 ? "+" : ""}${Math.round(pitch)}Hz`;
  }
  return String(DEFAULT_EDGE_TTS_VOICE.pitch);
}

/**
 * Microsoft Edge TTS provider (experimental, zero-cost, no API key required).
 * Depends on Microsoft's online Edge Read Aloud endpoint and has no commercial SLA.
 */
export class EdgeTTSProvider implements TTSProvider {
  public readonly name = "edge-tts";
  private readonly maxRetries: number;
  private readonly retryDelayMs: number;

  constructor(options: { maxRetries?: number; retryDelayMs?: number } = {}) {
    this.maxRetries = options.maxRetries ?? 3;
    this.retryDelayMs = options.retryDelayMs ?? 1200;
  }

  async synthesize(request: TTSSynthesisRequest): Promise<TTSSynthesisResult> {
    const normalizedText = normalizeVietnameseForTTS(
      request.text,
      request.pronunciationDict
    );
    const voiceId = request.voice.voiceId ?? DEFAULT_EDGE_TTS_VOICE.voiceId;
    const rate = toRateString(request.voice);
    const pitch = toPitchString(request.voice.pitch);
    const volume = request.voice.volume ?? DEFAULT_EDGE_TTS_VOICE.volume;
    const targetFormat = request.voice.outputFormat ?? DEFAULT_EDGE_TTS_VOICE.outputFormat;

    const resolvedOut = path.resolve(request.outputPath);
    fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });

    let lastError: unknown;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const tts = new EdgeTTS({ timeout: 30000 });
        const result = await tts.generate(normalizedText, voiceId, {
          rate,
          pitch,
          volume,
          outputFormat: "audio-24khz-96kbitrate-mono-mp3",
        });

        if (!result.audio || result.audio.length === 0) {
          throw new Error("Edge TTS returned an empty audio buffer.");
        }

        if (targetFormat === "wav") {
          const tempMp3 = `${resolvedOut}.tmp.mp3`;
          fs.writeFileSync(tempMp3, result.audio);
          try {
            convertAudioFormat(tempMp3, resolvedOut, "wav");
          } finally {
            if (fs.existsSync(tempMp3)) {
              fs.unlinkSync(tempMp3);
            }
          }
        } else {
          fs.writeFileSync(resolvedOut, result.audio);
        }

        const probe = detectAudioDuration(resolvedOut);

        const wordBoundaries: TTSBoundaryTimestamp[] = (
          result.wordBoundaries ?? []
        ).map((wb) => ({
          text: wb.text,
          // Microsoft Edge TTS returns 100-nanosecond ticks; divide by 10_000 for ms
          offsetMs: Math.round(wb.offset / 10_000),
          durationMs: Math.round(wb.duration / 10_000),
        }));

        const sentenceBoundaries: TTSBoundaryTimestamp[] = (
          result.sentenceBoundaries ?? []
        ).map((sb) => ({
          text: sb.text,
          offsetMs: Math.round(sb.offset / 10_000),
          durationMs: Math.round(sb.duration / 10_000),
        }));

        const timestampPrecision =
          wordBoundaries.length > 0
            ? "word"
            : sentenceBoundaries.length > 0
              ? "sentence"
              : "estimated";

        return {
          provider: this.name,
          outputPath: resolvedOut,
          durationInSeconds: probe.durationInSeconds,
          sampleRateHz: probe.sampleRateHz,
          normalizedText,
          isMock: false,
          wordBoundaries,
          sentenceBoundaries,
          timestampPrecision,
        };
      } catch (error) {
        lastError = error;
        if (attempt < this.maxRetries) {
          await new Promise((resolve) =>
            setTimeout(resolve, this.retryDelayMs * attempt)
          );
        }
      }
    }

    throw new Error(
      `EdgeTTSProvider failed after ${this.maxRetries} attempts for voice "${voiceId}": ${
        lastError instanceof Error ? lastError.message : String(lastError)
      }`
    );
  }
}

/**
 * ManualAudioProvider imports a user-recorded or pre-generated audio file
 * and measures its real duration with FFprobe.
 */
export class ManualAudioProvider implements TTSProvider {
  public readonly name = "manual-audio";

  async synthesize(request: TTSSynthesisRequest): Promise<TTSSynthesisResult> {
    const sourcePath = path.resolve(request.sourceAudioPath ?? request.outputPath);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(
        `ManualAudioProvider could not find audio file: ${sourcePath}`
      );
    }

    const resolvedOut = path.resolve(request.outputPath);
    if (sourcePath !== resolvedOut) {
      fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
      fs.copyFileSync(sourcePath, resolvedOut);
    }

    const probe = detectAudioDuration(resolvedOut);
    return {
      provider: this.name,
      outputPath: resolvedOut,
      durationInSeconds: probe.durationInSeconds,
      sampleRateHz: probe.sampleRateHz,
      normalizedText: normalizeVietnameseForTTS(
        request.text,
        request.pronunciationDict
      ),
      isMock: false,
      timestampPrecision: "estimated",
    };
  }
}

/**
 * Zero-cost mock provider used during offline unit tests and prototyping.
 */
export class MockTTSProvider implements TTSProvider {
  public readonly name = "mock-tts";

  async synthesize(request: TTSSynthesisRequest): Promise<TTSSynthesisResult> {
    const normalizedText = normalizeVietnameseForTTS(
      request.text,
      request.pronunciationDict
    );
    const rate = request.voice.speakingRate ?? 1.0;
    const words = normalizedText.split(/\s+/).filter(Boolean);
    const durationInSeconds = Number(
      Math.max(1, words.length / (2.6 * rate)).toFixed(2)
    );

    const msPerWord = Math.round((durationInSeconds * 1000) / Math.max(1, words.length));
    const wordBoundaries: TTSBoundaryTimestamp[] = words.map((word, idx) => ({
      text: word,
      offsetMs: idx * msPerWord,
      durationMs: msPerWord,
    }));

    return {
      provider: this.name,
      outputPath: request.outputPath,
      durationInSeconds,
      sampleRateHz: 48000,
      normalizedText,
      isMock: true,
      wordBoundaries,
      timestampPrecision: "word",
    };
  }
}

/* ============================================================================
 * Future Paid Provider Configuration Contracts (No API calls, No hardcoded keys)
 * ============================================================================ */

export interface GoogleTTSConfig {
  projectId?: string;
  credentialsEnvVar?: string; // e.g. "GOOGLE_APPLICATION_CREDENTIALS"
  voiceName?: string; // e.g. "vi-VN-Neural2-A"
}

export interface AzureTTSConfig {
  regionEnvVar?: string; // e.g. "AZURE_SPEECH_REGION"
  apiKeyEnvVar?: string; // e.g. "AZURE_SPEECH_KEY"
  voiceName?: string;
}

export interface ElevenLabsTTSConfig {
  apiKeyEnvVar?: string; // e.g. "ELEVENLABS_API_KEY"
  modelId?: string; // e.g. "eleven_multilingual_v2"
  voiceId?: string;
}

export interface OpenAITTSConfig {
  apiKeyEnvVar?: string; // e.g. "OPENAI_API_KEY"
  model?: "gpt-4o-mini-tts" | "tts-1" | "tts-1-hd";
  voice?: string;
}

class UnconfiguredPaidProvider implements TTSProvider {
  public readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  async synthesize(): Promise<TTSSynthesisResult> {
    throw new Error(
      `Provider "${this.name}" is a future paid integration stub and is not enabled. Use "edge-tts", "manual-audio", or "mock-tts" instead.`
    );
  }
}

export class GoogleTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: GoogleTTSConfig;
  constructor(config: GoogleTTSConfig = {}) {
    super("google-tts");
    this.config = config;
  }
}

export class AzureTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: AzureTTSConfig;
  constructor(config: AzureTTSConfig = {}) {
    super("azure-tts");
    this.config = config;
  }
}

export class ElevenLabsTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: ElevenLabsTTSConfig;
  constructor(config: ElevenLabsTTSConfig = {}) {
    super("elevenlabs-tts");
    this.config = config;
  }
}

export class OpenAITTSProvider extends UnconfiguredPaidProvider {
  public readonly config: OpenAITTSConfig;
  constructor(config: OpenAITTSConfig = {}) {
    super("openai-tts");
    this.config = config;
  }
}

export interface VieNeuTTSConfig {
  /** Path to the isolated Python executable in .venv-vieneu. */
  pythonPath?: string;
  /** Path to scripts/vieneu_worker.py. */
  workerScriptPath?: string;
  /** Northern Vietnamese male preset (e.g. "Binh" or "Tuyen"). */
  voicePreset?: string;
}

export interface FptAiTTSConfig {
  apiKeyEnvVar?: string; // e.g. "FPT_AI_API_KEY"
  voice?: string; // e.g. "minhhoang" | "banmai"
}

export interface ViettelAiTTSConfig {
  tokenEnvVar?: string; // e.g. "VIETTEL_AI_TOKEN"
  voice?: string;
}

export interface VbeeTTSConfig {
  tokenEnvVar?: string; // e.g. "VBEE_API_TOKEN"
  appIdEnvVar?: string; // e.g. "VBEE_APP_ID"
  voiceCode?: string;
}

/**
 * Real local/offline VieNeu-TTS provider (Apache-2.0 source & v3 Turbo model).
 * Runs inside `.venv-vieneu` with model reuse for batch synthesis.
 * Never falls back to Southern voices or paid APIs.
 */
export class VieNeuTTSProvider implements TTSProvider {
  public readonly name = "vieneu-tts";
  public readonly config: Required<VieNeuTTSConfig>;

  constructor(config: VieNeuTTSConfig = {}) {
    this.config = {
      pythonPath:
        config.pythonPath ??
        path.resolve(process.cwd(), ".venv-vieneu/Scripts/python.exe"),
      workerScriptPath:
        config.workerScriptPath ??
        path.resolve(process.cwd(), "scripts/vieneu_worker.py"),
      voicePreset: config.voicePreset ?? "Thanh Bình",
    };
  }

  private ensureRuntime(): void {
    if (!fs.existsSync(this.config.pythonPath)) {
      throw new Error(
        `VieNeuTTSProvider: Python venv not found at ${this.config.pythonPath}.`
      );
    }
    if (!fs.existsSync(this.config.workerScriptPath)) {
      throw new Error(
        `VieNeuTTSProvider: Worker script not found at ${this.config.workerScriptPath}.`
      );
    }
  }

  async synthesize(request: TTSSynthesisRequest): Promise<TTSSynthesisResult> {
    const [single] = await this.synthesizeBatch([request]);
    return single;
  }

  async synthesizeBatch(
    requests: TTSSynthesisRequest[]
  ): Promise<TTSSynthesisResult[]> {
    this.ensureRuntime();
    if (requests.length === 0) return [];

    const manifestItems = requests.map((req, idx) => {
      const normalizedText = normalizeVietnameseForTTS(
        req.text,
        req.pronunciationDict
      );
      const speed = req.voice.speakingRate ?? 0.95;
      const outPath = path.resolve(req.outputPath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      return {
        id: `item-${idx}`,
        text: normalizedText,
        voiceId: req.voice.voiceId ?? this.config.voicePreset,
        outputPath: outPath.endsWith(".mp3") ? `${outPath}.wav` : outPath,
        finalPath: outPath,
        format: req.voice.outputFormat ?? (outPath.endsWith(".mp3") ? "mp3" : "wav"),
        speed,
      };
    });

    const manifestPath = path.join(
      os.tmpdir(),
      `vds-vieneu-batch-${Date.now()}.json`
    );
    fs.writeFileSync(
      manifestPath,
      JSON.stringify(manifestItems, null, 2),
      "utf-8"
    );

    try {
      const res = spawnSync(
        this.config.pythonPath,
        [this.config.workerScriptPath, "--batch", manifestPath],
        {
          encoding: "utf-8",
          windowsHide: true,
        }
      );

      if (res.status !== 0) {
        throw new Error(
          `VieNeuTTSProvider worker failed (exit ${res.status}):\n${res.stderr || res.stdout}`
        );
      }

      const results: TTSSynthesisResult[] = [];
      for (const item of manifestItems) {
        if (item.format === "mp3" && item.outputPath !== item.finalPath) {
          convertAudioFormat(item.outputPath, item.finalPath, "mp3");
          if (fs.existsSync(item.outputPath)) {
            fs.unlinkSync(item.outputPath);
          }
        }
        const probe = detectAudioDuration(item.finalPath);
        results.push({
          provider: this.name,
          outputPath: item.finalPath,
          durationInSeconds: probe.durationInSeconds,
          sampleRateHz: probe.sampleRateHz,
          normalizedText: item.text,
          isMock: false,
          timestampPrecision: "estimated",
        });
      }
      return results;
    } finally {
      if (fs.existsSync(manifestPath)) {
        fs.unlinkSync(manifestPath);
      }
    }
  }
}

export class FptAiTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: FptAiTTSConfig;
  constructor(config: FptAiTTSConfig = {}) {
    super("fpt-ai-tts");
    this.config = config;
  }
}

export class ViettelAiTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: ViettelAiTTSConfig;
  constructor(config: ViettelAiTTSConfig = {}) {
    super("viettel-ai-tts");
    this.config = config;
  }
}

export class VbeeTTSProvider extends UnconfiguredPaidProvider {
  public readonly config: VbeeTTSConfig;
  constructor(config: VbeeTTSConfig = {}) {
    super("vbee-tts");
    this.config = config;
  }
}

export type SupportedTTSProviderName =
  | "edge-tts"
  | "manual-audio"
  | "mock-tts"
  | "vieneu-tts"
  | "fpt-ai-tts"
  | "viettel-ai-tts"
  | "vbee-tts"
  | "google-tts"
  | "azure-tts"
  | "elevenlabs-tts"
  | "openai-tts";

export function createTTSProvider(name: SupportedTTSProviderName): TTSProvider {
  switch (name) {
    case "edge-tts":
      return new EdgeTTSProvider();
    case "manual-audio":
      return new ManualAudioProvider();
    case "mock-tts":
      return new MockTTSProvider();
    case "vieneu-tts":
      return new VieNeuTTSProvider();
    case "fpt-ai-tts":
      return new FptAiTTSProvider();
    case "viettel-ai-tts":
      return new ViettelAiTTSProvider();
    case "vbee-tts":
      return new VbeeTTSProvider();
    case "google-tts":
      return new GoogleTTSProvider();
    case "azure-tts":
      return new AzureTTSProvider();
    case "elevenlabs-tts":
      return new ElevenLabsTTSProvider();
    case "openai-tts":
      return new OpenAITTSProvider();
  }
}
