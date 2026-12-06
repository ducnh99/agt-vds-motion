import React from "react";
import { Sequence } from "remotion";
import sunlightV2Json from "../../episodes/sunlight-to-earth-v2.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  DocScene1SunEstablishing,
  DocScene2PhotonEruption,
  DocScene3CosmicExpanse,
  DocScene4EarthIllumination,
  DocScene5TimeRevelation,
  DocScene6WideFinale,
} from "../scenes/SunlightToEarthV2Scenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SunlightToEarthV2Props {
  aspectRatio?: AspectRatioKey;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  enableAudio?: boolean;
}

const scenes = sunlightV2Json.scenes as Scene[];
const subtitles = sunlightV2Json.subtitles as SubtitleCue[];
const audioTracks = sunlightV2Json.audio as AudioTrackConfig[];

function renderDocumentaryScene(sceneId: string): React.ReactNode {
  switch (sceneId) {
    case "scene-1-sun-establishing":
      return <DocScene1SunEstablishing />;
    case "scene-2-photon-eruption":
      return <DocScene2PhotonEruption />;
    case "scene-3-cosmic-expanse":
      return <DocScene3CosmicExpanse />;
    case "scene-4-earth-illumination":
      return <DocScene4EarthIllumination />;
    case "scene-5-time-revelation":
      return <DocScene5TimeRevelation />;
    case "scene-6-wide-finale":
    default:
      return <DocScene6WideFinale />;
  }
}

export const SunlightToEarthV2: React.FC<SunlightToEarthV2Props> = ({
  aspectRatio = "landscape",
  enableSubtitles = true,
  subtitleMode = "minimal",
  enableAudio = true,
}) => {
  return (
    <EducationalVideoTemplate
      theme="space"
      aspectRatio={aspectRatio}
      subtitles={subtitles}
      enableSubtitles={enableSubtitles}
      subtitleMode={subtitleMode}
      audioTracks={audioTracks}
      enableAudio={enableAudio}
      showDefaultBackground={false}
    >
      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.name}
        >
          {renderDocumentaryScene(scene.id)}
        </Sequence>
      ))}
    </EducationalVideoTemplate>
  );
};
