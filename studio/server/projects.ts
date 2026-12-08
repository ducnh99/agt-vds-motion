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
  StudioTopicFolder,
  SubtitleMode,
} from "./types.js";
import { getAgentAdapter, isValidAgentProvider } from "./agent-adapters.js";
import { persistReferenceImages, type ValidatedReference } from './reference-images.js';

export const WORKSPACE_ROOT = path.resolve(process.cwd(), "..");
export const STUDIO_PROJECTS_DIR = path.join(WORKSPACE_ROOT, "studio-projects");
export const OUTPUT_DIR = path.join(WORKSPACE_ROOT, "output");
export const PUBLIC_DIR = path.join(WORKSPACE_ROOT, "public");

interface TopicCollectionMeta {
  slug: string;
  name: string;
  createdAt: string;
}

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

export function slugifyName(input: string, fallback = "general"): string {
  const normalized = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return normalized || fallback;
}

export function slugifyTopic(input: string): string {
  const slug = slugifyName(input, "video-project");
  const datePart = new Date().toISOString().slice(0, 10);
  return `${datePart}-${slug}`;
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
      label: "Tìm kiếm ảnh thật & chọn lọc tài nguyên",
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
  projectDirRel: string,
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
    artifactReferences: [`${projectDirRel}/request.json`],
    lastExecutor,
    handoverNotes:
      "Project initialized. Agent starts from Research & Fact-Checking following docs/production/PRODUCTION_PROTOCOL.md.",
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
    if (path.relative(dir, f).split(path.sep)[0] === 'reference-images') continue;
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

/**
 * Resolves a project's physical directory across 2-level (studio-projects/<topicSlug>/<id>)
 * and 1-level fallback (studio-projects/<id>).
 */
export function resolveProjectLocation(
  id: string
): { projectDir: string; topicSlug: string; topicName: string } | null {
  if (!fs.existsSync(STUDIO_PROJECTS_DIR)) return null;

  // 1) Check 2-level topic folders first
  for (const entry of fs.readdirSync(STUDIO_PROJECTS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const topicDir = path.join(STUDIO_PROJECTS_DIR, entry.name);
    const candidate = path.join(topicDir, id);
    if (fs.existsSync(path.join(candidate, "request.json"))) {
      const meta = safeReadJson<TopicCollectionMeta>(path.join(topicDir, "collection.json"));
      return {
        projectDir: candidate,
        topicSlug: entry.name,
        topicName: meta?.name ?? entry.name,
      };
    }
  }

  // 2) Fallback: 1-level direct project folder
  const flatDir = path.join(STUDIO_PROJECTS_DIR, id);
  if (fs.existsSync(path.join(flatDir, "request.json"))) {
    const req = safeReadJson<StudioRequest>(path.join(flatDir, "request.json"));
    const name = req?.series?.trim() || "General";
    return {
      projectDir: flatDir,
      topicSlug: slugifyName(name, "general"),
      topicName: name,
    };
  }

  return null;
}

export function resolveProjectDir(id: string): string | null {
  return resolveProjectLocation(id)?.projectDir ?? null;
}

export function createTopicFolder(name: string): StudioTopicFolder {
  const cleanName = name.trim();
  if (!cleanName) {
    throw new Error("Topic folder name cannot be empty.");
  }
  fs.mkdirSync(STUDIO_PROJECTS_DIR, { recursive: true });
  const slug = slugifyName(cleanName, "general");
  const topicDir = path.join(STUDIO_PROJECTS_DIR, slug);
  fs.mkdirSync(topicDir, { recursive: true });

  const metaPath = path.join(topicDir, "collection.json");
  const existing = safeReadJson<TopicCollectionMeta>(metaPath);
  const now = new Date().toISOString();
  const meta: TopicCollectionMeta = {
    slug,
    name: existing?.name ?? cleanName,
    createdAt: existing?.createdAt ?? now,
  };
  if (!existing) {
    fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), "utf-8");
  }

  return (
    listTopicFolders().find((f) => f.slug === slug) ?? {
      slug: meta.slug,
      name: meta.name,
      createdAt: meta.createdAt,
      updatedAt: now,
      projects: [],
    }
  );
}

