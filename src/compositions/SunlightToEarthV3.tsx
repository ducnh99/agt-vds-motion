import React from "react";
import { Sequence } from "remotion";
import sunlightV3Json from "../../episodes/sunlight-to-earth-v3.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  V3Scene1Sun,
  V3Scene2LightJourney,
  V3Scene3AcrossSpace,
  V3Scene4Earth,
  V3Scene5EightMinutes,
  V3Scene6Ending,
} from "../scenes/SunlightToEarthV3Scenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SunlightToEarthV3Props {
  aspectRatio?: AspectRatioKey;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  enableAudio?: boolean;
}

const scenes = sunlightV3Json.scenes as Scene[];
const subtitles = sunlightV3Json.subtitles as SubtitleCue[];
const audioTracks = sunlightV3Json.audio as AudioTrackConfig[];

function renderV3Scene(sceneId: string): React.ReactNode {
  switch (sceneId) {
    case "v3-scene-1-sun":
      return <V3Scene1Sun />;
    case "v3-scene-2-light-journey":
      return <V3Scene2LightJourney />;
    case "v3-scene-3-across-space":
      return <V3Scene3AcrossSpace />;
    case "v3-scene-4-earth":
      return <V3Scene4Earth />;
    case "v3-scene-5-eight-minutes":
      return <V3Scene5EightMinutes />;
    case "v3-scene-6-ending":
    default:
      return <V3Scene6Ending />;
  }
}

export const SunlightToEarthV3: React.FC<SunlightToEarthV3Props> = ({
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
          {renderV3Scene(scene.id)}
        </Sequence>
      ))}
    </EducationalVideoTemplate>
  );
};
