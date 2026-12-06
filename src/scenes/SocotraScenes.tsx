import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION_EASINGS, springProgress } from "../animations/presets";
import { CountryHighlight, DocumentaryLabel, SceneTransition, WorldMap } from "../components";
import { TYPOGRAPHY } from "../config/design-system";

type CameraMove = "push-in" | "pull-out" | "pan-right" | "pan-left" | "tilt-up" | "tilt-down";

interface DocumentaryShot {
  imageSrc: string;
  move: CameraMove;
  weight?: number;
  brightness?: number;
  contrast?: number;
}

/**
 * Renders a multi-shot sequence of distinct real photographs inside a single scene,
 * using smooth documentary crossfades and varied camera choreography (never a static slideshow).
 */
const MultiShotDocumentary: React.FC<{
  shots: DocumentaryShot[];
  crossfadeFrames?: number;
  children?: React.ReactNode;
}> = ({ shots, crossfadeFrames = 12, children }) => {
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
        const fadeInStart = idx === 0 ? 0 : Math.max(0, start - crossfadeFrames);
        const fadeOutEnd = idx === shots.length - 1 ? durationInFrames : Math.min(durationInFrames, end + crossfadeFrames);

        if (frame < fadeInStart || frame > fadeOutEnd) return null;

        const opacity =
          idx === 0
            ? 1
            : interpolate(frame, [fadeInStart, start], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

        const shotDur = Math.max(1, fadeOutEnd - fadeInStart);
        const t = interpolate(frame, [fadeInStart, fadeOutEnd], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: MOTION_EASINGS.standard,
        });

        let scale = 1.04;
        let tx = 0;
        let ty = 0;
        switch (shot.move) {
          case "push-in":
            scale = interpolate(t, [0, 1], [1.0, 1.09]);
            break;
          case "pull-out":
            scale = interpolate(t, [0, 1], [1.09, 1.0]);
            break;
          case "pan-right":
            scale = 1.07;
            tx = interpolate(t, [0, 1], [26, -26]);
            break;
          case "pan-left":
            scale = 1.07;
            tx = interpolate(t, [0, 1], [-26, 26]);
            break;
          case "tilt-up":
            scale = 1.08;
            ty = interpolate(t, [0, 1], [-24, 24]);
            break;
          case "tilt-down":
            scale = 1.08;
            ty = interpolate(t, [0, 1], [24, -24]);
            break;
        }

        return (
          <AbsoluteFill
            key={`${shot.imageSrc}-${shotDur}`}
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
                filter: `brightness(${shot.brightness ?? 0.96}) contrast(${shot.contrast ?? 1.04})`,
              }}
            />
          </AbsoluteFill>
        );
      })}

      {/* Subtle natural documentary vignette for subtitle legibility */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,9,18,0.22) 0%, rgba(4,9,18,0.0) 24%, rgba(4,9,18,0.0) 68%, rgba(4,9,18,0.52) 100%)",
          pointerEvents: "none",
        }}
      />

      {children}
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <SceneTransition type="fade" enterFrames={10} exitFrames={10} durationInFrames={durationInFrames}>
      {children}
    </SceneTransition>
  );
};

export const SocotraScene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = springProgress(frame, fps, 10, "smooth");

  return (
    <SceneWrap>
      <MultiShotDocumentary
        shots={[
          { imageSrc: "images/episode-002-socotra/11-dragon_tree_wide-dracaena-cinnabari-51877701132.jpg", move: "push-in", weight: 1.1 },
          { imageSrc: "images/episode-002-socotra/13-dragon_tree_wide-dragon-blood-trees-in-socotra-island-yemen.jpg", move: "pan-right", weight: 1.0 },
        ]}
      >
        <div
          style={{
            position: "absolute",
            left: 88,
            top: 330,
            opacity: entry,
            transform: `translateY(${interpolate(entry, [0, 1], [20, 0])}px)`,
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
      </MultiShotDocumentary>
    </SceneWrap>
  );
};

export const SocotraScene02Overview: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/02-satellite-the-southern-coast-of-yemeni-s-island-of-s.jpg", move: "pan-left", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/20-dixam-ultimate-infinity-pool-overlooking-the-ara.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Socotra, Yemen" caption="Tây bắc Ấn Độ Dương" x={92} y={118} delayFrames={14} accentColor="#FEF08A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene03Location: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mapEntry = springProgress(frame, fps, 6, "snappy");
  const pulse = 1 + 0.3 * Math.sin((frame / fps) * Math.PI * 2.2);

  return (
    <SceneWrap>
      <MultiShotDocumentary
        shots={[
          { imageSrc: "images/episode-002-socotra/01-satellite-dust-off-socotra-island-modis-2021-08-18.jpg", move: "push-in", weight: 1.0, brightness: 0.9 },
          { imageSrc: "images/episode-002-socotra/49-hajhir-socotra-satview.jpg", move: "pull-out", weight: 1.1, brightness: 0.94 },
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
            transform: `translateY(${interpolate(mapEntry, [0, 1], [14, 0])}px)`,
          }}
        >
          <WorldMap width={410} height={225} projectionType="naturalEarth" oceanColor="#071526" landColor="#1E3A5F" borderColor="#335C81">
            {(projection) => {
              const socotraPt = projection([53.9, 12.5]);
              return (
                <>
                  <CountryHighlight countryId="887" projection={projection} color="#F59E0B" strokeColor="#FEF08A" label="Yemen" delayFrames={6} />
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

        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <DocumentaryLabel
            value="12,5°B • 53,9°Đ"
            caption="Cách Sừng châu Phi ~240 km • Bán đảo Ả Rập ~380 km"
            x={92}
            y={326}
            delayFrames={16}
            accentColor="#FEF08A"
          />
        </svg>
      </MultiShotDocumentary>
    </SceneWrap>
  );
};

export const SocotraScene04Isolation: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/03-satellite-iss032-e-10054-view-of-the-socotra-archipe.jpg", move: "pull-out", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/44-detwah_coast-on-the-way-to-shu-ab-beach.jpg", move: "pan-right", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="~18 – 20 triệu năm" caption="Cô lập địa lý giữa Ấn Độ Dương" x={92} y={118} delayFrames={14} accentColor="#7DD3FC" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene05DragonForest: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/21-dixam-socotra-rokeb-di-firmihin-1.jpg", move: "pan-left", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/05-dragon_tree_wide-dragons-blood-tree-socotra-island-10941931.jpg", move: "tilt-up", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/12-dragon_tree_wide-dragonblood-tree-in-socotra-1.jpg", move: "push-in", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Dracaena cinnabari" caption="Cây huyết rồng đặc hữu Socotra" x={92} y={118} delayFrames={14} accentColor="#FEF08A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene06Canopy: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/06-dragon_tree_wide-dragon-blood-tree-socotra-island-100989804.jpg", move: "push-in", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/22-dixam-homhil-plateau-dragon-trees-1.jpg", move: "pan-right", weight: 1.0 },
      ]}
    />
  </SceneWrap>
);

