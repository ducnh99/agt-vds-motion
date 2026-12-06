import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import {
  AnimatedGlobeZoom,
  EvaporationMineralBasin,
  FlamingoEcosystemOverlay,
  MicroscopicPigmentOverlay,
  MineralCrystallizationOverlay,
} from "../components/hybrid";
import { TYPOGRAPHY } from "../config/design-system";

export interface NatronSceneProps {
  durationInFrames: number;
}

type GentleMove = "push-in" | "pull-out" | "pan-right" | "pan-left" | "tilt-up";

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
        "linear-gradient(180deg, rgba(4,9,18,0.14) 0%, rgba(4,9,18,0) 24%, rgba(4,9,18,0) 70%, rgba(4,9,18,0.56) 100%)",
      pointerEvents: "none",
    }}
  />
);

/**
 * Scene 01 — REAL_MEDIA: Iconic aerial red salt-crusted Lake Natron -> East African Rift vista.
 * Strictly NO episode number, NO series numbering, NO long intro card.
 */
export const NatronScene01Hook: React.FC<NatronSceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const half = Math.round(durationInFrames * 0.54);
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
        imageSrc="images/episode-003-lake-natron/01-natron_red_aerial-lake-natron-tanzania-51419427143.jpg"
        move={isPortrait ? "tilt-up" : "push-in"}
        objectPosition={isPortrait ? "54% 50%" : "50% 50%"}
        durationInFrames={durationInFrames}
      />
      {secondOp > 0.005 && (
        <AbsoluteFill style={{ opacity: secondOp }}>
          <GentlePhotoLayer
            imageSrc="images/episode-003-lake-natron/03-natron_red_aerial-lake-natron-tanzania.jpg"
            move="pull-out"
            objectPosition="50% 50%"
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
          transform: `translateY(${interpolate(entrySafe(titleEntry), [0, 1], [14, 0])}px)`,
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
          Hồ Natron
        </div>
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: isPortrait ? 22 : 18,
            fontWeight: 600,
            letterSpacing: "0.2em",
            color: "#FDA4AF",
            textTransform: "uppercase",
            marginTop: 10,
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          Tanzania • Đới Tách Giãn Đông Phi
        </div>
      </div>
    </AbsoluteFill>
  );
};

function entrySafe(v: number): number {
  return Number.isFinite(v) ? v : 1;
}

/**
 * Scene 02 — ANIMATED_EXPLANATION (Geographic): Reuses AnimatedGlobeZoom -> Tanzania (ISO 834) & Lake Natron -> Satellite.
 */
export const NatronScene02Globe: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <AnimatedGlobeZoom
    targetCoords={[36.0, -2.42]}
    targetLabel="Hồ Natron"
    highlightCountryId="834"
    distanceArcs={[
      { from: [36.82, -1.29], label: "Biên giới Kenya" },
      { from: [36.68, -3.38], label: "Đới tách giãn Đông Phi" },
    ]}
    satelliteImageSrc="images/episode-003-lake-natron/08-satellite-lake-natron-true-color-2016-49378677431.jpg"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 03 — HYBRID (Geological & Environmental): Ol Doinyo Lengai & endorheic evaporation/alkalinity cross-section.
 */
export const NatronScene03Evaporation: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <EvaporationMineralBasin
    volcanoImageSrc="images/episode-003-lake-natron/10-ol_doinyo_lengai-ol-doinyo-lengai-tanzania.jpg"
    lakeImageSrc="images/episode-003-lake-natron/07-satellite-lake-natron-true-color-2019-49378561168.jpg"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 04 — HYBRID (Biological & Microscopic): Real red Lake Natron -> illustrative Haloarchaea & Arthrospira optical lens.
 */
export const NatronScene04Microscopic: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <MicroscopicPigmentOverlay
    lakeImageSrc="images/episode-003-lake-natron/09-satellite-lake-natron-tanzania-2017-03-06-very-ear.jpg"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 05 — HYBRID (Scientific Crystallization): Real salt-crusted shoreline + 3-stage mineral preservation animation.
 */
export const NatronScene05Crystallization: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <MineralCrystallizationOverlay
    shoreImageSrc="images/episode-003-lake-natron/16-natron_salt_shore-natron-from-south.jpg"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 06 — HYBRID (Biological Adaptation): Real Lesser Flamingo flock + Arthrospira filter-feeding stream.
 */
export const NatronScene06FlamingosFeed: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <FlamingoEcosystemOverlay
    flamingoImageSrc="images/episode-003-lake-natron/04-natron_red_aerial-flamingos-at-lake-natron-tanzania.jpg"
    mode="feeding"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 07 — HYBRID (Ecosystem Sanctuary): Real Lesser Flamingo nesting flats + alkaline predator-barrier moat (~75% global).
 */
export const NatronScene07Sanctuary: React.FC<NatronSceneProps> = ({ durationInFrames }) => (
  <FlamingoEcosystemOverlay
    flamingoImageSrc="images/episode-003-lake-natron/21-flamingos-flamingos-at-lake-natron-7-27968791403.jpg"
    mode="sanctuary"
    durationInFrames={durationInFrames}
  />
);

/**
 * Scene 08 — REAL_MEDIA Finale: Sweeping peaceful Lesser Flamingo flock across East African Rift waters.
 */
export const NatronScene08Finale: React.FC<NatronSceneProps> = ({ durationInFrames }) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 28), durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut, backgroundColor: "#060B14", overflow: "hidden" }}>
      <GentlePhotoLayer
        imageSrc="images/episode-003-lake-natron/18-flamingos-flamencos-enanos-phoeniconaias-minor-y-f.jpg"
        move="pull-out"
        objectPosition="50% 55%"
        durationInFrames={durationInFrames}
      />
      <SubtleVignette />
    </AbsoluteFill>
  );
};
