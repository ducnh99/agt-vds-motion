import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema, type Episode, type SubtitleCue } from "../types/episode";
import { detectAudioDuration, normalizeLoudness } from "./audio-processing";
import { buildSubtitlesFromBoundaries, subtitlesToSrt } from "./subtitles";
import {
  createTTSProvider,
  DEFAULT_EDGE_TTS_VOICE,
  normalizeVietnameseForTTS,
  VieNeuTTSProvider,
  type SupportedTTSProviderName,
  type TTSBoundaryTimestamp,
  type TTSSynthesisRequest,
  type TTSSynthesisResult,
  type TTSVoiceOptions,
} from "./tts";

interface NarrationCacheEntry {
  hash: string;
  audioFileRelativeToPublic: string;
  durationInSeconds: number;
  wordBoundaries?: TTSBoundaryTimestamp[];
  sentenceBoundaries?: TTSBoundaryTimestamp[];
  timestampPrecision: "word" | "sentence" | "estimated";
}

type NarrationCacheManifest = Record<string, NarrationCacheEntry>;

export interface RunNarrationPipelineOptions {
  episodePath: string;
  providerName?: SupportedTTSProviderName;
  voice?: Partial<TTSVoiceOptions>;
  /** Lead-in silence frames before narration starts in each scene. */
  leadInFrames?: number;
  /** Tail-out breathing room frames after narration finishes in each scene. */
  tailOutFrames?: number;
  /** Normalize each scene voice-over to -16 LUFS / -1 dBTP. */
  normalizeAudio?: boolean;
  /** Optional pronunciation dictionary for proper nouns. */
  pronunciationDict?: Record<string, string>;
  /** Force regeneration ignoring cache. */
  force?: boolean;
}

export interface NarrationPipelineReport {
  episodeId: string;
  provider: string;
  voiceId: string;
  totalDurationInFrames: number;
  totalDurationInSeconds: number;
  generatedScenes: number;
  cachedScenes: number;
  srtPath: string;
  subtitleJsonPath: string;
  sceneAudios: Array<{
    sceneId: string;
    audioFile: string;
    durationInSeconds: number;
    startFrame: number;
    durationInFrames: number;
    cached: boolean;
    precision: "word" | "sentence" | "estimated";
  }>;
}

function computeCacheHash(payload: Record<string, unknown>): string {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex")
    .slice(0, 16);
}

