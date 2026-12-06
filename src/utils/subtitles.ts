import type { AspectRatioKey } from "../config/video";
import type { SubtitleCue } from "../types/episode";
import type { TTSBoundaryTimestamp } from "./tts";

export function formatSrtTimestamp(frame: number, fps = 30): string {
  const totalMs = Math.max(0, Math.round((frame / fps) * 1000));
  const hours = Math.floor(totalMs / 3600000);
  const minutes = Math.floor((totalMs % 3600000) / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;

  const pad2 = (n: number) => String(n).padStart(2, "0");
  const pad3 = (n: number) => String(n).padStart(3, "0");

  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)},${pad3(ms)}`;
}

export function parseSrtTimestampToFrames(timestamp: string, fps = 30): number {
  const match = timestamp
    .trim()
    .match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!match) {
    throw new Error(`Invalid SRT timestamp: "${timestamp}"`);
  }
  const [, hh, mm, ss, ms] = match;
  const totalMs =
    Number(hh) * 3600000 +
    Number(mm) * 60000 +
    Number(ss) * 1000 +
    Number(ms);
  return Math.round((totalMs / 1000) * fps);
}

export function subtitlesToSrt(cues: SubtitleCue[], fps = 30): string {
  return cues
    .map((cue, index) => {
      const start = formatSrtTimestamp(cue.startFrame, fps);
      const end = formatSrtTimestamp(cue.endFrame, fps);
      return `${index + 1}\n${start} --> ${end}\n${cue.text}`;
    })
    .join("\n\n");
}

export function parseSrtToSubtitles(srt: string, fps = 30): SubtitleCue[] {
  const blocks = srt
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean);

  return blocks.map((block, index) => {
    const lines = block.split("\n");
    const timeLineIndex = lines.findIndex((line) => line.includes("-->"));
    if (timeLineIndex === -1) {
      throw new Error(`Missing timestamp line in SRT block #${index + 1}`);
    }
    const [startRaw, endRaw] = lines[timeLineIndex].split("-->");
    const text = lines.slice(timeLineIndex + 1).join("\n").trim();

    return {
      id: `cue-${index + 1}`,
      startFrame: parseSrtTimestampToFrames(startRaw, fps),
      endFrame: parseSrtTimestampToFrames(endRaw, fps),
      text,
      highlights: [],
    };
  });
}

export function getActiveSubtitle(
  cues: SubtitleCue[],
  frame: number
): SubtitleCue | undefined {
  return cues.find((cue) => frame >= cue.startFrame && frame < cue.endFrame);
}

/**
 * Wraps Vietnamese subtitle text cleanly into at most 2 balanced lines
 * based on aspect-ratio character budgets.
 */
export function wrapVietnameseSubtitleLines(
  text: string,
  aspectRatio: AspectRatioKey = "landscape"
): string {
  const maxCharsPerLine = aspectRatio === "landscape" ? 42 : 28;
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxCharsPerLine) {
    return cleaned;
  }

  const words = cleaned.split(" ");
  let bestSplit = Math.ceil(words.length / 2);
  let bestScore = Number.POSITIVE_INFINITY;

  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(" ");
    const line2 = words.slice(i).join(" ");
    const overflow =
      Math.max(0, line1.length - maxCharsPerLine) +
      Math.max(0, line2.length - maxCharsPerLine);
    const imbalance = Math.abs(line1.length - line2.length);
    const score = overflow * 10 + imbalance;
    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }

  return `${words.slice(0, bestSplit).join(" ")}\n${words.slice(bestSplit).join(" ")}`;
}

function matchKeywords(text: string, keywords: string[]): string[] {
  const lower = text.toLowerCase();
  return keywords.filter((kw) => kw && lower.includes(kw.toLowerCase()));
}

export interface BuildSubtitlesInput {
  sceneId: string;
  audioStartFrame: number;
  audioDurationSec: number;
  fps: number;
  text: string;
  keywords?: string[];
  aspectRatio?: AspectRatioKey;
  wordBoundaries?: TTSBoundaryTimestamp[];
  sentenceBoundaries?: TTSBoundaryTimestamp[];
}

/**
 * Builds frame-accurate Vietnamese subtitle cues from TTS word/sentence
 * boundaries, falling back to proportional sentence alignment (marked as
 * precision: "estimated") when exact boundaries are unavailable.
 */
