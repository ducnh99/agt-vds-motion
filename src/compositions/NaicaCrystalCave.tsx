import React from "react";
import { Sequence } from "remotion";
import naicaEpisodeJson from "../../episodes/ep01-naica-crystal-cave.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  NaicaScene1Hook,
  NaicaScene2Location,
  NaicaScene3Descent,
  NaicaScene4Crystals,
  NaicaScene5Scale,
  NaicaScene6Environment,
  NaicaScene7Formation,
  NaicaScene8Finale,
} from "../scenes/NaicaCrystalCaveScenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface NaicaCrystalCaveProps {
  aspectRatio?: AspectRatioKey;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
  enableAudio?: boolean;
}

const scenes = naicaEpisodeJson.scenes as Scene[];
const subtitles = naicaEpisodeJson.subtitles as SubtitleCue[];
const audioTracks = naicaEpisodeJson.audio as AudioTrackConfig[];

function renderNaicaScene(sceneId: string): React.ReactNode {
  switch (sceneId) {
    case "naica-scene-1-hook":
      return <NaicaScene1Hook />;
    case "naica-scene-2-location":
      return <NaicaScene2Location />;
    case "naica-scene-3-descent":
      return <NaicaScene3Descent />;
    case "naica-scene-4-crystals":
      return <NaicaScene4Crystals />;
    case "naica-scene-5-scale":
      return <NaicaScene5Scale />;
    case "naica-scene-6-environment":
      return <NaicaScene6Environment />;
    case "naica-scene-7-formation":
      return <NaicaScene7Formation />;
    case "naica-scene-8-finale":
    default:
      return <NaicaScene8Finale />;
  }
}

export const NaicaCrystalCave: React.FC<NaicaCrystalCaveProps> = ({
  aspectRatio = "landscape",
  enableSubtitles = true,
  subtitleMode = "minimal",
  enableAudio = true,
}) => {
  return (
    <EducationalVideoTemplate
      theme="geography"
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
          {renderNaicaScene(scene.id)}
        </Sequence>
      ))}
    </EducationalVideoTemplate>
  );
};
