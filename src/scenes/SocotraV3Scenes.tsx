import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import {
  AnimatedGlobeZoom,
  BiologicalFogHarvestOverlay,
  KarstCrossSectionOverlay,
  MonsoonWindSandOverlay,
  TectonicIsolationAnimation,
  WaterStorageCutawayOverlay,
} from "../components/hybrid";
import { TYPOGRAPHY } from "../config/design-system";

type GentleMove = "push-in" | "pull-out" | "pan-right" | "pan-left" | "tilt-up";

export interface SceneDurationProps {
  durationInFrames: number;
}

const GentlePhotoLayer: React.FC<{
  imageSrc: string;
  move: GentleMove;
  durationInFrames: number;
  objectPosition?: string;
  brightness?: number;
  contrast?: number;
}> = ({ imageSrc, move, durationInFrames, objectPosition = "50% 50%", brightness = 0.96, contrast = 1.03 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  let scale = 1.04;
  let tx = 0;
  let ty = 0;
  switch (move) {
    case "push-in":
      scale = interpolate(t, [0, 1], [1.0, 1.055]);
      break;
    case "pull-out":
      scale = interpolate(t, [0, 1], [1.055, 1.0]);
      break;
    case "pan-right":
      scale = 1.05;
      tx = interpolate(t, [0, 1], [18, -18]);
      break;
    case "pan-left":
      scale = 1.05;
      tx = interpolate(t, [0, 1], [-18, 18]);
      break;
    case "tilt-up":
      scale = 1.055;
      ty = interpolate(t, [0, 1], [-16, 16]);
      break;
  }

  return (
    <AbsoluteFill style={{ transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`, transformOrigin: "center center" }}>
      <Img
        src={staticFile(imageSrc)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition,
          filter: `brightness(${brightness}) contrast(${contrast})`,
        }}
      />
    </AbsoluteFill>
  );
};

const SubtleVignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(4,9,18,0.12) 0%, rgba(4,9,18,0) 24%, rgba(4,9,18,0) 70%, rgba(4,9,18,0.54) 100%)",
      pointerEvents: "none",
    }}
  />
);

export const SocotraV3Scene01Hook: React.FC<SceneDurationProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const half = Math.round(durationInFrames * 0.52);
  const dissolve = 30;
  const secondOp = interpolate(frame, [half - dissolve, half], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const titleEntry = springProgress(frame, fps, 14, "gentle");
  const titleFadeOut = interpolate(frame, [130, 165], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <GentlePhotoLayer
        imageSrc="images/episode-002-socotra/11-dragon_tree_wide-dracaena-cinnabari-51877701132.jpg"
        move={isPortrait ? "tilt-up" : "push-in"}
        objectPosition={isPortrait ? "56% 42%" : "50% 50%"}
        durationInFrames={durationInFrames}
      />
      {secondOp > 0.005 && (
        <AbsoluteFill style={{ opacity: secondOp }}>
          <GentlePhotoLayer
            imageSrc="images/episode-002-socotra/20-dixam-ultimate-infinity-pool-overlooking-the-ara.jpg"
            move="pull-out"
            objectPosition={isPortrait ? "45% 50%" : "50% 50%"}
            durationInFrames={durationInFrames}
          />
        </AbsoluteFill>
      )}
      <SubtleVignette />
      <div
        style={{
          position: "absolute",
          left: isPortrait ? 76 : 88,
          top: isPortrait ? 236 : 345,
          opacity: titleEntry * titleFadeOut,
          transform: `translateY(${interpolate(titleEntry, [0, 1], [14, 0])}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.heading,
            fontSize: isPortrait ? 82 : 72,
            fontWeight: 800,
            lineHeight: 1.08,
            color: "#FFFFFF",
            textShadow: "0 6px 28px rgba(0,0,0,0.92)",
          }}
        >
          Đảo Socotra
        </div>
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: isPortrait ? 22 : 18,
            fontWeight: 600,
            letterSpacing: "0.2em",
            color: "#FEF08A",
            textTransform: "uppercase",
            marginTop: 10,
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          Yemen • Ấn Độ Dương
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SocotraV3Scene02Globe: React.FC<SceneDurationProps> = ({ durationInFrames }) => (
  <AnimatedGlobeZoom
    targetCoords={[53.9, 12.5]}
    targetLabel="Socotra"
    highlightCountryId="887"
    distanceArcs={[
      { from: [51.28, 11.83], label: "~240 km Sừng châu Phi" },
      { from: [52.9, 16.2], label: "~380 km Bán đảo Ả Rập" },
    ]}
    satelliteImageSrc="images/episode-002-socotra/49-hajhir-socotra-satview.jpg"
    durationInFrames={durationInFrames}
  />
);

export const SocotraV3Scene03Tectonic: React.FC<SceneDurationProps> = ({ durationInFrames }) => (
  <TectonicIsolationAnimation durationInFrames={durationInFrames} />
);

export const SocotraV3Scene04DragonBio: React.FC<SceneDurationProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const switchFrame = Math.round(durationInFrames * 0.32);
  const dissolve = 28;
  const closeOp = interpolate(frame, [switchFrame - dissolve, switchFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <GentlePhotoLayer
        imageSrc="images/episode-002-socotra/21-dixam-socotra-rokeb-di-firmihin-1.jpg"
        move="pan-left"
        objectPosition={isPortrait ? "34% 50%" : "50% 50%"}
        durationInFrames={durationInFrames}
      />
      {closeOp > 0.005 && (
        <AbsoluteFill style={{ opacity: closeOp }}>
          <GentlePhotoLayer
            imageSrc="images/episode-002-socotra/05-dragon_tree_wide-dragons-blood-tree-socotra-island-10941931.jpg"
            move="tilt-up"
            objectPosition={isPortrait ? "45% 48%" : "50% 50%"}
            durationInFrames={durationInFrames}
            brightness={0.92}
          />
          <BiologicalFogHarvestOverlay delayFrames={switchFrame - 6} durationInFrames={durationInFrames} />
        </AbsoluteFill>
      )}
      <SubtleVignette />
    </AbsoluteFill>
  );
};

export const SocotraV3Scene05DesertRose: React.FC<SceneDurationProps> = ({ durationInFrames }) => {
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      <GentlePhotoLayer
        imageSrc="images/episode-002-socotra/17-desert_rose-bottle-trees-socotra-is-12448352605.jpg"
        move="push-in"
        objectPosition={isPortrait ? "60% 52%" : "50% 50%"}
        durationInFrames={durationInFrames}
        brightness={0.93}
      />
      <WaterStorageCutawayOverlay delayFrames={16} durationInFrames={durationInFrames} />
      <SubtleVignette />
    </AbsoluteFill>
  );
};

export const SocotraV3Scene06Karst: React.FC<SceneDurationProps> = ({ durationInFrames }) => (
  <KarstCrossSectionOverlay
    mountainImageSrc="images/episode-002-socotra/50-hajhir-moisture-socotra-island-12488677703.jpg"
    caveImageSrc="images/episode-002-socotra/29-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg"
    durationInFrames={durationInFrames}
  />
);

export const SocotraV3Scene07CoastalEnv: React.FC<SceneDurationProps> = ({ durationInFrames }) => (
  <MonsoonWindSandOverlay
    dunesImageSrc="images/episode-002-socotra/36-arher_dunes-arher-dunes-6408215547.jpg"
    lagoonImageSrc="images/episode-002-socotra/40-detwah_coast-detwahlagune-gezien-vanaf-qalansyah.jpg"
    durationInFrames={durationInFrames}
  />
);

export const SocotraV3Scene08Finale: React.FC<SceneDurationProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 28), durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut, backgroundColor: "#060B14", overflow: "hidden" }}>
      <GentlePhotoLayer
        imageSrc="images/episode-002-socotra/38-detwah_coast-socotran-sunset-11081017915.jpg"
        move="pull-out"
        objectPosition={isPortrait ? "30% 52%" : "50% 50%"}
        durationInFrames={durationInFrames}
      />
      <SubtleVignette />
    </AbsoluteFill>
  );
};