export function createStudioProject(input: {
  referenceUploads?: ValidatedReference[];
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

  const topicName = input.series?.trim() || "General";
  const topicFolder = createTopicFolder(topicName);
  const topicDir = path.join(STUDIO_PROJECTS_DIR, topicFolder.slug);

  let id = slugifyTopic(input.topic);
  let suffix = 2;
  while (fs.existsSync(path.join(topicDir, id)) || resolveProjectDir(id)) {
    id = `${slugifyTopic(input.topic)}-${suffix++}`;
  }

  const projectDir = path.join(topicDir, id);
  const projectDirRel = toRelPath(projectDir);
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
    series: topicFolder.name,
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
    referenceImages: persistReferenceImages(projectDir, projectDirRel, input.referenceUploads ?? []),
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
        summary: `Initialized production request (Default Agent: ${getAgentAdapter(provider).displayName})`,
        checkpoint: "REQUEST_CREATED",
        startedAt: now,
        finishedAt: now,
        status: "completed",
      },
    ],
  };

  const lock = createDefaultLock();
  const handover = createDefaultHandover(id, projectDirRel, steps, "user");

  fs.writeFileSync(path.join(projectDir, "request.json"), JSON.stringify(request, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "status.json"), JSON.stringify(status, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "lock.json"), JSON.stringify(lock, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "handover.json"), JSON.stringify(handover, null, 2), "utf-8");
  fs.writeFileSync(path.join(projectDir, "feedback.md"), "", "utf-8");

  return getStudioProjectDetail(id)!;
}

