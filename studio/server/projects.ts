import fs from "node:fs";
import path from "node:path";
import type {
  AgentHistoryEntry,
  AgentProvider,
  AspectRatioKey,
  ExecutorId,
  MediaFileEntry,
  PacingMode,
  ProjectHandover,
  ProjectLock,
  StudioProjectDetail,
  StudioProjectSummary,
  StudioRequest,
  StudioStatus,
  StudioStep,
  SubtitleMode,
} from "./types.js";
import { getAgentAdapter, isValidAgentProvider } from "./agent-adapters.js";

export const WORKSPACE_ROOT = path.resolve(process.cwd(), "..");
export const STUDIO_PROJECTS_DIR = path.join(WORKSPACE_ROOT, "studio-projects");
export const EPISODES_DIR = path.join(WORKSPACE_ROOT, "episodes");
export const OUTPUT_DIR = path.join(WORKSPACE_ROOT, "output");
export const PUBLIC_DIR = path.join(WORKSPACE_ROOT, "public");

export function toRelPath(absPath: string): string {
  return path.relative(WORKSPACE_ROOT, absPath).split(path.sep).join("/");
}

export function makeMediaUrls(absPath: string): { relPath: string; url: string; downloadUrl: string } {
  const relPath = toRelPath(absPath);
  const encoded = encodeURIComponent(relPath);
  return {
    relPath,
    url: `/api/media?path=${encoded}`,
    downloadUrl: `/api/media?path=${encoded}&download=1`,
  };
}

export function slugifyTopic(input: string): string {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const datePart = new Date().toISOString().slice(0, 10);
  return `${datePart}-${normalized || "video-project"}`;
}

export function createDefaultSteps(defaultAgent: AgentProvider = "antigravity"): StudioStep[] {
  const now = new Date().toISOString();
  return [
    {
      id: "request",
      label: "Khởi tạo yêu cầu sản xuất",
      checkpoint: "REQUEST_CREATED",
      owner: "user",
      executor: "user",
      status: "done",
      updatedAt: now,
    },
    {
      id: "research",
      label: "Nghiên cứu & kiểm chứng khoa học",
      checkpoint: "RESEARCH_VERIFIED",
      owner: "agent",
      executor: defaultAgent,
      status: "pending",
    },
    {
      id: "script",
      label: "Viết kịch bản lời thoại",
      checkpoint: "SCRIPT_APPROVED",
      owner: "agent",
      executor: defaultAgent,
      status: "pending",
    },
    {
      id: "storyboard",
      label: "Thiết kế Storyboard 24 trường",
      checkpoint: "STORYBOARD_READY",
      owner: "agent",
      executor: defaultAgent,
      status: "pending",
    },
    {
      id: "assets",
      label: "Tìm kiếm ảnh thật & kiểm tra bản quyền",
      checkpoint: "ASSETS_VERIFIED",
      owner: "agent",
      executor: defaultAgent,
      status: "pending",
    },
    {
      id: "animation",
      label: "Thiết kế Animation & Episode JSON",
      checkpoint: "COMPOSITION_READY",
      owner: "agent",
      executor: defaultAgent,
      status: "pending",
    },
    {
      id: "tts",
      label: "Tạo giọng đọc VieNeu-TTS & Phụ đề",
      checkpoint: "AUDIO_SYNCED",
      owner: "local",
      executor: "local-engine",
      status: "pending",
    },
    {
      id: "previews",
      label: "Tạo Keyframe Preview & Contact Sheet",
      checkpoint: "PREVIEWS_GENERATED",
      owner: "local",
      executor: "local-engine",
      status: "pending",
    },
    {
      id: "qa",
      label: "Kiểm tra QA (Trùng ảnh, Nhịp độ, Safe Area)",
      checkpoint: "QA_PASSED",
      owner: "local",
      executor: "local-engine",
      status: "pending",
    },
    {
      id: "render",
      label: "Render MP4 đa tỷ lệ & Loudness QA",
      checkpoint: "OUTPUTS_DELIVERED",
      owner: "local",
      executor: "local-engine",
      status: "pending",
    },
  ];
}

