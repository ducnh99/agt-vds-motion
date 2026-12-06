import React from "react";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import socotraV3Json from "../../episodes/episode-002-socotra-v3.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  type SceneDurationProps,
  SocotraV3Scene01Hook,
  SocotraV3Scene02Globe,
  SocotraV3Scene03Tectonic,
  SocotraV3Scene04DragonBio,
  SocotraV3Scene05DesertRose,
  SocotraV3Scene06Karst,
  SocotraV3Scene07CoastalEnv,
  SocotraV3Scene08Finale,
} from "../scenes/SocotraV3Scenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import { SocialSafeAreaGuide } from "../components/SocialSafeAreaGuide";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SocotraIslandV3Props {
  aspectRatio?: AspectRatioKey;
  enableAudio?: boolean;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  /** QA/Preview-ONLY flag to visualize TikTok/Shorts/Reels safe zones. Always false in final render. */
  showSafeAreaGuide?: boolean;
}

const SCENE_COMPONENTS: React.FC<SceneDurationProps>[] = [
  SocotraV3Scene01Hook,
  SocotraV3Scene02Globe,
  SocotraV3Scene03Tectonic,
  SocotraV3Scene04DragonBio,
  SocotraV3Scene05DesertRose,
  SocotraV3Scene06Karst,
  SocotraV3Scene07CoastalEnv,
  SocotraV3Scene08Finale,
];

const scenes = socotraV3Json.scenes as Scene[];
const subtitles = socotraV3Json.subtitles as SubtitleCue[];
const audioTracks = socotraV3Json.audio as AudioTrackConfig[];

export const SocotraIslandV3: React.FC<SocotraIslandV3Props> = ({
  aspectRatio = "landscape",
  enableAudio = true,
  enableSubtitles = true,
  subtitleMode = "minimal",
  showSafeAreaGuide = false,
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
          const sequenceDuration = scene.durationInFrames + overlapFrames;

          const timing =
            scene.transition.type === "soft-dissolve"
              ? springTiming({ config: { damping: 200 }, durationInFrames: overlapFrames })
              : linearTiming({ durationInFrames: overlapFrames });

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={sequenceDuration} name={scene.name}>
                <SceneComponent durationInFrames={sequenceDuration} />
              </TransitionSeries.Sequence>
              {hasTransitionOut && overlapFrames > 0 && (
                <TransitionSeries.Transition presentation={fade()} timing={timing} />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      {showSafeAreaGuide && <SocialSafeAreaGuide />}
    </EducationalVideoTemplate>
  );
};
