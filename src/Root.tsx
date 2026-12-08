import React from "react";
import { Composition, Folder, Still } from "remotion";
import { IllustrationShowcase, CharacterDesignSheet, illustrationShowcaseSchema } from './compositions/IllustrationShowcase';
import sunlightEpisodeJson from "../episodes/sunlight-to-earth.json";
import sunlightV2EpisodeJson from "../episodes/sunlight-to-earth-v2.json";
import sunlightV3EpisodeJson from "../episodes/sunlight-to-earth-v3.json";
import naicaEpisodeJson from "../episodes/ep01-naica-crystal-cave.json";
import socotraEpisodeJson from "../episodes/episode-002-socotra.json";
import socotraV2EpisodeJson from "../episodes/episode-002-socotra-v2.json";
import socotraV3EpisodeJson from "../episodes/episode-002-socotra-v3.json";
import natronEpisodeJson from "../episodes/episode-003-lake-natron.json";
import { DEFAULT_VIDEO_CONFIG, VIDEO_RESOLUTIONS } from "./config/video";
import { SolarSystemDemo } from "./compositions/SolarSystemDemo";
import { SunlightToEarth } from "./compositions/SunlightToEarth";
import { SunlightToEarthV2 } from "./compositions/SunlightToEarthV2";
import { SunlightToEarthV3 } from "./compositions/SunlightToEarthV3";
import { NaicaCrystalCave } from "./compositions/NaicaCrystalCave";
import { SocotraIsland } from "./compositions/SocotraIsland";
import { SocotraIslandV2 } from "./compositions/SocotraIslandV2";
import { SocotraIslandV3 } from "./compositions/SocotraIslandV3";
import { LakeNatron } from "./compositions/LakeNatron";

export const RemotionRoot: React.FC = () => {
  const landscape = VIDEO_RESOLUTIONS.landscape;
  const portrait = VIDEO_RESOLUTIONS.portrait;
  const square = VIDEO_RESOLUTIONS.square;

  return (
    <>
      <Folder name="Illustration-Library">
        <Composition id="StorybookActingLandscape" component={IllustrationShowcase} schema={illustrationShowcaseSchema} width={1920} height={1080} fps={30} durationInFrames={360} defaultProps={{ motionMode: 'smooth' as const }} />
        <Composition id="StorybookActingPortrait" component={IllustrationShowcase} schema={illustrationShowcaseSchema} width={1080} height={1920} fps={30} durationInFrames={360} defaultProps={{ motionMode: 'smooth' as const }} />
        <Composition id="StorybookActingSquare" component={IllustrationShowcase} schema={illustrationShowcaseSchema} width={1080} height={1080} fps={30} durationInFrames={360} defaultProps={{ motionMode: 'smooth' as const }} />
        <Composition id="CelActingLandscape" component={IllustrationShowcase} schema={illustrationShowcaseSchema} width={1920} height={1080} fps={30} durationInFrames={360} defaultProps={{ motionMode: 'cel' as const }} />
        <Still id="CharacterDesignSheet" component={CharacterDesignSheet} width={1920} height={1080} />
      </Folder>
      <Composition
        id="SolarSystemDemo"
        component={SolarSystemDemo}
        durationInFrames={360}
        fps={DEFAULT_VIDEO_CONFIG.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
        }}
      />

      <Composition
        id="SolarSystemDemoPortrait"
        component={SolarSystemDemo}
        durationInFrames={360}
        fps={DEFAULT_VIDEO_CONFIG.fps}
        width={portrait.width}
        height={portrait.height}
        defaultProps={{
          aspectRatio: "portrait" as const,
          enableSubtitles: true,
        }}
      />

      <Composition
        id="SolarSystemDemoSquare"
        component={SolarSystemDemo}
        durationInFrames={360}
        fps={DEFAULT_VIDEO_CONFIG.fps}
        width={square.width}
        height={square.height}
        defaultProps={{
          aspectRatio: "square" as const,
          enableSubtitles: true,
        }}
      />

      <Composition
        id="SunlightToEarth"
        component={SunlightToEarth}
        durationInFrames={sunlightEpisodeJson.durationInFrames}
        fps={sunlightEpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          enableAudio: true,
        }}
      />

      <Composition
        id="SunlightToEarthV2"
        component={SunlightToEarthV2}
        durationInFrames={sunlightV2EpisodeJson.durationInFrames}
        fps={sunlightV2EpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
        }}
      />

      <Composition
        id="SunlightToEarthV3"
        component={SunlightToEarthV3}
        durationInFrames={sunlightV3EpisodeJson.durationInFrames}
        fps={sunlightV3EpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
        }}
      />

      <Composition
        id="NaicaCrystalCaveEp01"
        component={NaicaCrystalCave}
        durationInFrames={naicaEpisodeJson.durationInFrames}
        fps={naicaEpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
        }}
      />

      <Composition
        id="SocotraIslandEp02"
        component={SocotraIsland}
        durationInFrames={socotraEpisodeJson.durationInFrames}
        fps={socotraEpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
        }}
      />

      <Composition
        id="SocotraIslandEp02V2"
        component={SocotraIslandV2}
        durationInFrames={socotraV2EpisodeJson.durationInFrames}
        fps={socotraV2EpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
        }}
      />

      <Composition
        id="SocotraIslandEp02V3"
        component={SocotraIslandV3}
        durationInFrames={socotraV3EpisodeJson.durationInFrames}
        fps={socotraV3EpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
          showSafeAreaGuide: false,
        }}
      />

      <Composition
        id="SocotraIslandEp02V3Portrait"
        component={SocotraIslandV3}
        durationInFrames={socotraV3EpisodeJson.durationInFrames}
        fps={socotraV3EpisodeJson.fps}
        width={portrait.width}
        height={portrait.height}
        defaultProps={{
          aspectRatio: "portrait" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
          showSafeAreaGuide: false,
        }}
      />

      <Composition
        id="LakeNatronEp03Landscape"
        component={LakeNatron}
        durationInFrames={natronEpisodeJson.durationInFrames}
        fps={natronEpisodeJson.fps}
        width={landscape.width}
        height={landscape.height}
        defaultProps={{
          aspectRatio: "landscape" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
          showSafeAreaGuide: false,
        }}
      />

      <Composition
        id="LakeNatronEp03Portrait"
        component={LakeNatron}
        durationInFrames={natronEpisodeJson.durationInFrames}
        fps={natronEpisodeJson.fps}
        width={portrait.width}
        height={portrait.height}
        defaultProps={{
          aspectRatio: "portrait" as const,
          enableSubtitles: true,
          subtitleMode: "minimal" as const,
          enableAudio: true,
          showSafeAreaGuide: false,
        }}
      />
    </>
  );
};
