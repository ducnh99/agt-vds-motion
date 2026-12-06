import React from "react";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import socotraV2Json from "../../episodes/episode-002-socotra-v2.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  SocotraV2Scene01Hook,
  SocotraV2Scene02Location,
  SocotraV2Scene03DragonForest,
  SocotraV2Scene04EndemicFlora,
  SocotraV2Scene05PlateauMountains,
  SocotraV2Scene06HoqCave,
  SocotraV2Scene07DunesLagoon,
  SocotraV2Scene08Finale,
} from "../scenes/SocotraV2Scenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SocotraIslandV2Props {
  aspectRatio?: AspectRatioKey;
  enableAudio?: boolean;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
}

const SCENE_COMPONENTS: React.FC[] = [
  SocotraV2Scene01Hook,
  SocotraV2Scene02Location,
  SocotraV2Scene03DragonForest,
  SocotraV2Scene04EndemicFlora,
  SocotraV2Scene05PlateauMountains,
  SocotraV2Scene06HoqCave,
  SocotraV2Scene07DunesLagoon,
  SocotraV2Scene08Finale,
];

const scenes = socotraV2Json.scenes as Scene[];
const subtitles = socotraV2Json.subtitles as SubtitleCue[];
const audioTracks = socotraV2Json.audio as AudioTrackConfig[];

/**
 * Socotra Episode 02 (v2 — Slow Cinematic Documentary):
 * - Uses official @remotion/transitions TransitionSeries with exact overlap compensation
 *   so total duration, audio tracks, and global subtitles stay 100% frame-accurate.
 * - Subtitles and audio are managed at the top-level EducationalVideoTemplate timeline
 *   OUTSIDE TransitionSeries so subtitles NEVER blink or fade during dissolves.
 */
export const SocotraIslandV2: React.FC<SocotraIslandV2Props> = ({
  aspectRatio = "landscape",
  enableAudio = true,
  enableSubtitles = true,
  subtitleMode = "minimal",
}) => {
  return (
    <EducationalVideoTemplate
      theme="nature"
      aspectRatio={aspectRatio}
      subtitles={subtitles}
      enableSubtitles={enableSubtitles}
      subtitleMode={subtitleMode}
      audioTracks={audioTracks}
      enableAudio={enableAudio}
      showDefaultBackground={false}
    >
      <TransitionSeries>
        {scenes.map((scene, index) => {
          const SceneComponent = SCENE_COMPONENTS[index];
          if (!SceneComponent) return null;

          const hasTransitionOut = index < scenes.length - 1;
          const overlapFrames = hasTransitionOut ? scene.transition.durationInFrames : 0;
          // Compensate exact overlap so scene[index + 1] starts at scene[index + 1].startFrame
          const sequenceDuration = scene.durationInFrames + overlapFrames;

          const timing =
            scene.transition.type === "soft-dissolve"
              ? springTiming({
                  config: { damping: 200 },
                  durationInFrames: overlapFrames,
                })
              : linearTiming({ durationInFrames: overlapFrames });

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={sequenceDuration} name={scene.name}>
                <SceneComponent />
              </TransitionSeries.Sequence>
              {hasTransitionOut && overlapFrames > 0 && (
                <TransitionSeries.Transition presentation={fade()} timing={timing} />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </EducationalVideoTemplate>
  );
};
