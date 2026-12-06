import React from "react";
import { Sequence } from "remotion";
import sunlightEpisodeJson from "../../episodes/sunlight-to-earth.json";
import type { AspectRatioKey } from "../config/video";
import {
  SunlightAnswerScene,
  SunlightHookScene,
  SunlightJourneyScene,
  SunlightOutroScene,
} from "../scenes/SunlightToEarthScenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SunlightToEarthProps {
  aspectRatio?: AspectRatioKey;
  enableSubtitles?: boolean;
  enableAudio?: boolean;
}

const scenes = sunlightEpisodeJson.scenes as Scene[];
const subtitles = sunlightEpisodeJson.subtitles as SubtitleCue[];
const audioTracks = sunlightEpisodeJson.audio as AudioTrackConfig[];

function renderSceneById(sceneId: string): React.ReactNode {
  switch (sceneId) {
    case "scene-hook":
      return <SunlightHookScene />;
    case "scene-journey":
      return <SunlightJourneyScene />;
    case "scene-answer":
      return <SunlightAnswerScene />;
    case "scene-outro":
    default:
      return <SunlightOutroScene />;
  }
}

export const SunlightToEarth: React.FC<SunlightToEarthProps> = ({
  aspectRatio = "landscape",
  enableSubtitles = true,
  enableAudio = true,
}) => {
  return (
    <EducationalVideoTemplate
      theme="space"
      backgroundVariant="cosmos"
      aspectRatio={aspectRatio}
      subtitles={subtitles}
      enableSubtitles={enableSubtitles}
      audioTracks={audioTracks}
      enableAudio={enableAudio}
      showParticles
    >
      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.name}
        >
          {renderSceneById(scene.id)}
        </Sequence>
      ))}
    </EducationalVideoTemplate>
  );
};
