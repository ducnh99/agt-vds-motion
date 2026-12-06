import React from "react";
import { Sequence } from "remotion";
import socotraJson from "../../episodes/episode-002-socotra.json";
import type { SubtitleDisplayMode } from "../config/design-system";
import type { AspectRatioKey } from "../config/video";
import {
  SocotraScene01Hook,
  SocotraScene02Overview,
  SocotraScene03Location,
  SocotraScene04Isolation,
  SocotraScene05DragonForest,
  SocotraScene06Canopy,
  SocotraScene07Resin,
  SocotraScene08DesertRose,
  SocotraScene09Dixam,
  SocotraScene10Hajhir,
  SocotraScene11HoqCave,
  SocotraScene12Arher,
  SocotraScene13Detwah,
  SocotraScene14Biodiversity,
  SocotraScene15Finale,
} from "../scenes/SocotraScenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { AudioTrackConfig, Scene, SubtitleCue } from "../types/episode";

export interface SocotraIslandProps {
  aspectRatio?: AspectRatioKey;
  enableAudio?: boolean;
  enableSubtitles?: boolean;
  subtitleMode?: SubtitleDisplayMode;
}

const SCENE_COMPONENTS: React.FC[] = [
  SocotraScene01Hook,
  SocotraScene02Overview,
  SocotraScene03Location,
  SocotraScene04Isolation,
  SocotraScene05DragonForest,
  SocotraScene06Canopy,
  SocotraScene07Resin,
  SocotraScene08DesertRose,
  SocotraScene09Dixam,
  SocotraScene10Hajhir,
  SocotraScene11HoqCave,
  SocotraScene12Arher,
  SocotraScene13Detwah,
  SocotraScene14Biodiversity,
  SocotraScene15Finale,
];

const scenes = socotraJson.scenes as Scene[];
const subtitles = socotraJson.subtitles as SubtitleCue[];
const audioTracks = socotraJson.audio as AudioTrackConfig[];

export const SocotraIsland: React.FC<SocotraIslandProps> = ({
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
      {scenes.map((scene, index) => {
        const SceneComponent = SCENE_COMPONENTS[index];
        if (!SceneComponent) return null;
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationInFrames}
            name={scene.name}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </EducationalVideoTemplate>
  );
};