export function buildSubtitlesFromBoundaries(
  input: BuildSubtitlesInput
): SubtitleCue[] {
  const {
    sceneId,
    audioStartFrame,
    audioDurationSec,
    fps,
    text,
    keywords = [],
    aspectRatio = "landscape",
    wordBoundaries = [],
    sentenceBoundaries = [],
  } = input;

  const maxCueChars = aspectRatio === "landscape" ? 76 : 50;
  const maxAudioEndFrame = audioStartFrame + Math.max(10, Math.ceil(audioDurationSec * fps));
  const msToGlobalFrame = (ms: number) =>
    Math.min(maxAudioEndFrame, audioStartFrame + Math.round((ms / 1000) * fps));

  if (wordBoundaries.length > 0) {
    const cues: SubtitleCue[] = [];
    let group: TTSBoundaryTimestamp[] = [];

    const flushGroup = () => {
      if (group.length === 0) return;
      const rawText = group.map((w) => w.text).join(" ").replace(/\s+([,.;:!?])/g, "$1");
      const startFrame = msToGlobalFrame(group[0].offsetMs);
      const last = group[group.length - 1];
      const endFrame = Math.max(
        startFrame + 10,
        msToGlobalFrame(last.offsetMs + last.durationMs)
      );
      cues.push({
        id: `${sceneId}-sub-${cues.length + 1}`,
        startFrame,
        endFrame,
        text: wrapVietnameseSubtitleLines(rawText, aspectRatio),
        highlights: matchKeywords(rawText, keywords),
        precision: "word",
        words: group.map((w) => {
          const ws = msToGlobalFrame(w.offsetMs);
          const we = Math.max(ws + 1, msToGlobalFrame(w.offsetMs + w.durationMs));
          return { word: w.text, startFrame: ws, endFrame: we };
        }),
      });
      group = [];
    };

    for (const wb of wordBoundaries) {
      const candidateText = [...group, wb].map((w) => w.text).join(" ");
      if (group.length > 0 && candidateText.length > maxCueChars) {
        flushGroup();
      }
      group.push(wb);
      if (/[.!?…]$/.test(wb.text)) {
        flushGroup();
      }
    }
    flushGroup();

    // Prevent any frame overlap between adjacent cues
    for (let i = 1; i < cues.length; i++) {
      if (cues[i].startFrame < cues[i - 1].endFrame) {
        cues[i - 1].endFrame = Math.max(
          cues[i - 1].startFrame + 1,
          cues[i].startFrame
        );
      }
    }

    return cues;
  }

  if (sentenceBoundaries.length > 0) {
    const cues = sentenceBoundaries.map((sb, idx) => {
      const startFrame = msToGlobalFrame(sb.offsetMs);
      const endFrame = Math.max(
        startFrame + 10,
        msToGlobalFrame(sb.offsetMs + sb.durationMs)
      );
      return {
        id: `${sceneId}-sub-${idx + 1}`,
        startFrame,
        endFrame,
        text: wrapVietnameseSubtitleLines(sb.text, aspectRatio),
        highlights: matchKeywords(sb.text, keywords),
        precision: "sentence" as const,
      };
    });

    for (let i = 1; i < cues.length; i++) {
      if (cues[i].startFrame < cues[i - 1].endFrame) {
        cues[i - 1].endFrame = Math.max(
          cues[i - 1].startFrame + 1,
          cues[i].startFrame
        );
      }
    }
    return cues;
  }

  // Fallback: proportional alignment across real FFprobe audio duration
  const cleaned = text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
  const sentences = cleaned
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxCueChars) {
      chunks.push(sentence);
    } else {
      const clauses = sentence.split(/(?<=[,;:])\s+/);
      let buffer = "";
      for (const clause of clauses) {
        const next = buffer ? `${buffer} ${clause}` : clause;
        if (buffer && next.length > maxCueChars) {
          chunks.push(buffer);
          buffer = clause;
        } else {
          buffer = next;
        }
      }
      if (buffer) chunks.push(buffer);
    }
  }

  const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
  const totalAudioFrames = Math.max(chunks.length * 10, Math.round(audioDurationSec * fps));
  let cursor = audioStartFrame;

  return chunks.map((chunk, idx) => {
    const weight = chunk.length / totalChars;
    const span =
      idx === chunks.length - 1
        ? Math.max(10, audioStartFrame + totalAudioFrames - cursor)
        : Math.max(10, Math.round(totalAudioFrames * weight));
    const startFrame = cursor;
    const endFrame = startFrame + span;
    cursor = endFrame;

    return {
      id: `${sceneId}-sub-${idx + 1}`,
      startFrame,
      endFrame,
      text: wrapVietnameseSubtitleLines(chunk, aspectRatio),
      highlights: matchKeywords(chunk, keywords),
      precision: "estimated" as const,
    };
  });
}
