import React from "react";
import { Sequence } from "remotion";
import solarEpisodeJson from "../../episodes/solar-system-demo.json";
import type { AspectRatioKey } from "../config/video";
import {
  SolarIntroScene,
  SolarOrbitsScene,
  SolarOutroScene,
  SolarScaleScene,
} from "../scenes/SolarSystemScenes";
import { EducationalVideoTemplate } from "../templates/EducationalVideoTemplate";
import type { SubtitleCue } from "../types/episode";

export interface SolarSystemDemoProps {
  aspectRatio?: AspectRatioKey;
  enableSubtitles?: boolean;
}

const demoSubtitles: SubtitleCue[] = solarEpisodeJson.subtitles;

export const SolarSystemDemo: React.FC<SolarSystemDemoProps> = ({
  aspectRatio = "landscape",
  enableSubtitles = true,
}) => {
  return (
    <EducationalVideoTemplate
      theme="space"
      backgroundVariant="cosmos"
      aspectRatio={aspectRatio}
      subtitles={demoSubtitles}
      enableSubtitles={enableSubtitles}
      showParticles
    >
      <Sequence from={0} durationInFrames={90} name="Scene 1: Intro">
        <SolarIntroScene />
      </Sequence>

      <Sequence from={90} durationInFrames={135} name="Scene 2: Planetary Orbits">
        <SolarOrbitsScene />
      </Sequence>

      <Sequence from={225} durationInFrames={80} name="Scene 3: Size & Distance">
        <SolarScaleScene />
      </Sequence>

      <Sequence from={305} durationInFrames={55} name="Scene 4: Outro">
        <SolarOutroScene />
      </Sequence>
    </EducationalVideoTemplate>
  );
};
