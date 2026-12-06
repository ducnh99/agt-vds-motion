import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";

export interface DuckingRange {
  startFrame: number;
  endFrame: number;
}

export interface AudioTrackProps {
  /** Path relative to public/ (e.g. "audio/bgm.mp3") or absolute URL. */
  src?: string;
  startFrame?: number;
  durationInFrames?: number;
  volume?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  duckingRanges?: DuckingRange[];
  duckedVolume?: number;
  loop?: boolean;
}

export const AudioTrack: React.FC<AudioTrackProps> = ({
  src,
  startFrame = 0,
  durationInFrames,
  volume = 1,
  fadeInFrames = 0,
  fadeOutFrames = 0,
  duckingRanges = [],
  duckedVolume = 0.1,
  loop = false,
}) => {
  const { durationInFrames: compDuration } = useVideoConfig();

  if (!src) {
    return null;
  }

  const totalFrames = durationInFrames ?? Math.max(1, compDuration - startFrame);
  const resolvedSrc =
    src.startsWith("http://") || src.startsWith("https://")
      ? src
      : staticFile(src);

  const computeVolume = (localFrame: number): number => {
    let gain = volume;

    if (fadeInFrames > 0) {
      gain *= interpolate(localFrame, [0, fadeInFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }

    if (fadeOutFrames > 0) {
      gain *= interpolate(
        localFrame,
        [totalFrames - fadeOutFrames, totalFrames],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      );
    }

    const globalFrame = startFrame + localFrame;
    const isDucked = duckingRanges.some(
      (range) => globalFrame >= range.startFrame && globalFrame <= range.endFrame
    );

    if (isDucked) {
      gain = Math.min(gain, duckedVolume);
    }

    return Math.max(0, Math.min(1.5, gain));
  };

  return (
    <Sequence from={startFrame} durationInFrames={totalFrames}>
      <Audio src={resolvedSrc} volume={computeVolume} loop={loop} />
    </Sequence>
  );
};