export function createDefaultLock(): ProjectLock {
  return {
    lockState: "unlocked",
    activeAgent: null,
    executionId: null,
    startedAt: null,
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function createDefaultHandover(
  projectId: string,
  steps: StudioStep[],
  lastExecutor: ExecutorId = "user"
): ProjectHandover {
  const completed = steps.filter((s) => s.status === "done");
  const pending = steps.filter((s) => s.status === "pending" || s.status === "in_progress");
  const current = pending[0] ?? steps[steps.length - 1];
  const lastDone = completed[completed.length - 1] ?? steps[0];

  return {
    projectId,
    currentStep: current?.id ?? "research",
    completedSteps: completed.map((s) => s.id),
    pendingTasks: pending.map((s) => s.label),
    currentCheckpoint: current?.checkpoint ?? "RESEARCH_VERIFIED",
    lastCompletedCheckpoint: lastDone?.checkpoint ?? "REQUEST_CREATED",
    knownIssues: [],
    userFeedbackSummary: "",
    productionDecisions: [],
    modifiedFiles: [],
    artifactReferences: [`studio-projects/${projectId}/request.json`],
    lastExecutor,
    handoverNotes:
      "Dự án vừa được khởi tạo. Agent bắt đầu từ bước Nghiên cứu & kiểm chứng khoa học theo docs/production/PRODUCTION_PROTOCOL.md.",
    updatedAt: new Date().toISOString(),
  };
}

export function computeStatusSummary(steps: StudioStep[]): {
  progressPercent: number;
  overallStatus: StudioStatus["overallStatus"];
} {
  const doneCount = steps.filter((s) => s.status === "done" || s.status === "skipped").length;
  const failed = steps.some((s) => s.status === "failed");
  const running = steps.some((s) => s.status === "in_progress");
  const renderStep = steps.find((s) => s.id === "render");
  const animationStep = steps.find((s) => s.id === "animation");

  const progressPercent = Math.round((doneCount / Math.max(1, steps.length)) * 100);
  if (failed) return { progressPercent, overallStatus: "failed" };
  if (renderStep?.status === "done") return { progressPercent: 100, overallStatus: "completed" };
  if (renderStep?.status === "in_progress") return { progressPercent, overallStatus: "rendering" };
  if (animationStep?.status === "done" && !running) {
    return { progressPercent, overallStatus: "ready_to_render" };
  }
  if (doneCount <= 1 && !running) return { progressPercent, overallStatus: "draft" };
  return { progressPercent, overallStatus: "in_progress" };
}

function safeReadJson<T>(filePath: string): T | undefined {
  try {
    if (!fs.existsSync(filePath)) return undefined;
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return undefined;
  }
}

function safeReadText(filePath: string): string | undefined {
  try {
    if (!fs.existsSync(filePath)) return undefined;
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return undefined;
  }
}

function inferProfileFromName(name: string): AspectRatioKey | undefined {
  const lower = name.toLowerCase();
  if (lower.includes("portrait") || lower.includes("9x16") || lower.includes("tiktok")) return "portrait";
  if (lower.includes("square") || lower.includes("1x1")) return "square";
  if (lower.includes("landscape") || lower.includes("16x9") || lower.includes("v3")) return "landscape";
  return undefined;
}

function walkFiles(dir: string, maxDepth = 3): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  function visit(current: string, depth: number) {
    if (depth > maxDepth) return;
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        visit(full, depth + 1);
      } else if (entry.isFile()) {
        results.push(full);
      }
    }
  }
  visit(dir, 0);
  return results;
}

function toMediaEntry(
  absPath: string,
  category: MediaFileEntry["category"]
): MediaFileEntry {
  const stat = fs.statSync(absPath);
  const name = path.basename(absPath);
  const { relPath, url, downloadUrl } = makeMediaUrls(absPath);
  return {
    name,
    relPath,
    url,
    downloadUrl,
    sizeBytes: stat.size,
    category,
    profile: inferProfileFromName(relPath),
  };
}

function collectMediaFromDir(dir: string): {
  videos: MediaFileEntry[];
  previews: MediaFileEntry[];
  thumbnails: MediaFileEntry[];
  subtitles: MediaFileEntry[];
} {
  const files = walkFiles(dir, 3);
  const videos: MediaFileEntry[] = [];
  const previews: MediaFileEntry[] = [];
  const thumbnails: MediaFileEntry[] = [];
  const subtitles: MediaFileEntry[] = [];

  for (const f of files) {
    const lower = f.toLowerCase();
    const base = path.basename(lower);
    if (base.endsWith(".mp4")) {
      videos.push(toMediaEntry(f, "video"));
    } else if (base.endsWith(".srt") || base.endsWith(".subtitles.json")) {
      subtitles.push(toMediaEntry(f, "subtitle"));
    } else if (base.endsWith(".png") || base.endsWith(".jpg") || base.endsWith(".webp")) {
      if (base.includes("thumbnail")) {
        thumbnails.push(toMediaEntry(f, "thumbnail"));
      } else {
        previews.push(toMediaEntry(f, "preview"));
      }
    }
  }
  return { videos, previews, thumbnails, subtitles };
}

