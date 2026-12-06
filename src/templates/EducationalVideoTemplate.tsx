import React from "react";
import { AbsoluteFill } from "remotion";
import {
  AnimatedBackground,
  AudioTrack,
  ParticleEffect,
  Subtitle,
} from "../components";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey, ThemeKey } from "../config/video";
import type { AudioTrackConfig, SubtitleCue } from "../types/episode";

export interface EducationalVideoTemplateProps {
  theme?: ThemeKey;
  backgroundVariant?: "cosmos" | "grid" | "gradient";
  aspectRatio?: AspectRatioKey;
  subtitles?: SubtitleCue[];
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  audioTracks?: AudioTrackConfig[];
  enableAudio?: boolean;
  showParticles?: boolean;
  showDefaultBackground?: boolean;
  children: React.ReactNode;
}

export const EducationalVideoTemplate: React.FC<EducationalVideoTemplateProps> = ({
  theme = "space",
  backgroundVariant = "cosmos",
  aspectRatio,
  subtitles = [],
  enableSubtitles = true,
  subtitleMode = "minimal",
  audioTracks = [],
  enableAudio = false,
  showParticles = true,
  showDefaultBackground = true,
  children,
}) => {
  const voiceRanges = audioTracks
    .filter((t) => t.type === "voiceover")
    .map((t) => ({
      startFrame: t.startFrame,
      endFrame: t.startFrame + (t.durationInFrames ?? 300),
    }));

  return (
    <AbsoluteFill>
      {showDefaultBackground ? (
        <AnimatedBackground theme={theme} variant={backgroundVariant} />
      ) : null}
      {showDefaultBackground && showParticles ? (
        <ParticleEffect count={36} opacity={0.35} />
      ) : null}

      <AbsoluteFill>{children}</AbsoluteFill>

      {enableSubtitles && subtitleMode !== "none" && subtitles.length > 0 ? (
        <Subtitle
          cues={subtitles}
          aspectRatio={aspectRatio}
          mode={subtitleMode}
        />
      ) : null}

      {enableAudio
        ? audioTracks.map((track) => (
            <AudioTrack
              key={track.id}
              src={track.src}
              startFrame={track.startFrame}
              durationInFrames={track.durationInFrames}
              volume={track.volume}
              fadeInFrames={track.fadeInFrames}
              fadeOutFrames={track.fadeOutFrames}
              loop={track.loop}
              duckingRanges={track.type === "bgm" ? voiceRanges : []}
            />
          ))
        : null}
    </AbsoluteFill>
  );
};
