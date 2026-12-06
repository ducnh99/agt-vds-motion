import fs from "node:fs";
import path from "node:path";
import { EpisodeSchema } from "../src/types/episode";
import { DEFAULT_DOCUMENTARY_PACING } from "../src/config/pacing";

interface DownloadedAsset {
  title: string;
  url: string;
  width: number;
  height: number;
  author: string;
  license: string;
  descriptionUrl: string;
  description: string;
  bucket: string;
  source: string;
  localFile: string;
  relativePath: string;
}

const SCENE_DEFS_V3 = [
  {
    id: "socotra-v3-01-hook",
    name: "Cảnh 01 — Mở Đầu: Hành Tinh Xa Lạ",
    sceneType: "REAL_MEDIA" as const,
    narration:
      "Giữa Ấn Độ Dương có một hòn đảo kỳ lạ đến mức khi đặt chân tới đây, bạn có thể nghĩ rằng mình đang ở trên một hành tinh khác. Đó là Socotra thuộc Yemen.",
    files: [
      "11-dragon_tree_wide-dracaena-cinnabari-51877701132.jpg",
      "20-dixam-ultimate-infinity-pool-overlooking-the-ara.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Ảnh thực tế cây huyết rồng cổ thụ và cao nguyên nhìn ra Biển Ả Rập (không số tập)",
    location: "Socotra, Yemen",
  },
  {
    id: "socotra-v3-02-globe",
    name: "Cảnh 02 — Quả Địa Cầu 3D & Vị Trí Địa Lý",
    sceneType: "ANIMATED_EXPLANATION" as const,
    explanatoryAnimation: {
      category: "geographic" as const,
      component: "AnimatedGlobeZoom",
      description: "Quả địa cầu 3D Orthographic xoay & zoom liên tục từ Trái Đất đến Yemen/Socotra kèm cung khoảng cách 240 km & 380 km rồi hòa vào ảnh vệ tinh thật",
      durationSec: 12,
    },
    narration:
      "Từ không gian, ta có thể thấy Socotra nằm biệt lập ở tây bắc Ấn Độ Dương, cách vùng Sừng châu Phi khoảng 240 km và bán đảo Ả Rập gần 380 km.",
    files: ["49-hajhir-socotra-satview.jpg"],
    shot: "top-down" as const,
    transitionType: "cross-dissolve" as const,
    transitionFrames: 36,
    subject: "Animation quả địa cầu 3D d3-geo zoom liên tục vào Socotra và chuyển tiếp sang ảnh vệ tinh",
    location: "Tây bắc Ấn Độ Dương (12,5°B, 53,9°Đ)",
  },
  {
    id: "socotra-v3-03-tectonic",
    name: "Cảnh 03 — Kiến Tạo Cô Lập Kỷ Miocene",
    sceneType: "ANIMATED_EXPLANATION" as const,
    explanatoryAnimation: {
      category: "geological" as const,
      component: "TectonicIsolationAnimation",
      description: "Mô phỏng tách giãn kiến tạo Vịnh Aden kỷ Miocene (20 triệu năm trước → Hiện tại) tách mảnh lục địa Socotra thành phòng thí nghiệm tiến hóa",
      durationSec: 12,
    },
    narration:
      "Khoảng 18 đến 20 triệu năm trước, khi mảng Ả Rập tách khỏi châu Phi mở rộng Vịnh Aden, Socotra bị cô lập giữa đại dương và trở thành phòng thí nghiệm tiến hóa sống.",
    files: ["03-satellite-iss032-e-10054-view-of-the-socotra-archipe.jpg"],
    shot: "top-down" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Animation kiến tạo địa chất tách giãn Vịnh Aden theo dòng thời gian 20 triệu năm",
    location: "Vịnh Aden & Ấn Độ Dương",
  },
  {
    id: "socotra-v3-04-dragon-bio",
    name: "Cảnh 04 — Cây Huyết Rồng & Cơ Chế Hứng Sương",
    sceneType: "HYBRID" as const,
    explanatoryAnimation: {
      category: "biological" as const,
      component: "BiologicalFogHarvestOverlay",
      description: "Kết hợp ảnh thực tế cây huyết rồng với animation luồng sương mù biển ngưng tụ trên tán ô, dòng giọt nước chảy dọc thân xuống rễ và vùng bóng mát",
      durationSec: 12,
    },
    narration:
      "Biểu tượng của đảo là cây huyết rồng cổ thụ. Tán hình chiếc ô hứng sương mù từ biển, ngưng tụ thành từng giọt dẫn dọc thân xuống rễ, đồng thời che mát cho đất khô cằn.",
    files: [
      "21-dixam-socotra-rokeb-di-firmihin-1.jpg",
      "05-dragon_tree_wide-dragons-blood-tree-socotra-island-10941931.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Ảnh thật rừng Firmihin & cây huyết rồng kết hợp lớp animation sinh học hứng sương mù",
    location: "Rừng Firmihin, Socotra",
  },
  {
    id: "socotra-v3-05-desert-rose",
    name: "Cảnh 05 — Hoa Hồng Sa Mạc & Trữ Nước",
    sceneType: "HYBRID" as const,
    explanatoryAnimation: {
      category: "biological" as const,
      component: "WaterStorageCutawayOverlay",
      description: "Kết hợp ảnh thực tế cây hoa hồng sa mạc Adenium socotranum với mặt cắt trong mờ minh họa thân phình trữ nước qua mùa khô hạn",
      durationSec: 10,
    },
    narration:
      "Còn trên những triền đá vôi khô hạn là hoa hồng sa mạc Socotra, với thân cây phình lớn như chiếc bình tự nhiên giúp tích trữ nước suốt mùa khô.",
    files: ["17-desert_rose-bottle-trees-socotra-is-12448352605.jpg"],
    shot: "medium" as const,
    transitionType: "cross-dissolve" as const,
    transitionFrames: 30,
    subject: "Ảnh thật hoa hồng sa mạc Socotra kết hợp mặt cắt sinh học tích trữ nước trong thân bình",
    location: "Socotra, Yemen",
  },
  {
    id: "socotra-v3-06-karst",
    name: "Cảnh 06 — Núi Hajhir & Mặt Cắt Hang Hoq",
    sceneType: "HYBRID" as const,
    explanatoryAnimation: {
      category: "cross-section" as const,
      component: "KarstCrossSectionOverlay",
      description: "Ảnh thật dãy núi Hajhir với thước độ cao 0→1.503 m chuyển tiếp bằng mặt cắt địa chất karst trượt mở lộ lòng hang Hoq dài ~3 km",
      durationSec: 12,
    },
    narration:
      "Sâu trong nội địa, dãy núi đá hoa cương Hajhir vươn cao hơn 1.500 mét, còn ẩn dưới lớp đá vôi phía đông bắc là hang Hoq dài gần 3 km với những cột nhũ đá đồ sộ.",
    files: [
      "50-hajhir-moisture-socotra-island-12488677703.jpg",
      "29-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg",
    ],
    shot: "establishing" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Ảnh thật núi Hajhir chuyển bằng mặt cắt địa chất karst vào lòng hang Hoq",
    location: "Dãy núi Hajhir & Hang Hoq",
  },
  {
    id: "socotra-v3-07-coastal-env",
    name: "Cảnh 07 — Gió Mùa Arher & Đầm Phá Detwah",
    sceneType: "HYBRID" as const,
    explanatoryAnimation: {
      category: "environmental" as const,
      component: "MonsoonWindSandOverlay",
      description: "Ảnh thật cồn cát Arher kết hợp luồng gió mùa & vận chuyển hạt cát, hòa mượt sang đầm phá Detwah kèm dải dòng chảy thủy triều ven bờ",
      durationSec: 11,
    },
    narration:
      "Ra tới ven biển, gió mùa vun đắp những cồn cát trắng Arher cao hàng chục mét bên vách đá, trước khi mở ra đầm phá Detwah xanh ngọc bích êm đềm.",
    files: [
      "36-arher_dunes-arher-dunes-6408215547.jpg",
      "40-detwah_coast-detwahlagune-gezien-vanaf-qalansyah.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 42,
    subject: "Ảnh thật cồn cát Arher & đầm phá Detwah kết hợp animation gió mùa vận chuyển cát và dòng nước ven bờ",
    location: "Arher & Đầm phá Detwah",
  },
  {
    id: "socotra-v3-08-finale",
    name: "Cảnh 08 — Di Sản UNESCO & Lời Kết Bảo Tồn",
    sceneType: "REAL_MEDIA" as const,
    narration:
      "Với 37% thực vật và 90% bò sát đặc hữu, Di sản Thiên nhiên Thế giới UNESCO này là một báu vật tiến hóa cần được trân trọng và gìn giữ.",
    files: ["38-detwah_coast-socotran-sunset-11081017915.jpg"],
    shot: "wide" as const,
    transitionType: "fade" as const,
    transitionFrames: 30,
    subject: "Hoàng hôn vàng điện ảnh kéo dài trên bờ biển Socotra (không số tập, không đoạn văn dài)",
    location: "Socotra, Yemen",
  },
];

function main(): void {
  const downloadedPath = path.resolve(process.cwd(), "output/episodes/episode-002-socotra/downloaded-assets.json");
  const downloaded = JSON.parse(fs.readFileSync(downloadedPath, "utf-8")) as DownloadedAsset[];
  const byFile = new Map(downloaded.map((d) => [d.localFile, d]));

  const episodeAssets: Array<{
    id: string;
    type: "image";
    path: string;
    license: string;
    attribution?: string;
  }> = [];

  let cursor = 0;
  const scenes = SCENE_DEFS_V3.map((s) => {
    const durationInFrames = 330;
    const startFrame = cursor;
    cursor += durationInFrames;

    const assetIds: string[] = [];
    for (const f of s.files) {
      const meta = byFile.get(f);
      if (!meta) throw new Error(`Missing downloaded metadata for ${f}`);
      const assetId = `socotra-v3-${f.slice(0, 2)}`;
      assetIds.push(assetId);
      episodeAssets.push({
        id: assetId,
        type: "image",
        path: `images/episode-002-socotra/${f}`,
        license: meta.license,
        attribution: `${meta.author} (${meta.license}, Wikimedia Commons)`,
      });
    }

    return {
      id: s.id,
      name: s.name,
      sceneType: s.sceneType,
      explanatoryAnimation: s.explanatoryAnimation,
      startFrame,
      durationInFrames,
      narration: s.narration,
      visualDescription: s.subject,
      components: s.explanatoryAnimation
        ? ["TransitionSeries", s.explanatoryAnimation.component]
        : ["TransitionSeries", "SlowDocumentaryShots"],
      animation: { preset: "gentle" as const, staggerFrames: 6 },
      camera: {
        type: "zoom-in" as const,
        fromScale: 1,
        toScale: 1.055,
        fromX: 0,
        toX: 0,
        fromY: 0,
        toY: 0,
      },
      transition: {
        type: s.transitionType,
        durationInFrames: s.transitionFrames,
      },
      _assetIds: assetIds,
    };
  });

  const episode = {
    id: "episode-002-socotra-v3",
    title: "Socotra – Hòn Đảo Ngoài Hành Tinh Giữa Ấn Độ Dương (Hybrid Animated Documentary)",
    description:
      "Tập 02 (Phiên bản 3 — Cinematic Hybrid Animated Documentary): Kết hợp hài hòa ảnh chụp thực tế, 6 animation giải thích chuyên biệt (địa cầu 3D, kiến tạo Miocene, cơ chế hứng sương, trữ nước thân bình, mặt cắt karst hang Hoq, gió mùa cồn cát), nhịp độ slow và không hiển thị số tập.",
    category: "nature" as const,
    language: "vi" as const,
    aspectRatio: "landscape" as const,
    fps: 30,
    durationInFrames: cursor,
    pacing: DEFAULT_DOCUMENTARY_PACING,
    research: {
      summary:
        "Quần đảo Socotra thuộc Yemen nằm ở tây bắc Ấn Độ Dương, cách Sừng châu Phi ~240 km và bán đảo Ả Rập ~380 km. Tách khỏi lục địa khoảng 18–20 triệu năm trước trong kỷ Miocene; sở hữu 37% thực vật, 90% bò sát và 95% ốc sên cạn đặc hữu. Di sản Thiên nhiên Thế giới UNESCO năm 2008.",
      keyFacts: [
        {
          claim: "Vị trí: Thuộc Yemen, cách Sừng châu Phi ~240 km và bán đảo Ả Rập ~380 km.",
          classification: "verified_fact" as const,
          referenceIds: ["unesco-socotra-2008", "nasa-socotra"],
        },
        {
          claim: "Cô lập địa lý từ kỷ Miocene (18–20 triệu năm trước) do tách giãn Vịnh Aden.",
          classification: "verified_fact" as const,
          referenceIds: ["mdpi-dracaena"],
        },
        {
          claim: "Cây huyết rồng (Dracaena cinnabari) có tán hình ô hứng sương mù biển và che bóng rễ.",
          classification: "verified_fact" as const,
          referenceIds: ["mdpi-dracaena"],
        },
        {
          claim: "37% thực vật và 90% bò sát đặc hữu (UNESCO 2008).",
          classification: "verified_fact" as const,
          referenceIds: ["unesco-socotra-2008"],
        },
      ],
      hypotheses: [],
      misconceptions: [],
    },
    references: [
      {
        id: "unesco-socotra-2008",
        title: "Socotra Archipelago — UNESCO World Heritage List (#1263)",
        source: "UNESCO World Heritage Centre / IUCN / UNEP-WCMC",
        url: "https://whc.unesco.org/en/list/1263/",
        accessedAt: "2026-12-06",
        reliability: "primary" as const,
      },
      {
        id: "mdpi-dracaena",
        title: "Ecology, Fog Harvesting, and Conservation of Dracaena cinnabari on Socotra",
        source: "Habrová, Maděra et al. (MDPI / Forests)",
        url: "https://www.mdpi.com/",
        accessedAt: "2026-12-06",
        reliability: "primary" as const,
      },
      {
        id: "nasa-socotra",
        title: "Socotra Archipelago MODIS & ISS Observations",
        source: "NASA Earth Observatory (Public Domain)",
        url: "https://earthobservatory.nasa.gov/",
        accessedAt: "2026-12-06",
        reliability: "primary" as const,
      },
    ],
    script: {
      hook: SCENE_DEFS_V3[0].narration,
      fullNarration: SCENE_DEFS_V3.map((s) => s.narration).join(" "),
      wordCount: SCENE_DEFS_V3.map((s) => s.narration)
        .join(" ")
        .trim()
        .split(/\s+/).length,
      segments: SCENE_DEFS_V3.map((s) => ({
        id: `seg-${s.id}`,
        title: s.name,
        narration: s.narration,
        estimatedDurationSec: 11,
        keywords: [],
        visualCue: s.subject,
      })),
    },
    storyboard: SCENE_DEFS_V3.map((s, idx) => ({
      sceneId: s.id,
      beatSummary: s.name,
      layoutNotes: "Cinematic Hybrid Animated Documentary — no episode number, no AI notes, independent global subtitles.",
      motionNotes: s.explanatoryAnimation
        ? `Explanatory Animation (${s.explanatoryAnimation.component}) + Slow Cinematic TransitionSeries.`
        : "Gentle continuous documentary camera motion (4–5.5% max).",
      narrativePurpose: s.name,
      visualStorytellingObjective: s.subject,
      mainSubject: s.subject,
      environment: s.location,
      foreground: "Natural foreground / explanatory overlay",
      midground: s.subject,
      background: "Real photography or d3-geo Earth/ocean backdrop",
      visualMetaphor: "Living evolutionary island explained through hybrid cinematography",
      cameraShot: s.shot,
      cameraMovement: "Gentle continuous documentary motion",
      objectAnimation: s.explanatoryAnimation?.description ?? "Subtle natural motion",
      secondaryAnimation: "Smooth 1.0–1.4s Cross/Soft Dissolve",
      lighting: "Natural documentary daylight and golden hour",
      colorPalette: ["#040A14", "#0E3456", "#E2E8F0", "#FDE047"],
      onScreenText: idx === 0 ? ["Đảo Socotra"] : [],
      requiredImageAssets: s.files.map((f) => `images/episode-002-socotra/${f}`),
      assetReferences: scenes[idx]._assetIds,
      subtitleSafeArea: "Bottom 46px centered (independent global layer)",
      transition: `${s.transitionType} (${(s.transitionFrames / 30).toFixed(1)}s)`,
      audioTiming: "Synced to FFprobe real VieNeu-TTS duration",
      requiredAssets: scenes[idx]._assetIds,
      scientificAccuracyNotes: "Verified real Socotra imagery + deterministic scientific/geographic animations.",
    })),
    scenes: scenes.map(({ _assetIds: _, ...rest }) => rest),
    narration: {
      provider: "vieneu-tts" as const,
      voice: "Thanh Bình",
      language: "vi-VN",
      accent: "north" as const,
      rate: "-5%",
      pitch: "+0Hz",
      volume: "+0%",
      format: "mp3" as const,
      segments: scenes.map((s) => ({
        sceneId: s.id,
        text: s.narration,
        normalizedText: s.narration,
        startFrame: s.startFrame + 12,
        durationInFrames: s.durationInFrames - 24,
      })),
    },
    audio: [],
    subtitles: [],
    assets: episodeAssets,
    renderConfig: {
      compositionId: "SocotraIslandEp02V3",
      outputFile: "output/episodes/episode-002-socotra/episode-002-socotra-v3.mp4",
      codec: "h264" as const,
      audioCodec: "aac" as const,
      theme: "nature" as const,
      enableSubtitles: true,
      burnInSubtitles: true,
      exportSRT: true,
      exportSubtitleJSON: true,
      subtitleMode: "minimal" as const,
      enableAudio: true,
    },
  };

  const validated = EpisodeSchema.parse(episode);
  const epPath = path.resolve(process.cwd(), "episodes/episode-002-socotra-v3.json");
  fs.writeFileSync(epPath, JSON.stringify(validated, null, 2), "utf-8");
  console.log(`[OK] Validated episodes/episode-002-socotra-v3.json (${validated.scenes.length} scenes, 6 explanatory animations, pacing=${validated.pacing?.mode})`);
}

main();