function collectAudioFiles(episodeId?: string): MediaFileEntry[] {
  if (!episodeId) return [];
  const audioDir = path.join(PUBLIC_DIR, "audio", episodeId);
  if (!fs.existsSync(audioDir)) return [];
  return walkFiles(audioDir, 1)
    .filter((f) => /\.(mp3|wav|m4a)$/i.test(f))
    .sort()
    .map((f) => toMediaEntry(f, "audio"));
}

export function createStudioProject(input: {
  topic: string;
  prompt: string;
  series?: string;
  durationSec: number;
  language: string;
  voiceProvider: "vieneu-tts" | "edge-tts";
  voiceId: string;
  speakingRate: number;
  visualStyle: string;
  pacingMode: PacingMode;
  enableSubtitles: boolean;
  subtitleMode: SubtitleMode;
  aspectRatios: AspectRatioKey[];
  agentProvider?: AgentProvider;
  notes?: string;
}): StudioProjectDetail {
  fs.mkdirSync(STUDIO_PROJECTS_DIR, { recursive: true });
  let id = slugifyTopic(input.topic);
  let suffix = 2;
  while (fs.existsSync(path.join(STUDIO_PROJECTS_DIR, id))) {
    id = `${slugifyTopic(input.topic)}-${suffix++}`;
  }

  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  fs.mkdirSync(path.join(projectDir, "previews"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "outputs"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "logs"), { recursive: true });

  const now = new Date().toISOString();
  const provider: AgentProvider = isValidAgentProvider(input.agentProvider)
    ? input.agentProvider
    : "antigravity";

  const request: StudioRequest = {
    id,
    topic: input.topic.trim(),
    prompt: input.prompt.trim(),
    series: input.series?.trim() || undefined,
    durationSec: Number(input.durationSec) || 90,
    language: input.language || "vi",
    voiceProvider: input.voiceProvider || "vieneu-tts",
    voiceId: input.voiceId || "Thanh Bình",
    speakingRate: Number(input.speakingRate) || 0.95,
    visualStyle: input.visualStyle || "Cinematic Hybrid Animated Documentary",
    pacingMode: input.pacingMode || "slow",
    enableSubtitles: Boolean(input.enableSubtitles),
    subtitleMode: input.enableSubtitles ? input.subtitleMode || "minimal" : "none",
    aspectRatios: input.aspectRatios.length > 0 ? input.aspectRatios : ["landscape"],
    agent: {
      provider,
      triggerMode: "manual",
    },
    notes: input.notes?.trim() || undefined,
    createdAt: now,
  };

  const steps = createDefaultSteps(provider);
  const { progressPercent, overallStatus } = computeStatusSummary(steps);
  const status: StudioStatus = {
    projectId: id,
    overallStatus,
    progressPercent,
    updatedAt: now,
    steps,
    agentHistory: [
      {
        id: `hist-${Date.now()}`,
        executor: "user",
        role: "Project Setup",
        summary: `Khởi tạo yêu cầu sản xuất (Agent mặc định: ${getAgentAdapter(provider).displayName})`,
        checkpoint: "REQUEST_CREATED",
        startedAt: now,
        finishedAt: now,
        status: "completed",
      },
    ],
  };

  const lock = createDefaultLock();
  const handover = createDefaultHandover(id, steps, "user");

  fs.writeFileSync(path.join(projectDir, "request.json"), JSON.stringify(request, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "status.json"), JSON.stringify(status, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "lock.json"), JSON.stringify(lock, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "handover.json"), JSON.stringify(handover, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "feedback.md"), "", "utf-8");

  return getStudioProjectDetail(id)!;
}

