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

const SCENE_DEFS_V2 = [
  {
    id: "socotra-v2-01-hook",
    name: "Cảnh 01 — Hook & Khám Phá Hòn Đảo",
    narration:
      "Giữa Ấn Độ Dương có một hòn đảo kỳ lạ đến mức khi đặt chân tới đây, bạn có thể nghĩ rằng mình đang ở trên một hành tinh khác. Đó là Socotra — hòn đảo hoang sơ thuộc Yemen.",
    files: [
      "11-dragon_tree_wide-dracaena-cinnabari-51877701132.jpg",
      "20-dixam-ultimate-infinity-pool-overlooking-the-ara.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Cây huyết rồng cổ thụ dưới bầu trời kịch tính chuyển mượt sang toàn cảnh cao nguyên nhìn ra Biển Ả Rập",
    location: "Socotra, Yemen",
  },
  {
    id: "socotra-v2-02-location",
    name: "Cảnh 02 — Vị Trí Địa Lý & Sự Cô Lập",
    narration:
      "Nằm cách vùng Sừng châu Phi khoảng 240 km và bán đảo Ả Rập gần 380 km, Socotra đã tách khỏi lục địa từ 18 đến 20 triệu năm trước, trở thành một phòng thí nghiệm tiến hóa sống.",
    files: [
      "01-satellite-dust-off-socotra-island-modis-2021-08-18.jpg",
      "49-hajhir-socotra-satview.jpg",
    ],
    shot: "top-down" as const,
    transitionType: "cross-dissolve" as const,
    transitionFrames: 36,
    subject: "Ảnh vệ tinh NASA MODIS kết hợp bản đồ D3-geo định vị Socotra, chuyển mượt sang ảnh vệ tinh toàn đảo giữa đại dương",
    location: "Tây bắc Ấn Độ Dương (12,5°B, 53,9°Đ)",
  },
  {
    id: "socotra-v2-03-dragon-forest",
    name: "Cảnh 03 — Rừng Cây Huyết Rồng & Tán Hình Ô",
    narration:
      "Biểu tượng nổi tiếng nhất của hòn đảo là những cánh rừng cây huyết rồng cổ thụ. Tán cây hình chiếc ô khổng lồ giúp hứng sương mù từ biển, dẫn từng giọt nước xuống rễ và che mát cho đất khô cằn.",
    files: [
      "21-dixam-socotra-rokeb-di-firmihin-1.jpg",
      "05-dragon_tree_wide-dragons-blood-tree-socotra-island-10941931.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Liên kết thị giác từ toàn cảnh rừng cây huyết rồng Firmihin xuống góc nhìn gần dưới tán cây hình ô đôi",
    location: "Rừng Firmihin, Socotra",
  },
  {
    id: "socotra-v2-04-endemic-flora",
    name: "Cảnh 04 — Nhựa Huyết Rồng & Hoa Hồng Sa Mạc",
    narration:
      "Khi vỏ thân bị rạch, cây tiết ra thứ nhựa màu đỏ thẫm từng rất quý giá thời cổ đại. Ngay bên cạnh trên những triền đá vôi là hoa hồng sa mạc Socotra, với thân phình lớn như chiếc bình trữ nước.",
    files: [
      "14-dragon_tree_detail-sanguis1.jpg",
      "17-desert_rose-bottle-trees-socotra-is-12448352605.jpg",
    ],
    shot: "close-up" as const,
    transitionType: "cross-dissolve" as const,
    transitionFrames: 30,
    subject: "Cận cảnh macro nhựa đỏ huyết rồng chuyển mượt sang quần thể cây hoa hồng sa mạc thân phình trên triền đá vôi",
    location: "Socotra, Yemen",
  },
  {
    id: "socotra-v2-05-plateau-mountains",
    name: "Cảnh 05 — Cao Nguyên Dixam & Dãy Núi Hajhir",
    narration:
      "Tiến sâu vào nội địa, cao nguyên Dixam mở ra những thung lũng rộng lớn ôm trọn rừng cây cổ thụ, trước khi vươn lên thành dãy núi đá hoa cương Hajhir cao hơn 1.500 mét quanh năm ôm mây biển.",
    files: [
      "23-dixam-socotra-rokeb-di-firmihin-2.jpg",
      "50-hajhir-moisture-socotra-island-12488677703.jpg",
    ],
    shot: "establishing" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 36,
    subject: "Toàn cảnh thung lũng cao nguyên Dixam dẫn tầm mắt lên những đỉnh núi đá hoa cương Hajhir trong mây mù",
    location: "Cao nguyên Dixam & Dãy núi Hajhir",
  },
  {
    id: "socotra-v2-06-hoq-cave",
    name: "Cảnh 06 — Hang Động Hoq & Địa Hình Karst",
    narration:
      "Ẩn sâu dưới lớp đá vôi phía đông bắc là hang Hoq dài gần 3 km, nơi lưu giữ những cột nhũ đá đồ sộ cùng dấu tích hàng nghìn năm của các thủy thủ cổ đại.",
    files: [
      "28-hoq_cave-dogub-cave-panorama.jpg",
      "29-hoq_cave-al-hoq-cave-with-brahmi-greek-aramaic-and-.jpg",
    ],
    shot: "medium" as const,
    transitionType: "cross-dissolve" as const,
    transitionFrames: 36,
    subject: "Từ cửa hang đá vôi với dải nhũ đá rủ xuống tiến sâu vào lòng hang Hoq với cột măng đá khổng lồ",
    location: "Hang Hoq, đông bắc Socotra",
  },
  {
    id: "socotra-v2-07-dunes-lagoon",
    name: "Cảnh 07 — Cồn Cát Arher & Đầm Phá Detwah",
    narration:
      "Trở ra ven biển, cảnh quan lại đổi sắc kỳ diệu: phía đông là những cồn cát trắng Arher đổ thẳng xuống đại dương, còn phía tây là đầm phá Detwah xanh ngọc bích êm đềm.",
    files: [
      "36-arher_dunes-arher-dunes-6408215547.jpg",
      "40-detwah_coast-detwahlagune-gezien-vanaf-qalansyah.jpg",
    ],
    shot: "wide" as const,
    transitionType: "soft-dissolve" as const,
    transitionFrames: 42,
    subject: "Cồn cát trắng Arher đổ xuống biển xanh chuyển mượt sang góc nhìn toàn cảnh đầm phá Detwah ngọc bích",
    location: "Arher & Đầm phá Detwah, Socotra",
  },
  {
    id: "socotra-v2-08-finale",
    name: "Cảnh 08 — Di Sản Thiên Nhiên & Kết Thúc",
    narration:
      "Với 37% thực vật và 90% bò sát đặc hữu, Di sản Thiên nhiên Thế giới UNESCO này là một chương tiến hóa không thể thay thế của Trái Đất.",
    files: [
      "38-detwah_coast-socotran-sunset-11081017915.jpg",
    ],
    shot: "wide" as const,
    transitionType: "fade" as const,
    transitionFrames: 30,
    subject: "Một shot kéo dài điện ảnh: hoàng hôn vàng êm đềm trên bờ biển Socotra giữa Ấn Độ Dương",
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
  const scenes = SCENE_DEFS_V2.map((s) => {
    const durationInFrames = 330; // placeholder synced immediately by generate-narration.ts
    const startFrame = cursor;
    cursor += durationInFrames;

    const assetIds: string[] = [];
    for (const f of s.files) {
      const meta = byFile.get(f);
      if (!meta) throw new Error(`Missing downloaded metadata for ${f}`);
      const assetId = `socotra-v2-${f.slice(0, 2)}`;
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
      startFrame,
      durationInFrames,
      narration: s.narration,
      visualDescription: s.subject,
      components: ["TransitionSeries", "SlowDocumentaryScene"],
      animation: { preset: "gentle" as const, staggerFrames: 6 },
      camera: {
        type: "zoom-in" as const,
        fromScale: 1,
        toScale: 1.06,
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
    id: "episode-002-socotra-v2",
    title: "Socotra – Hòn Đảo Ngoài Hành Tinh Giữa Ấn Độ Dương (Slow Cinematic Cut)",
    description:
      "Tập 02 (Phiên bản 2 — Slow Cinematic Documentary): 8 cảnh lớn, 15 shot ảnh thực tế & vệ tinh NASA chọn lọc với nhịp độ chậm rãi (~6s/shot), chuyển cảnh Cross/Soft Dissolve 1.0–1.4s mượt mà và phụ đề độc lập liên tục.",
    category: "nature" as const,
    language: "vi" as const,
    aspectRatio: "landscape" as const,
    fps: 30,
    durationInFrames: cursor,
    pacing: DEFAULT_DOCUMENTARY_PACING,
    research: {
      summary:
        "Quần đảo Socotra thuộc Yemen nằm ở tây bắc Ấn Độ Dương, cách Sừng châu Phi ~240 km và bán đảo Ả Rập ~380 km. Tách khỏi lục địa khoảng 18–20 triệu năm trước trong kỷ Miocene; sở hữu 37% loài thực vật, 90% bò sát và 95% ốc sên cạn đặc hữu. Được UNESCO công nhận Di sản Thiên nhiên Thế giới năm 2008.",
      keyFacts: [
        {
          claim: "Vị trí: Thuộc Yemen, cách Sừng châu Phi ~240 km và bán đảo Ả Rập ~380 km.",
          classification: "verified_fact" as const,
          referenceIds: ["unesco-socotra-2008", "nasa-socotra"],
        },
        {
          claim: "Cô lập địa lý từ kỷ Miocene (18–20 triệu năm trước).",
          classification: "verified_fact" as const,
          referenceIds: ["mdpi-dracaena"],
        },
        {
          claim: "37% trong 825 loài thực vật và 90% bò sát là loài đặc hữu (UNESCO 2008).",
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
        title: "Socotra Archipelago MODIS & Satellite Observations",
        source: "NASA Earth Observatory (Public Domain)",
        url: "https://earthobservatory.nasa.gov/",
        accessedAt: "2026-12-06",
        reliability: "primary" as const,
      },
    ],
    script: {
      hook: SCENE_DEFS_V2[0].narration,
      fullNarration: SCENE_DEFS_V2.map((s) => s.narration).join(" "),
      wordCount: SCENE_DEFS_V2.map((s) => s.narration)
        .join(" ")
        .trim()
        .split(/\s+/).length,
      segments: SCENE_DEFS_V2.map((s) => ({
        id: `seg-${s.id}`,
        title: s.name,
        narration: s.narration,
        estimatedDurationSec: 11,
        keywords: [],
        visualCue: s.subject,
      })),
    },
    storyboard: SCENE_DEFS_V2.map((s, idx) => ({
      sceneId: s.id,
      beatSummary: s.name,
      layoutNotes: "Slow Cinematic Documentary full-bleed real photography, unobstructed frame, zero technical/AI text.",
      motionNotes: "Gentle continuous camera motion (4–6% max zoom/pan) with 1.0–1.4s Cross/Soft Dissolve.",
      narrativePurpose: s.name,
      visualStorytellingObjective: s.subject,
      mainSubject: s.subject,
      environment: s.location,
      foreground: "Natural terrain / canopy foreground",
      midground: s.subject,
      background: "Natural Socotra sky, sea, and horizon",
      visualMetaphor: "Unhurried living evolutionary sanctuary",
      cameraShot: s.shot,
      cameraMovement: "Gentle slow documentary push-in / pull-out / pan / tilt",
      objectAnimation: "Subtle natural motion only",
      secondaryAnimation: "Smooth 1.0–1.4s Cross/Soft Dissolve between shots and scenes",
      lighting: "Natural documentary daylight and golden hour",
      colorPalette: ["#060B14", "#1E3A5F", "#E2E8F0", "#F59E0B"],
      onScreenText: idx === 0 ? ["Đảo Socotra"] : [],
      requiredImageAssets: s.files.map((f) => `images/episode-002-socotra/${f}`),
      assetReferences: scenes[idx]._assetIds,
      subtitleSafeArea: "Bottom 46px centered (independent global layer)",
      transition: `${s.transitionType} (${(s.transitionFrames / 30).toFixed(1)}s)`,
      audioTiming: "Synced to FFprobe real VieNeu-TTS duration with natural breathing room",
      requiredAssets: scenes[idx]._assetIds,
      scientificAccuracyNotes: "100% verified real Socotra photographs and NASA satellite imagery.",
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
      compositionId: "SocotraIslandEp02V2",
      outputFile: "output/episodes/episode-002-socotra/episode-002-socotra-v2.mp4",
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
  const epPath = path.resolve(process.cwd(), "episodes/episode-002-socotra-v2.json");
  fs.writeFileSync(epPath, JSON.stringify(validated, null, 2), "utf-8");
  console.log(`[OK] Validated episodes/episode-002-socotra-v2.json (${validated.scenes.length} scenes, ${episodeAssets.length} curated real assets, pacing=${validated.pacing?.mode})`);
}

main();
