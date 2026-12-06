import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { springProgress } from "../animations/presets";
import { CountryHighlight, WorldMap } from "../components";
import { TYPOGRAPHY } from "../config/design-system";

type GentleMove = "push-in" | "pull-out" | "pan-right" | "pan-left" | "tilt-up";

interface SlowShot {
  imageSrc: string;
  move: GentleMove;
  weight?: number;
  brightness?: number;
  contrast?: number;
}

/**
 * Slow Cinematic Documentary multi-shot container:
 * - Each shot holds 5–8.5+ seconds with ultra-gentle continuous camera motion (4–5.5% max).
 * - Intra-scene transitions use a silky 1.0s (30-frame) sinusoidal soft dissolve.
 * - Preserves natural photography colors with only a delicate bottom vignette for subtitles.
 */
const SlowDocumentaryShots: React.FC<{
  shots: SlowShot[];
  dissolveFrames?: number;
  children?: React.ReactNode;
}> = ({ shots, dissolveFrames = 30, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const totalWeight = shots.reduce((acc, s) => acc + (s.weight ?? 1), 0);
  const ranges: Array<{ start: number; end: number }> = [];
  let cursor = 0;
  for (let i = 0; i < shots.length; i++) {
    const w = shots[i].weight ?? 1;
    const len = i === shots.length - 1 ? durationInFrames - cursor : Math.round((durationInFrames * w) / totalWeight);
    ranges.push({ start: cursor, end: cursor + len });
    cursor += len;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#060B14", overflow: "hidden" }}>
      {shots.map((shot, idx) => {
        const { start, end } = ranges[idx];
        const fadeInStart = idx === 0 ? 0 : Math.max(0, start - dissolveFrames);
        const fadeOutEnd = idx === shots.length - 1 ? durationInFrames : Math.min(durationInFrames, end + dissolveFrames);

        if (frame < fadeInStart || frame > fadeOutEnd) return null;

        // Smooth sinusoidal cross-dissolve opacity
        const opacity =
          idx === 0
            ? 1
            : interpolate(frame, [fadeInStart, start], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.inOut(Easing.sin),
              });

        // Continuous ultra-gentle camera motion across the entire visible shot span
        const t = interpolate(frame, [fadeInStart, fadeOutEnd], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.sin),
        });

        let scale = 1.04;
        let tx = 0;
        let ty = 0;
        switch (shot.move) {
          case "push-in":
            scale = interpolate(t, [0, 1], [1.0, 1.055]);
            break;
          case "pull-out":
            scale = interpolate(t, [0, 1], [1.055, 1.0]);
            break;
          case "pan-right":
            scale = 1.05;
            tx = interpolate(t, [0, 1], [20, -20]);
            break;
          case "pan-left":
            scale = 1.05;
            tx = interpolate(t, [0, 1], [-20, 20]);
            break;
          case "tilt-up":
            scale = 1.055;
            ty = interpolate(t, [0, 1], [-18, 18]);
            break;
        }

        return (
          <AbsoluteFill
            key={shot.imageSrc}
            style={{
              opacity,
              transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile(shot.imageSrc)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: `brightness(${shot.brightness ?? 0.96}) contrast(${shot.contrast ?? 1.03})`,
              }}
            />
          </AbsoluteFill>
        );
      })}

      {/* Gentle bottom-only gradient vignette for unobstructed subtitle legibility */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,9,18,0.14) 0%, rgba(4,9,18,0.0) 22%, rgba(4,9,18,0.0) 70%, rgba(4,9,18,0.52) 100%)",
          pointerEvents: "none",
        }}
      />

      {children}
    </AbsoluteFill>
  );
};