function readStudioProjectDetail(id: string): StudioProjectDetail | null {
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  const reqPath = path.join(projectDir, "request.json");
  if (!fs.existsSync(reqPath)) return null;

  const rawReq = safeReadJson<StudioRequest>(reqPath);
  if (!rawReq) return null;

  const provider: AgentProvider = isValidAgentProvider(rawReq.agent?.provider)
    ? rawReq.agent.provider
    : "antigravity";

  const request: StudioRequest = {
    ...rawReq,
    agent: {
      provider,
      triggerMode: "manual",
    },
  };

  const existingStatus = safeReadJson<StudioStatus>(path.join(projectDir, "status.json"));
  const defaultSteps = createDefaultSteps(provider);
  const steps: StudioStep[] = existingStatus?.steps?.length
    ? existingStatus.steps.map((s, idx) => ({
        ...defaultSteps[idx],
        ...s,
        owner: (s.owner as string) === "antigravity" ? "agent" : s.owner,
        checkpoint: s.checkpoint ?? defaultSteps[idx]?.checkpoint ?? `STEP_${idx + 1}`,
      }))
    : defaultSteps;

  const computed = computeStatusSummary(steps);
  const status: StudioStatus = {
    projectId: id,
    overallStatus: existingStatus?.overallStatus ?? computed.overallStatus,
    progressPercent: existingStatus?.progressPercent ?? computed.progressPercent,
    updatedAt: existingStatus?.updatedAt ?? request.createdAt,
    steps,
    agentHistory: Array.isArray(existingStatus?.agentHistory) ? existingStatus.agentHistory : [],
  };

  const lock = safeReadJson<ProjectLock>(path.join(projectDir, "lock.json")) ?? createDefaultLock();
  const handover =
    safeReadJson<ProjectHandover>(path.join(projectDir, "handover.json")) ??
    createDefaultHandover(id, steps, "user");

  const episodeJsonFile = path.join(projectDir, "episode.json");
  const episodeJson = safeReadJson<Record<string, unknown>>(episodeJsonFile);
  const episodeId = typeof episodeJson?.id === "string" ? episodeJson.id : id;

  const media = collectMediaFromDir(projectDir);
  const audioFiles = collectAudioFiles(episodeId);

  const logsDir = path.join(projectDir, "logs");
  const logFiles = fs.existsSync(logsDir)
    ? fs
        .readdirSync(logsDir)
        .filter((f) => f.endsWith(".log"))
        .map((name) => {
          const full = path.join(logsDir, name);
          const st = fs.statSync(full);
          return {
            name,
            relPath: toRelPath(full),
            sizeBytes: st.size,
            updatedAt: st.mtime.toISOString(),
          };
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    : [];

  const adapter = getAgentAdapter(provider);
  const pendingStepLabels = steps
    .filter((s) => s.status === "pending" || s.status === "in_progress")
    .map((s) => s.label);

  const promptCtx = {
    projectId: id,
    projectDirRel: `studio-projects/${id}`,
    isLegacy: false,
    episodeJsonPath: episodeJson ? toRelPath(episodeJsonFile) : undefined,
    handover,
    pendingStepLabels,
  };

  const thumbnailUrl = media.thumbnails[0]?.url ?? media.previews[0]?.url;

  return {
    id,
    title: typeof episodeJson?.title === "string" ? episodeJson.title : request.topic,
    topic: request.topic,
    source: "studio",
    createdAt: request.createdAt,
    updatedAt: status.updatedAt,
    durationSec: request.durationSec,
    language: request.language,
    voiceLabel: `${request.voiceId} (${request.speakingRate}x)`,
    visualStyle: request.visualStyle,
    pacingMode: request.pacingMode,
    aspectRatios: request.aspectRatios,
    agentProvider: provider,
    lockState: lock.lockState,
    activeAgent: lock.activeAgent,
    overallStatus: status.overallStatus,
    progressPercent: status.progressPercent,
    thumbnailUrl,
    videoCount: media.videos.length,
    previewCount: media.previews.length,
    hasEpisodeJson: Boolean(episodeJson),
    episodeJsonPath: episodeJson ? toRelPath(episodeJsonFile) : undefined,
    request,
    status,
    lock,
    handover,
    agentAdapter: {
      provider: adapter.provider,
      displayName: adapter.displayName,
      shortName: adapter.shortName,
      instructionEntrypoint: adapter.instructionEntrypoint,
      verificationStatus: adapter.verificationStatus,
      description: adapter.description,
    },
    agentInstruction: adapter.buildInstruction(promptCtx),
    agentRevisionInstruction: adapter.buildRevisionInstruction(promptCtx),
    feedbackMarkdown: safeReadText(path.join(projectDir, "feedback.md")) ?? "",
    researchMarkdown: safeReadText(path.join(projectDir, "research-references.md")),
    scriptMarkdown: safeReadText(path.join(projectDir, "script.md")),
    storyboardMarkdown: safeReadText(path.join(projectDir, "storyboard.md")),
    productionReportMarkdown: safeReadText(path.join(projectDir, "production-report.md")),
    timelineReportMarkdown: safeReadText(path.join(projectDir, "timeline-report.md")),
    animationReportMarkdown: safeReadText(path.join(projectDir, "animation-report.md")),
    episodeJson,
    assetManifest: safeReadJson<Record<string, unknown>>(path.join(projectDir, "asset-manifest.json")),
    videos: media.videos,
    previews: media.previews,
    thumbnails: media.thumbnails,
    subtitles: media.subtitles,
    audioFiles,
    logFiles,
  };
}

function discoverLegacyProjects(): StudioProjectDetail[] {
  if (!fs.existsSync(EPISODES_DIR)) return [];

  const outputDirByEpisodeId = new Map<string, string>();
  const outputEpisodesRoot = path.join(OUTPUT_DIR, "episodes");
  if (fs.existsSync(outputEpisodesRoot)) {
    for (const entry of fs.readdirSync(outputEpisodesRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(outputEpisodesRoot, entry.name);
      const ep = safeReadJson<{ id?: string }>(path.join(dir, "episode.json"));
      if (ep?.id) {
        outputDirByEpisodeId.set(ep.id, dir);
      }
      outputDirByEpisodeId.set(entry.name, dir);
    }
  }

  const vdsMp4s = fs.existsSync(path.join(OUTPUT_DIR, "vds"))
    ? walkFiles(path.join(OUTPUT_DIR, "vds"), 1).filter((f) => f.toLowerCase().endsWith(".mp4"))
    : [];

  const episodeFiles = fs
    .readdirSync(EPISODES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const items: StudioProjectDetail[] = [];

  for (const fileName of episodeFiles) {
    const absEpisodePath = path.join(EPISODES_DIR, fileName);
    const ep = safeReadJson<Record<string, unknown>>(absEpisodePath);
    if (!ep || typeof ep.id !== "string" || typeof ep.title !== "string") continue;

    const epId = ep.id;
    const legacyId = `legacy-${epId}`;
    const stat = fs.statSync(absEpisodePath);

    const outDir = outputDirByEpisodeId.get(epId);
    const media = outDir
      ? collectMediaFromDir(outDir)
      : { videos: [], previews: [], thumbnails: [], subtitles: [] };

    const keyword = epId.includes("socotra")
      ? "socotra"
      : epId.includes("natron")
        ? "natron"
        : epId.includes("naica")
          ? "naica"
          : epId;
    for (const vdsFile of vdsMp4s) {
      const base = path.basename(vdsFile).toLowerCase();
      if (
        base.includes(keyword) &&
        !media.videos.some((v) => v.name.toLowerCase() === base) &&
        (epId.includes("v3") || !epId.includes("socotra"))
      ) {
        media.videos.push(toMediaEntry(vdsFile, "video"));
      }
    }

    const audioFiles = collectAudioFiles(epId);
    const fps = typeof ep.fps === "number" ? ep.fps : 30;
    const durationInFrames = typeof ep.durationInFrames === "number" ? ep.durationInFrames : 1800;
    const durationSec = Math.round(durationInFrames / fps);

    const outputProfiles = (ep.outputProfiles as Record<string, unknown> | undefined) ?? {};
    const aspectRatios: AspectRatioKey[] = [];
    if (outputProfiles.landscape) aspectRatios.push("landscape");
    if (outputProfiles.portrait) aspectRatios.push("portrait");
    if (outputProfiles.square) aspectRatios.push("square");
    if (aspectRatios.length === 0) {
      aspectRatios.push((ep.aspectRatio as AspectRatioKey) ?? "landscape");
    }

    const pacing = (ep.pacing as { mode?: PacingMode } | undefined)?.mode ?? "slow";
    const narration =
      (ep.narration as { provider?: string; speakingRate?: number; language?: string } | undefined) ?? {};
    const renderCfg =
      (ep.renderConfig as { enableSubtitles?: boolean; subtitleMode?: SubtitleMode } | undefined) ?? {};

    const steps = createDefaultSteps("antigravity").map((s) => ({
      ...s,
      status:
        s.id === "render"
          ? media.videos.length > 0
            ? ("done" as const)
            : ("pending" as const)
          : ("done" as const),
    }));
    const computed = computeStatusSummary(steps);

    const request: StudioRequest = {
      id: legacyId,
      topic: ep.title,
      prompt: typeof ep.description === "string" ? ep.description : ep.title,
      durationSec,
      language: typeof ep.language === "string" ? ep.language : "vi",
      voiceProvider: narration.provider === "edge-tts" ? "edge-tts" : "vieneu-tts",
      voiceId: "Thanh Bình",
      speakingRate: narration.speakingRate ?? 0.95,
      visualStyle: "Cinematic Hybrid Animated Documentary",
      pacingMode: pacing,
      enableSubtitles: renderCfg.enableSubtitles ?? true,
      subtitleMode: renderCfg.subtitleMode ?? "minimal",
      aspectRatios,
      agent: {
        provider: "antigravity",
        triggerMode: "manual",
      },
      createdAt: stat.birthtime.toISOString(),
    };

    const status: StudioStatus = {
      projectId: legacyId,
      overallStatus: computed.overallStatus,
      progressPercent: computed.progressPercent,
      updatedAt: stat.mtime.toISOString(),
      steps,
      agentHistory: [
        {
          id: `legacy-hist-${epId}`,
          executor: "antigravity",
          role: "Full Documentary Production",
          summary: "Sản xuất hoàn chỉnh bằng Google Antigravity + VDS Local Engine",
          checkpoint: media.videos.length > 0 ? "OUTPUTS_DELIVERED" : "COMPOSITION_READY",
          startedAt: stat.birthtime.toISOString(),
          finishedAt: stat.mtime.toISOString(),
          status: "completed",
        },
      ],
    };

    const lock = createDefaultLock();
    const handover = createDefaultHandover(legacyId, steps, "antigravity");
    const adapter = getAgentAdapter("antigravity");
    const relEpisodePath = toRelPath(absEpisodePath);
    const promptCtx = {
      projectId: legacyId,
      projectDirRel: outDir ? toRelPath(outDir) : "episodes",
      isLegacy: true,
      episodeJsonPath: relEpisodePath,
      handover,
      pendingStepLabels: [],
    };

    const thumbnailUrl = media.thumbnails[0]?.url ?? media.previews[0]?.url;

    items.push({
      id: legacyId,
      title: ep.title,
      topic: ep.title,
      source: "legacy",
      createdAt: stat.birthtime.toISOString(),
      updatedAt: stat.mtime.toISOString(),
      durationSec,
      language: request.language,
      voiceLabel: `${request.voiceId} (${request.speakingRate}x)`,
      visualStyle: request.visualStyle,
      pacingMode: pacing,
      aspectRatios,
      agentProvider: "antigravity",
      lockState: "unlocked",
      activeAgent: null,
      overallStatus: status.overallStatus,
      progressPercent: status.progressPercent,
      thumbnailUrl,
      videoCount: media.videos.length,
      previewCount: media.previews.length,
      hasEpisodeJson: true,
      episodeJsonPath: relEpisodePath,
      request,
      status,
      lock,
      handover,
      agentAdapter: {
        provider: adapter.provider,
        displayName: adapter.displayName,
        shortName: adapter.shortName,
        instructionEntrypoint: adapter.instructionEntrypoint,
        verificationStatus: adapter.verificationStatus,
        description: adapter.description,
      },
      agentInstruction: adapter.buildInstruction(promptCtx),
      agentRevisionInstruction: adapter.buildRevisionInstruction(promptCtx),
      feedbackMarkdown: "",
      researchMarkdown: outDir ? safeReadText(path.join(outDir, "research-references.md")) : undefined,
      scriptMarkdown: outDir ? safeReadText(path.join(outDir, "script.md")) : undefined,
      storyboardMarkdown: outDir ? safeReadText(path.join(outDir, "storyboard.md")) : undefined,
      productionReportMarkdown: outDir ? safeReadText(path.join(outDir, "production-report.md")) : undefined,
      timelineReportMarkdown: outDir ? safeReadText(path.join(outDir, "timeline-report.md")) : undefined,
      animationReportMarkdown: outDir ? safeReadText(path.join(outDir, "animation-report.md")) : undefined,
      episodeJson: ep,
      assetManifest: outDir
        ? safeReadJson<Record<string, unknown>>(path.join(outDir, "asset-manifest.json"))
        : undefined,
      videos: media.videos,
      previews: media.previews,
      thumbnails: media.thumbnails,
      subtitles: media.subtitles,
      audioFiles,
      logFiles: [],
    });
  }

  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listAllProjects(): StudioProjectSummary[] {
  const summaries: StudioProjectSummary[] = [];

  if (fs.existsSync(STUDIO_PROJECTS_DIR)) {
    for (const entry of fs.readdirSync(STUDIO_PROJECTS_DIR, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const detail = readStudioProjectDetail(entry.name);
      if (detail) {
        summaries.push(toSummary(detail));
      }
    }
  }

  for (const legacy of discoverLegacyProjects()) {
    summaries.push(toSummary(legacy));
  }

  return summaries.sort((a, b) => {
    if (a.source !== b.source) return a.source === "studio" ? -1 : 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

function toSummary(d: StudioProjectDetail): StudioProjectSummary {
  return {
    id: d.id,
    title: d.title,
    topic: d.topic,
    source: d.source,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
    durationSec: d.durationSec,
    language: d.language,
    voiceLabel: d.voiceLabel,
    visualStyle: d.visualStyle,
    pacingMode: d.pacingMode,
    aspectRatios: d.aspectRatios,
    agentProvider: d.agentProvider,
    lockState: d.lockState,
    activeAgent: d.activeAgent,
    overallStatus: d.overallStatus,
    progressPercent: d.progressPercent,
    thumbnailUrl: d.thumbnailUrl,
    videoCount: d.videoCount,
    previewCount: d.previewCount,
    hasEpisodeJson: d.hasEpisodeJson,
    episodeJsonPath: d.episodeJsonPath,
  };
}

export function getStudioProjectDetail(id: string): StudioProjectDetail | null {
  if (id.startsWith("legacy-")) {
    return discoverLegacyProjects().find((p) => p.id === id) ?? null;
  }
  return readStudioProjectDetail(id);
}

export function saveProjectFeedback(id: string, markdown: string): boolean {
  if (id.startsWith("legacy-")) return false;
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  if (!fs.existsSync(projectDir)) return false;
  fs.writeFileSync(path.join(projectDir, "feedback.md"), markdown, "utf-8");

  // Mirror summary into handover.json
  const handoverPath = path.join(projectDir, "handover.json");
  const existing = safeReadJson<ProjectHandover>(handoverPath);
  if (existing) {
    existing.userFeedbackSummary = markdown.trim().slice(0, 500);
    existing.updatedAt = new Date().toISOString();
    fs.writeFileSync(handoverPath, JSON.stringify(existing, null, 2), "utf-8");
  }
  return true;
}

export function updateProjectStepStatus(
  id: string,
  stepId: string,
  status: StudioStep["status"],
  detail?: string,
  executor?: ExecutorId
): StudioStatus | null {
  if (id.startsWith("legacy-")) return null;
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  const statusPath = path.join(projectDir, "status.json");
  const current = safeReadJson<StudioStatus>(statusPath);
  if (!current) return null;

  const now = new Date().toISOString();
  const nextSteps = current.steps.map((s) =>
    s.id === stepId
      ? {
          ...s,
          status,
          detail: detail ?? s.detail,
          executor: executor ?? s.executor,
          updatedAt: now,
        }
      : s
  );
  const computed = computeStatusSummary(nextSteps);
  const nextStatus: StudioStatus = {
    ...current,
    overallStatus: computed.overallStatus,
    progressPercent: computed.progressPercent,
    updatedAt: now,
    steps: nextSteps,
    agentHistory: Array.isArray(current.agentHistory) ? current.agentHistory : [],
  };
  fs.writeFileSync(statusPath, JSON.stringify(nextStatus, null, 2), "utf-8");
  return nextStatus;
}

export function appendAgentHistory(
  id: string,
  entry: Omit<AgentHistoryEntry, "id">
): AgentHistoryEntry | null {
  if (id.startsWith("legacy-")) return null;
  const statusPath = path.join(STUDIO_PROJECTS_DIR, id, "status.json");
  const current = safeReadJson<StudioStatus>(statusPath);
  if (!current) return null;

  const record: AgentHistoryEntry = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
  };
  const nextHistory = [record, ...(current.agentHistory ?? [])].slice(0, 100);
  const nextStatus: StudioStatus = {
    ...current,
    agentHistory: nextHistory,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(statusPath, JSON.stringify(nextStatus, null, 2), "utf-8");
  return record;
}

/**
 * Concurrency & Locking: prevents multiple AI Agents from editing the same project concurrently.
 * Never auto-releases a lock due to inactivity timeout.
 */
export function acquireProjectLock(
  id: string,
  activeAgent: ExecutorId,
  note?: string
): { ok: true; lock: ProjectLock } | { ok: false; conflict: boolean; error: string; lock?: ProjectLock } {
  if (id.startsWith("legacy-")) {
    return { ok: false, conflict: false, error: "Không hỗ trợ khóa trên tập legacy." };
  }
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  if (!fs.existsSync(projectDir)) {
    return { ok: false, conflict: false, error: "Không tìm thấy dự án." };
  }
  const lockPath = path.join(projectDir, "lock.json");
  const current = safeReadJson<ProjectLock>(lockPath) ?? createDefaultLock();

  if (current.lockState === "locked" && current.activeAgent && current.activeAgent !== activeAgent) {
    return {
      ok: false,
      conflict: true,
      error: `Dự án đang bị khóa bởi ${current.activeAgent} (executionId=${current.executionId}). Vui lòng xác nhận dừng và mở khóa trước khi chuyển Agent.`,
      lock: current,
    };
  }

  const now = new Date().toISOString();
  const nextLock: ProjectLock = {
    lockState: "locked",
    activeAgent,
    executionId:
      current.lockState === "locked" && current.executionId
        ? current.executionId
        : `exec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    startedAt: current.lockState === "locked" && current.startedAt ? current.startedAt : now,
    lastUpdatedAt: now,
    note: note ?? current.note,
  };

  fs.writeFileSync(lockPath, JSON.stringify(nextLock, null, 2), "utf-8");
  return { ok: true, lock: nextLock };
}

export function releaseProjectLock(
  id: string,
  note?: string
): { ok: true; lock: ProjectLock } | { ok: false; error: string } {
  if (id.startsWith("legacy-")) {
    return { ok: false, error: "Không hỗ trợ mở khóa trên tập legacy." };
  }
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  if (!fs.existsSync(projectDir)) {
    return { ok: false, error: "Không tìm thấy dự án." };
  }
  const lockPath = path.join(projectDir, "lock.json");
  const now = new Date().toISOString();
  const nextLock: ProjectLock = {
    lockState: "unlocked",
    activeAgent: null,
    executionId: null,
    startedAt: null,
    lastUpdatedAt: now,
    note: note ?? "Đã xác nhận kết thúc phiên làm việc và mở khóa an toàn.",
  };
  fs.writeFileSync(lockPath, JSON.stringify(nextLock, null, 2), "utf-8");
  return { ok: true, lock: nextLock };
}

export function switchProjectAgent(
  id: string,
  newProvider: AgentProvider,
  handoverNote?: string
): { ok: true; project: StudioProjectDetail } | { ok: false; conflict: boolean; error: string } {
  if (id.startsWith("legacy-")) {
    return { ok: false, conflict: false, error: "Không thể đổi Agent cho tập legacy." };
  }
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  const reqPath = path.join(projectDir, "request.json");
  if (!fs.existsSync(reqPath)) {
    return { ok: false, conflict: false, error: "Không tìm thấy dự án." };
  }

  const lock = safeReadJson<ProjectLock>(path.join(projectDir, "lock.json")) ?? createDefaultLock();
  if (lock.lockState === "locked") {
    return {
      ok: false,
      conflict: true,
      error: `Không thể chuyển Agent khi dự án đang bị khóa bởi ${lock.activeAgent}. Hãy xác nhận kết thúc và mở khóa trước.`,
    };
  }

  const req = safeReadJson<StudioRequest>(reqPath)!;
  const oldProvider = req.agent?.provider ?? "antigravity";
  req.agent = { provider: newProvider, triggerMode: "manual" };
  fs.writeFileSync(reqPath, JSON.stringify(req, null, 2), "utf-8");

  const now = new Date().toISOString();
  const handoverPath = path.join(projectDir, "handover.json");
  const existingHandover = safeReadJson<ProjectHandover>(handoverPath);
  if (existingHandover) {
    if (handoverNote?.trim()) {
      existingHandover.handoverNotes = handoverNote.trim();
    }
    existingHandover.updatedAt = now;
    fs.writeFileSync(handoverPath, JSON.stringify(existingHandover, null, 2), "utf-8");
  }

  appendAgentHistory(id, {
    executor: newProvider,
    role: "Agent Handover",
    summary: `Chuyển điều phối từ ${getAgentAdapter(oldProvider).displayName} sang ${getAgentAdapter(newProvider).displayName}${handoverNote ? ` — ${handoverNote}` : ""}`,
    checkpoint: existingHandover?.lastCompletedCheckpoint,
    startedAt: now,
    finishedAt: now,
    status: "handed_off",
  });

  return { ok: true, project: getStudioProjectDetail(id)! };
}

export function updateProjectHandover(
  id: string,
  patch: Partial<ProjectHandover>
): ProjectHandover | null {
  if (id.startsWith("legacy-")) return null;
  const projectDir = path.join(STUDIO_PROJECTS_DIR, id);
  if (!fs.existsSync(projectDir)) return null;
  const handoverPath = path.join(projectDir, "handover.json");
  const detail = readStudioProjectDetail(id);
  const current =
    safeReadJson<ProjectHandover>(handoverPath) ??
    createDefaultHandover(id, detail?.status.steps ?? createDefaultSteps());

  const next: ProjectHandover = {
    ...current,
    ...patch,
    projectId: id,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(handoverPath, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
