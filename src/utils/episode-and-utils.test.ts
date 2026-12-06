import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createSeededRandom } from "../animations/presets";
import { VIDEO_RESOLUTIONS, secondsToFrames } from "../config/video";
import { EpisodeSchema } from "../types/episode";
import { loadAudioCatalog } from "./audio-assets";
import {
  buildSubtitlesFromBoundaries,
  parseSrtToSubtitles,
  subtitlesToSrt,
  wrapVietnameseSubtitleLines,
} from "./subtitles";
import {
  createTTSProvider,
  DEFAULT_EDGE_TTS_VOICE,
  MockTTSProvider,
  normalizeVietnameseForTTS,
  SUPPORTED_VIETNAMESE_VOICES,
} from "./tts";

describe("VDS core schemas and utilities", () => {
  it("validates all episodes in episodes/ against EpisodeSchema", () => {
    for (const file of [
      "episodes/solar-system-demo.json",
      "episodes/sunlight-to-earth.json",
      "episodes/sunlight-to-earth-v2.json",
      "episodes/sunlight-to-earth-v3.json",
    ]) {
      const filePath = path.resolve(process.cwd(), file);
      const raw = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      const parsed = EpisodeSchema.safeParse(raw);
      expect(parsed.success, `${file} should pass EpisodeSchema`).toBe(true);
    }
  });

  it("supports landscape, portrait, and square resolutions", () => {
    expect(VIDEO_RESOLUTIONS.landscape).toMatchObject({ width: 1920, height: 1080 });
    expect(VIDEO_RESOLUTIONS.portrait).toMatchObject({ width: 1080, height: 1920 });
    expect(VIDEO_RESOLUTIONS.square).toMatchObject({ width: 1080, height: 1080 });
    expect(secondsToFrames(12, 30)).toBe(360);
  });

  it("round-trips subtitles between JSON and SRT and wraps Vietnamese lines", () => {
    const cues = [
      { id: "sub-1", startFrame: 0, endFrame: 60, text: "Hệ Mặt Trời", highlights: [] },
      { id: "sub-2", startFrame: 60, endFrame: 120, text: "8 hành tinh", highlights: [] },
    ];
    const srt = subtitlesToSrt(cues, 30);
    const parsed = parseSrtToSubtitles(srt, 30);
    expect(parsed).toHaveLength(2);
    expect(parsed[0].text).toBe("Hệ Mặt Trời");
    expect(parsed[1].startFrame).toBe(60);
    expect(parsed[1].endFrame).toBe(120);

    const wrapped = wrapVietnameseSubtitleLines(
      "Mặt Trời cách Trái Đất trung bình 149,6 triệu ki-lô-mét trong vũ trụ.",
      "portrait"
    );
    expect(wrapped).toContain("\n");
  });

  it("builds word-boundary and estimated-alignment subtitles without overlap", () => {
    const wordCues = buildSubtitlesFromBoundaries({
      sceneId: "scene-1",
      audioStartFrame: 10,
      audioDurationSec: 3,
      fps: 30,
      text: "Ánh sáng đi rất nhanh.",
      keywords: ["Ánh sáng"],
      wordBoundaries: [
        { text: "Ánh", offsetMs: 0, durationMs: 300 },
        { text: "sáng", offsetMs: 300, durationMs: 350 },
        { text: "đi", offsetMs: 650, durationMs: 250 },
        { text: "rất", offsetMs: 900, durationMs: 300 },
        { text: "nhanh.", offsetMs: 1200, durationMs: 400 },
      ],
    });
    expect(wordCues.length).toBeGreaterThan(0);
    expect(wordCues[0].precision).toBe("word");
    expect(wordCues[0].highlights).toContain("Ánh sáng");

    const estCues = buildSubtitlesFromBoundaries({
      sceneId: "scene-2",
      audioStartFrame: 0,
      audioDurationSec: 4,
      fps: 30,
      text: "Câu một rất rõ ràng. Câu hai cũng dễ hiểu.",
      keywords: ["Câu một"],
    });
    expect(estCues).toHaveLength(2);
    expect(estCues[0].precision).toBe("estimated");
    expect(estCues[1].startFrame).toBeGreaterThanOrEqual(estCues[0].endFrame);
  });

  it("normalizes Vietnamese dates/units for TTS and supports 7 TTS provider types", async () => {
    const normalized = normalizeVietnameseForTTS(
      "**Trái Đất** ngày 06/12/2026 cách Mặt Trời 149,6 triệu km (1 AU) với vận tốc 300.000 km/s."
    );
    expect(normalized).toContain("ngày 06 tháng 12 năm 2026");
    expect(normalized).toContain("ki-lô-mét");
    expect(normalized).toContain("ki-lô-mét trên giây");
    expect(normalized).toContain("đơn vị thiên văn");
    expect(normalized).not.toContain("**");

    expect(DEFAULT_EDGE_TTS_VOICE.voiceId).toBe("vi-VN-NamMinhNeural");
    expect(DEFAULT_EDGE_TTS_VOICE.rate).toBe("-5%");
    expect(SUPPORTED_VIETNAMESE_VOICES.map((v) => v.id)).toEqual([
      "vi-VN-NamMinhNeural",
      "vi-VN-HoaiMyNeural",
    ]);

    const mock = new MockTTSProvider();
    const res = await mock.synthesize({
      text: "Hệ Mặt Trời có 8 hành tinh.",
      outputPath: "public/audio/test.mp3",
      voice: { languageCode: "vi-VN", speakingRate: 1.0 },
    });
    expect(res.isMock).toBe(true);
    expect(res.timestampPrecision).toBe("word");

    // Paid stubs must throw clearly and never call external APIs
    for (const stubName of [
      "google-tts",
      "azure-tts",
      "elevenlabs-tts",
      "openai-tts",
    ] as const) {
      const stub = createTTSProvider(stubName);
      await expect(
        stub.synthesize({
          text: "Test",
          outputPath: "test.mp3",
          voice: { languageCode: "vi-VN" },
        })
      ).rejects.toThrow(/not enabled/i);
    }
  });

  it("loads the audio asset catalog cleanly even when empty", () => {
    const catalog = loadAudioCatalog();
    expect(Array.isArray(catalog.assets)).toBe(true);
  });

  it("generates deterministic seeded random sequences", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});