export const SocotraV2Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = springProgress(frame, fps, 14, "gentle");
  const titleFadeOut = interpolate(frame, [135, 165], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SlowDocumentaryShots
      shots={[
        { imageSrc: "images/episode-002-socotra/11-dragon_tree_wide-dracaena-cinnabari-51877701132.jpg", move: "push-in", weight: 1.1 },
        { imageSrc: "images/episode-002-socotra/20-dixam-ultimate-infinity-pool-overlooking-the-ara.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 330,
          opacity: entry * titleFadeOut,
          transform: `translateY(${interpolate(entry, [0, 1], [16, 0])}px)`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.body,
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.24em",
            color: "#FDE047",
            textTransform: "uppercase",
            marginBottom: 14,
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          NHỮNG ĐỊA ĐIỂM KỲ LẠ • TẬP 02
        </div>
        <div
          style={{
            fontFamily: TYPOGRAPHY.fontFamily.heading,
            fontSize: 70,
            fontWeight: 800,
            lineHeight: 1.08,
            color: "#FFFFFF",
            textShadow: "0 6px 28px rgba(0,0,0,0.92)",
          }}
        >
          Đảo Socotra
        </div>
      </div>
    </SlowDocumentaryShots>
  );
};

export const SocotraV2Scene02Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapEntry = springProgress(frame, fps, 12, "gentle");
  const pulse = 1 + 0.25 * Math.sin((frame / fps) * Math.PI * 1.6);

  return (
    <SlowDocumentaryShots
      shots={[
        { imageSrc: "images/episode-002-socotra/01-satellite-dust-off-socotra-island-modis-2021-08-18.jpg", move: "push-in", weight: 1.0, brightness: 0.92 },
        { imageSrc: "images/episode-002-socotra/49-hajhir-socotra-satview.jpg", move: "pull-out", weight: 1.05, brightness: 0.94 },
      ]}
    >
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 56,
          width: 410,
          height: 225,
          borderRadius: 14,
          overflow: "hidden",
          backgroundColor: "rgba(6, 15, 28, 0.84)",
          border: "1px solid rgba(148, 163, 184, 0.35)",
          boxShadow: "0 12px 32px rgba(0,0,0,0.68)",
          opacity: mapEntry,
          transform: `translateY(${interpolate(mapEntry, [0, 1], [12, 0])}px)`,
        }}
      >
        <WorldMap width={410} height={225} projectionType="naturalEarth" oceanColor="#071526" landColor="#1E3A5F" borderColor="#335C81">
          {(projection) => {
            const socotraPt = projection([53.9, 12.5]);
            return (
              <>
                <CountryHighlight countryId="887" projection={projection} color="#F59E0B" strokeColor="#FEF08A" label="Yemen" delayFrames={10} />
                {socotraPt && (
                  <g>
                    <circle cx={socotraPt[0]} cy={socotraPt[1]} r={7 * pulse} fill="none" stroke="#FDE047" strokeWidth={1.8} />
                    <circle cx={socotraPt[0]} cy={socotraPt[1]} r={2.8} fill="#FDE047" />
                  </g>
                )}
              </>
            );
          }}
        </WorldMap>
      </div>
    </SlowDocumentaryShots>
  );
};

export const SocotraV2Scene03DragonForest: React.FC = () => (
  <SlowDocumentaryShots
    shots={[
      { imageSrc: "images/episode-002-socotra/21-dixam-socotra-rokeb-di-firmihin-1.jpg", move: "pan-left", weight: 1.05 },
      { imageSrc: "images/episode-002-socotra/05-dragon_tree_wide-dragons-blood-tree-socotra-island-10941931.jpg", move: "tilt-up", weight: 1.0 },
    ]}
  />
);

export const SocotraV2Scene04EndemicFlora: React.FC = () => (
  <SlowDocumentaryShots
    shots={[
      { imageSrc: "images/episode-002-socotra/14-dragon_tree_detail-sanguis1.jpg", move: "push-in", weight: 0.95, brightness: 0.92, contrast: 1.06 },
      { imageSrc: "images/episode-002-socotra/17-desert_rose-bottle-trees-socotra-is-12448352605.jpg", move: "pan-right", weight: 1.1 },
    ]}
  />
);

export const SocotraV2Scene05PlateauMountains: React.FC = () => (
  <SlowDocumentaryShots
    shots={[
      { imageSrc: "images/episode-002-socotra/23-dixam-socotra-rokeb-di-firmihin-2.jpg", move: "pan-right", weight: 1.0 },
      { imageSrc: "images/episode-002-socotra/50-hajhir-moisture-socotra-island-12488677703.jpg", move: "tilt-up", weight: 1.05 },
    ]}
  />
);

export const SocotraV2Scene06HoqCave: React.FC = () => (
  <SlowDocumentaryShots
    shots={[
      { imageSrc: "images/episode-002-socotra/28-hoq_cave-dogub-cave-panorama.jpg", move: "push-in", weight: 1.0 },
      { imageSrc: "images/episode-002-socotra/29-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg", move: "tilt-up", weight: 1.0 },
    ]}
  />
);

export const SocotraV2Scene07DunesLagoon: React.FC = () => (
  <SlowDocumentaryShots
    shots={[
      { imageSrc: "images/episode-002-socotra/36-arher_dunes-arher-dunes-6408215547.jpg", move: "pan-left", weight: 1.0 },
      { imageSrc: "images/episode-002-socotra/40-detwah_coast-detwahlagune-gezien-vanaf-qalansyah.jpg", move: "pull-out", weight: 1.05 },
    ]}
  />
);

export const SocotraV2Scene08Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const fadeOut = interpolate(frame, [Math.max(0, durationInFrames - 28), durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <SlowDocumentaryShots
        shots={[
          { imageSrc: "images/episode-002-socotra/38-detwah_coast-socotran-sunset-11081017915.jpg", move: "pull-out", weight: 1.0 },
        ]}
      />
    </AbsoluteFill>
  );
};
