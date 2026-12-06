import React from "react";
import { TransitionSeries, linearTiming, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import natronJson from "../../episodes/episode-003-lake-natron.json";
import { SocialSafeAreaGuide } from "../components/SocialSafeAreaGuide";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  type NatronSceneProps,
  NatronScene01Hook,
  NatronScene02Globe,
  NatronScene03Evaporation,
  NatronScene04Microscopic,
  NatronScene05Crystallization,
  NatronScene06FlamingosFeed,
  NatronScene07Sanctuary,
  NatronScene08Finale,
} from "../scenes/LakeNatronScenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface LakeNatronProps {
  aspectRatio?: AspectRatioKey;
  enableAudio?: boolean;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  showSafeAreaGuide?: boolean;
}

const SCENE_COMPONENTS: React.FC<NatronSceneProps>[] = [
  NatronScene01Hook,
  NatronScene02Globe,
  NatronScene03Evaporation,
  NatronScene04Microscopic,
  NatronScene05Crystallization,
  NatronScene06FlamingosFeed,
  NatronScene07Sanctuary,
  NatronScene08Finale,
];

const scenes = natronJson.scenes as Scene[];
const subtitles = natronJson.subtitles as SubtitleCue[];
const audioTracks = natronJson.audio as AudioTrackConfig[];

export const LakeNatron: React.FC<LakeNatronProps> = ({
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