export async function runNarrationPipeline(
  options: RunNarrationPipelineOptions
): Promise<NarrationPipelineReport> {
  const resolvedEpisodePath = path.resolve(options.episodePath);
  if (!fs.existsSync(resolvedEpisodePath)) {
    throw new Error(`Episode JSON not found: ${resolvedEpisodePath}`);
  }

  const rawEpisode = JSON.parse(fs.readFileSync(resolvedEpisodePath, "utf-8"));
  const episode: Episode = EpisodeSchema.parse(rawEpisode);

  const providerName: SupportedTTSProviderName =
    options.providerName ?? "vieneu-tts";
  const provider = createTTSProvider(providerName);

  const defaultVoiceId =
    providerName === "vieneu-tts"
      ? "Thanh Bình"
      : DEFAULT_EDGE_TTS_VOICE.voiceId;

  const voiceConfig: TTSVoiceOptions = {
    languageCode: options.voice?.languageCode ?? DEFAULT_EDGE_TTS_VOICE.languageCode,
    voiceId: options.voice?.voiceId ?? defaultVoiceId,
    speakingRate: options.voice?.speakingRate ?? 0.95,
    rate: options.voice?.rate ?? DEFAULT_EDGE_TTS_VOICE.rate,
    pitch: options.voice?.pitch ?? DEFAULT_EDGE_TTS_VOICE.pitch,
    volume: options.voice?.volume ?? DEFAULT_EDGE_TTS_VOICE.volume,
    outputFormat: options.voice?.outputFormat ?? DEFAULT_EDGE_TTS_VOICE.outputFormat,
  };

  const leadInFrames = options.leadInFrames ?? 10;
  const tailOutFrames = options.tailOutFrames ?? 14;
  const shouldNormalize = options.normalizeAudio ?? true;

  const episodeAudioDir = path.resolve(
    process.cwd(),
    "public/audio",
    episode.id
  );
  fs.mkdirSync(episodeAudioDir, { recursive: true });

  const cachePath = path.join(episodeAudioDir, "narration-cache.json");
  const cache: NarrationCacheManifest = fs.existsSync(cachePath)
    ? (JSON.parse(fs.readFileSync(cachePath, "utf-8")) as NarrationCacheManifest)
    : {};

  const scriptKeywords = Array.from(
    new Set(episode.script.segments.flatMap((seg) => seg.keywords ?? []))
  );

  // Pre-synthesize all uncached scenes in a single batch when using VieNeuTTSProvider (model reuse!)
  const batchResultsBySceneId = new Map<string, TTSSynthesisResult>();
  if (provider instanceof VieNeuTTSProvider) {
    const batchRequests: Array<{ sceneId: string; request: TTSSynthesisRequest }> = [];
    for (const scene of episode.scenes) {
      const normalizedText = normalizeVietnameseForTTS(
        scene.narration,
        options.pronunciationDict
      );
      const ext = voiceConfig.outputFormat === "wav" ? "wav" : "mp3";
      const fileName = `${scene.id}.${ext}`;
      const absAudioPath = path.join(episodeAudioDir, fileName);
      const hash = computeCacheHash({
        normalizedText,
        providerName,
        voiceConfig,
        shouldNormalize,
      });
      const cachedEntry = cache[scene.id];
      const isCacheHit =
        !options.force &&
        cachedEntry &&
        cachedEntry.hash === hash &&
        fs.existsSync(absAudioPath);
      if (!isCacheHit) {
        const rawTempPath = path.join(episodeAudioDir, `${scene.id}.raw.${ext}`);
        batchRequests.push({
          sceneId: scene.id,
          request: {
            text: scene.narration,
            outputPath: shouldNormalize ? rawTempPath : absAudioPath,
            voice: voiceConfig,
            pronunciationDict: options.pronunciationDict,
          },
        });
      }
    }
    if (batchRequests.length > 0) {
      const batchResults = await provider.synthesizeBatch(
        batchRequests.map((b) => b.request)
      );
      batchRequests.forEach((b, idx) => {
        batchResultsBySceneId.set(b.sceneId, batchResults[idx]);
      });
    }
  }

  let currentFrame = 0;
  let generatedScenes = 0;
  let cachedScenes = 0;

  const updatedScenes: Episode["scenes"] = [];
  const updatedNarrationSegments: Episode["narration"]["segments"] = [];
  const voiceoverAudioTracks: Episode["audio"] = [];
  const allSubtitles: SubtitleCue[] = [];
  const sceneAudios: NarrationPipelineReport["sceneAudios"] = [];

  for (const scene of episode.scenes) {
    const normalizedText = normalizeVietnameseForTTS(
      scene.narration,
      options.pronunciationDict
    );

    const ext = voiceConfig.outputFormat === "wav" ? "wav" : "mp3";
    const fileName = `${scene.id}.${ext}`;
    const absAudioPath = path.join(episodeAudioDir, fileName);
    const relPublicPath = `audio/${episode.id}/${fileName}`;

    const hash = computeCacheHash({
      normalizedText,
      providerName,
      voiceConfig,
      shouldNormalize,
    });

    const cachedEntry = cache[scene.id];
    const isCacheHit =
      !options.force &&
      cachedEntry &&
      cachedEntry.hash === hash &&
      fs.existsSync(absAudioPath);

    let realDurationSec: number;
    let wordBoundaries: TTSBoundaryTimestamp[] | undefined;
    let sentenceBoundaries: TTSBoundaryTimestamp[] | undefined;
    let precision: "word" | "sentence" | "estimated";

    if (isCacheHit) {
      cachedScenes++;
      const probe = detectAudioDuration(absAudioPath);
      realDurationSec = probe.durationInSeconds;
      wordBoundaries = cachedEntry.wordBoundaries;
      sentenceBoundaries = cachedEntry.sentenceBoundaries;
      precision = cachedEntry.timestampPrecision;
    } else {
      generatedScenes++;
      const rawTempPath = path.join(episodeAudioDir, `${scene.id}.raw.${ext}`);
      const synthResult =
        batchResultsBySceneId.get(scene.id) ??
        (await provider.synthesize({
          text: scene.narration,
          outputPath:
            shouldNormalize && !providerName.includes("mock")
              ? rawTempPath
              : absAudioPath,
          voice: voiceConfig,
          pronunciationDict: options.pronunciationDict,
        }));

      if (shouldNormalize && !synthResult.isMock) {
        normalizeLoudness(rawTempPath, absAudioPath, {
          targetLufs: -16,
          truePeakDb: -1,
          lra: 11,
          sampleRateHz: 48000,
        });
        if (fs.existsSync(rawTempPath)) {
          fs.unlinkSync(rawTempPath);
        }
        const probe = detectAudioDuration(absAudioPath);
        realDurationSec = probe.durationInSeconds;
      } else {
        realDurationSec = synthResult.durationInSeconds;
      }

      wordBoundaries = synthResult.wordBoundaries;
      sentenceBoundaries = synthResult.sentenceBoundaries;
      precision = synthResult.timestampPrecision;

      cache[scene.id] = {
        hash,
        audioFileRelativeToPublic: relPublicPath,
        durationInSeconds: realDurationSec,
        wordBoundaries,
        sentenceBoundaries,
        timestampPrecision: precision,
      };
    }

    const audioDurationFrames = Math.ceil(realDurationSec * episode.fps);
    const sceneDurationFrames = leadInFrames + audioDurationFrames + tailOutFrames;
    const audioStartFrame = currentFrame + leadInFrames;

    updatedScenes.push({
      ...scene,
      startFrame: currentFrame,
      durationInFrames: sceneDurationFrames,
    });

    updatedNarrationSegments.push({
      sceneId: scene.id,
      text: scene.narration,
      normalizedText,
      startFrame: audioStartFrame,
      durationInFrames: audioDurationFrames,
    });

    voiceoverAudioTracks.push({
      id: `vo-${scene.id}`,
      type: "voiceover",
      src: relPublicPath,
      startFrame: audioStartFrame,
      durationInFrames: audioDurationFrames,
      volume: 1.0,
      fadeInFrames: 2,
      fadeOutFrames: 3,
      loop: false,
      license:
        providerName === "edge-tts"
          ? "Microsoft Edge TTS (Experimental Online Service)"
          : "Project Narration Audio",
    });

    const sceneCues = buildSubtitlesFromBoundaries({
      sceneId: scene.id,
      audioStartFrame,
      audioDurationSec: realDurationSec,
      fps: episode.fps,
      text: scene.narration,
      keywords: scriptKeywords,
      aspectRatio: episode.aspectRatio,
      wordBoundaries,
      sentenceBoundaries,
    });
    allSubtitles.push(...sceneCues);

    sceneAudios.push({
      sceneId: scene.id,
      audioFile: relPublicPath,
      durationInSeconds: realDurationSec,
      startFrame: currentFrame,
      durationInFrames: sceneDurationFrames,
      cached: Boolean(isCacheHit),
      precision,
    });

    currentFrame += sceneDurationFrames;
  }

  // Keep any non-voiceover tracks (BGM/SFX) already configured on the episode
  const preservedNonVoTracks = episode.audio.filter(
    (track) => track.type !== "voiceover"
  );

  const updatedEpisode: Episode = EpisodeSchema.parse({
    ...episode,
    durationInFrames: currentFrame,
    scenes: updatedScenes,
    narration: {
      ...episode.narration,
      language: voiceConfig.languageCode,
      provider: providerName,
      segments: updatedNarrationSegments,
    },
    audio: [...voiceoverAudioTracks, ...preservedNonVoTracks],
    subtitles: allSubtitles,
    renderConfig: {
      ...episode.renderConfig,
      enableAudio: true,
      enableSubtitles: true,
    },
  });

  // Save cache manifest, updated episode JSON, SRT, and subtitle JSON
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2), "utf-8");
  fs.writeFileSync(
    resolvedEpisodePath,
    JSON.stringify(updatedEpisode, null, 2) + "\n",
    "utf-8"
  );

  const srtPath = path.join(episodeAudioDir, `${episode.id}.srt`);
  const subtitleJsonPath = path.join(
    episodeAudioDir,
    `${episode.id}.subtitles.json`
  );
  fs.writeFileSync(srtPath, subtitlesToSrt(allSubtitles, episode.fps), "utf-8");
  fs.writeFileSync(
    subtitleJsonPath,
    JSON.stringify(allSubtitles, null, 2) + "\n",
    "utf-8"
  );

  return {
    episodeId: episode.id,
    provider: providerName,
    voiceId: voiceConfig.voiceId ?? DEFAULT_EDGE_TTS_VOICE.voiceId,
    totalDurationInFrames: currentFrame,
    totalDurationInSeconds: Number((currentFrame / episode.fps).toFixed(2)),
    generatedScenes,
    cachedScenes,
    srtPath,
    subtitleJsonPath,
    sceneAudios,
  };
}