function readStudioProjectDetailFromDir(
  projectDir: string,
  topicSlug: string,
  topicName: string
): StudioProjectDetail | null {
  const reqPath = path.join(projectDir, "request.json");
  if (!fs.existsSync(reqPath)) return null;

  const rawReq = safeReadJson<StudioRequest>(reqPath);
  if (!rawReq) return null;

  const id = rawReq.id || path.basename(projectDir);
  const projectDirRel = toRelPath(projectDir);
  const provider: AgentProvider = isValidAgentProvider(rawReq.agent?.provider)
    ? rawReq.agent.provider
    : "antigravity";

  const request: StudioRequest = {
    ...rawReq,
    id,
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
    createDefaultHandover(id, projectDirRel, steps, "user");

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
    projectDirRel,
    isLegacy: false,
    visualStyle: request.visualStyle,
    referenceImages: request.referenceImages,
    episodeJsonPath: episodeJson ? toRelPath(episodeJsonFile) : undefined,
    handover,
    pendingStepLabels,
  };

  const thumbnailUrl = media.thumbnails[0]?.url ?? media.previews[0]?.url;

  return {
    id,
    title: typeof episodeJson?.title === "string" ? episodeJson.title : request.topic,
    topic: request.topic,
    topicSlug,
    topicName,
    projectDirRel,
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

function toSummary(d: StudioProjectDetail): StudioProjectSummary {
  return {
    id: d.id,
    title: d.title,
    topic: d.topic,
    topicSlug: d.topicSlug,
    topicName: d.topicName,
    projectDirRel: d.projectDirRel,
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

export function listTopicFolders(): StudioTopicFolder[] {
  if (!fs.existsSync(STUDIO_PROJECTS_DIR)) return [];
  const folderMap = new Map<string, StudioTopicFolder>();

  for (const entry of fs.readdirSync(STUDIO_PROJECTS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const entryDir = path.join(STUDIO_PROJECTS_DIR, entry.name);

    // Case A: 1-level direct project folder (backward compatibility)
    if (fs.existsSync(path.join(entryDir, "request.json"))) {
      const req = safeReadJson<StudioRequest>(path.join(entryDir, "request.json"));
      const topicName = req?.series?.trim() || "General";
      const topicSlug = slugifyName(topicName, "general");
      const detail = readStudioProjectDetailFromDir(entryDir, topicSlug, topicName);
      if (detail) {
        const existing = folderMap.get(topicSlug);
        const summary = toSummary(detail);
        if (existing) {
          existing.projects.push(summary);
          if (summary.updatedAt > existing.updatedAt) existing.updatedAt = summary.updatedAt;
        } else {
          folderMap.set(topicSlug, {
            slug: topicSlug,
            name: topicName,
            createdAt: summary.createdAt,
            updatedAt: summary.updatedAt,
            projects: [summary],
          });
        }
      }
      continue;
    }

    // Case B: 2-level topic folder (studio-projects/<topicSlug>/<projectSlug>)
    const meta = safeReadJson<TopicCollectionMeta>(path.join(entryDir, "collection.json"));
    const st = fs.statSync(entryDir);
    const topicSlug = entry.name;
    const topicName = meta?.name ?? entry.name;
    const createdAt = meta?.createdAt ?? st.birthtime.toISOString();
    let updatedAt = createdAt;
    const projects: StudioProjectSummary[] = [];

    for (const sub of fs.readdirSync(entryDir, { withFileTypes: true })) {
      if (!sub.isDirectory()) continue;
      const subDir = path.join(entryDir, sub.name);
      const detail = readStudioProjectDetailFromDir(subDir, topicSlug, topicName);
      if (detail) {
        const summary = toSummary(detail);
        projects.push(summary);
        if (summary.updatedAt > updatedAt) updatedAt = summary.updatedAt;
      }
    }

    projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const existing = folderMap.get(topicSlug);
    if (existing) {
      existing.projects.push(...projects);
      existing.projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      if (updatedAt > existing.updatedAt) existing.updatedAt = updatedAt;
    } else {
      folderMap.set(topicSlug, {
        slug: topicSlug,
        name: topicName,
        createdAt,
        updatedAt,
        projects,
      });
    }
  }

  return Array.from(folderMap.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listAllProjects(): StudioProjectSummary[] {
  return listTopicFolders()
    .flatMap((folder) => folder.projects)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getStudioProjectDetail(id: string): StudioProjectDetail | null {
  const loc = resolveProjectLocation(id);
  if (!loc) return null;
  return readStudioProjectDetailFromDir(loc.projectDir, loc.topicSlug, loc.topicName);
}

export function saveProjectFeedback(id: string, markdown: string): boolean {
  const projectDir = resolveProjectDir(id);
  if (!projectDir) return false;
  fs.writeFileSync(path.join(projectDir, "feedback.md"), markdown, "utf-8");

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
  const projectDir = resolveProjectDir(id);
  if (!projectDir) return null;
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
  const projectDir = resolveProjectDir(id);
  if (!projectDir) return null;
  const statusPath = path.join(projectDir, "status.json");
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

export function acquireProjectLock(
  id: string,
  activeAgent: ExecutorId,
  note?: string
): { ok: true; lock: ProjectLock } | { ok: false; conflict: boolean; error: string; lock?: ProjectLock } {
  const projectDir = resolveProjectDir(id);
  if (!projectDir) {
    return { ok: false, conflict: false, error: "Project not found." };
  }
  const lockPath = path.join(projectDir, "lock.json");
  const current = safeReadJson<ProjectLock>(lockPath) ?? createDefaultLock();

  if (current.lockState === "locked" && current.activeAgent && current.activeAgent !== activeAgent) {
    return {
      ok: false,
      conflict: true,
      error: `Project is locked by ${current.activeAgent} (executionId=${current.executionId}). Please confirm stopping and unlocking before switching Agents.`,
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
  const projectDir = resolveProjectDir(id);
  if (!projectDir) {
    return { ok: false, error: "Project not found." };
  }
  const lockPath = path.join(projectDir, "lock.json");
  const now = new Date().toISOString();
  const nextLock: ProjectLock = {
    lockState: "unlocked",
    activeAgent: null,
    executionId: null,
    startedAt: null,
    lastUpdatedAt: now,
    note: note ?? "Session stopped and unlocked safely.",
  };
  fs.writeFileSync(lockPath, JSON.stringify(nextLock, null, 2), "utf-8");
  return { ok: true, lock: nextLock };
}

export function switchProjectAgent(
  id: string,
  newProvider: AgentProvider,
  handoverNote?: string
): { ok: true; project: StudioProjectDetail } | { ok: false; conflict: boolean; error: string } {
  const projectDir = resolveProjectDir(id);
  if (!projectDir) {
    return { ok: false, conflict: false, error: "Project not found." };
  }
  const reqPath = path.join(projectDir, "request.json");
  if (!fs.existsSync(reqPath)) {
    return { ok: false, conflict: false, error: "Project request.json not found." };
  }

  const lock = safeReadJson<ProjectLock>(path.join(projectDir, "lock.json")) ?? createDefaultLock();
  if (lock.lockState === "locked") {
    return {
      ok: false,
      conflict: true,
      error: `Cannot switch Agent while project is locked by ${lock.activeAgent}. Unlock first.`,
    };
  }

  const req = safeReadJson<StudioRequest>(reqPath)!;
  const oldProvider = req.agent?.provider ?? "antigravity";
  req.agent = { provider: newProvider, triggerMode: "manual" };
  fs.writeFileSync(reqPath, JSON.stringify(req, null, 2), "utf-8");

  const now = new Date().toISOString();

  // Also reassign pending agent-owned steps in status.json to the new Agent
  const statusPath = path.join(projectDir, "status.json");
  const existingStatus = safeReadJson<StudioStatus>(statusPath);
  if (existingStatus && Array.isArray(existingStatus.steps)) {
    existingStatus.steps = existingStatus.steps.map((s) =>
      s.owner === "agent" && s.status === "pending"
        ? { ...s, executor: newProvider }
        : s
    );
    existingStatus.updatedAt = now;
    fs.writeFileSync(statusPath, JSON.stringify(existingStatus, null, 2), "utf-8");
  }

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
    summary: `Handed off from ${getAgentAdapter(oldProvider).displayName} to ${getAgentAdapter(newProvider).displayName}${handoverNote ? ` — ${handoverNote}` : ""}`,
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
  const loc = resolveProjectLocation(id);
  if (!loc) return null;
  const handoverPath = path.join(loc.projectDir, "handover.json");
  const detail = readStudioProjectDetailFromDir(loc.projectDir, loc.topicSlug, loc.topicName);
  const current =
    safeReadJson<ProjectHandover>(handoverPath) ??
    createDefaultHandover(id, toRelPath(loc.projectDir), detail?.status.steps ?? createDefaultSteps());

  const next: ProjectHandover = {
    ...current,
    ...patch,
    projectId: id,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(handoverPath, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