export const SocotraScene07Resin: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/14-dragon_tree_detail-sanguis1.jpg", move: "push-in", weight: 1.0, brightness: 0.92, contrast: 1.08 },
        { imageSrc: "images/episode-002-socotra/18-dixam-homhil-plateau-dragon-trees-3.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Nhựa huyết rồng" caption="Sắc đỏ thẫm tự nhiên từ thân cây" x={92} y={118} delayFrames={12} accentColor="#FCA5A5" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene08DesertRose: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/16-desert_rose-bottle-trees-socotra-is-12448230015.jpg", move: "pan-right", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/17-desert_rose-bottle-trees-socotra-is-12448352605.jpg", move: "push-in", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/15-desert_rose-frankinsence-bottle-trees-socotra-island-1.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Adenium socotranum" caption="Hoa hồng sa mạc Socotra" x={92} y={118} delayFrames={14} accentColor="#F9A8D4" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene09Dixam: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/23-dixam-socotra-rokeb-di-firmihin-2.jpg", move: "pan-left", weight: 1.1 },
        { imageSrc: "images/episode-002-socotra/19-dixam-homhil-plateau-infinity-pool.jpg", move: "push-in", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Cao nguyên Dixam" caption="Rừng cây huyết rồng dày đặc nhất thế giới" x={92} y={118} delayFrames={14} accentColor="#FEF08A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene10Hajhir: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/50-hajhir-moisture-socotra-island-12488677703.jpg", move: "tilt-up", weight: 1.1 },
        { imageSrc: "images/episode-002-socotra/25-hajhir-socotra-island-11007223546.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Dãy núi Hajhir" caption="Đá hoa cương • Độ cao > 1.500 m" x={92} y={118} delayFrames={14} accentColor="#E2E8F0" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene11HoqCave: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/28-hoq_cave-dogub-cave-panorama.jpg", move: "push-in", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/29-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg", move: "tilt-up", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/30-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg", move: "pull-out", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Hang Hoq" caption="Hang đá vôi karst • Dài ~3 km" x={92} y={118} delayFrames={14} accentColor="#FDE68A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene12Arher: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/26-hoq_cave-cave-socotra-island-10285476405.jpg", move: "tilt-down", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/34-arher_dunes-sand-dunes-socotra-island-10286450345.jpg", move: "pan-right", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/36-arher_dunes-arher-dunes-6408215547.jpg", move: "pull-out", weight: 1.1 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Cồn cát Arher" caption="Bờ biển đông bắc Socotra" x={92} y={118} delayFrames={14} accentColor="#FEF08A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene13Detwah: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/40-detwah_coast-detwahlagune-gezien-vanaf-qalansyah.jpg", move: "pan-left", weight: 1.1 },
        { imageSrc: "images/episode-002-socotra/41-detwah_coast-rosh-beach-socotra-yemen-16659199807.jpg", move: "push-in", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/43-detwah_coast-delisha-beach-socotra-yemen-16879318512.jpg", move: "pan-right", weight: 1.0 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Đầm phá Detwah" caption="Vùng đất ngập nước Ramsar • Qalansiyah" x={92} y={118} delayFrames={14} accentColor="#5EEAD4" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene14Biodiversity: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/47-wildlife_endemic-socotran-starling-f.jpg", move: "push-in", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/46-wildlife_endemic-egyptian-vulture-socotra-is-yemen-96618356.jpg", move: "pan-right", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/24-dixam-homhil-plateau-cucumber-tree.jpg", move: "tilt-up", weight: 1.0 },
        { imageSrc: "images/episode-002-socotra/10-dragon_tree_wide-socotra-dead-dracaena-cinnabari.jpg", move: "pull-out", weight: 1.1 },
      ]}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <DocumentaryLabel value="Di sản UNESCO 2008" caption="37% thực vật • 90% bò sát đặc hữu" x={92} y={118} delayFrames={12} accentColor="#FEF08A" />
      </svg>
    </MultiShotDocumentary>
  </SceneWrap>
);

export const SocotraScene15Finale: React.FC = () => (
  <SceneWrap>
    <MultiShotDocumentary
      shots={[
        { imageSrc: "images/episode-002-socotra/45-wildlife_endemic-flight-socotra-island-10018624816.jpg", move: "pan-right", weight: 0.9 },
        { imageSrc: "images/episode-002-socotra/38-detwah_coast-socotran-sunset-11081017915.jpg", move: "pull-out", weight: 1.3 },
      ]}
    />
  </SceneWrap>
);
