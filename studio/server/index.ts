import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import chokidar from "chokidar";
import {
  OUTPUT_DIR,
  STUDIO_PROJECTS_DIR,
  WORKSPACE_ROOT,
  acquireProjectLock,
  createStudioProject,
  getStudioProjectDetail,
  listAllProjects,
  makeMediaUrls,
  releaseProjectLock,
  saveProjectFeedback,
  switchProjectAgent,
  updateProjectHandover,
  updateProjectStepStatus,
} from "./projects.js";
import { isValidAgentProvider, listAgentAdapters } from "./agent-adapters.js";
import { StudioJobQueue } from "./job-queue.js";
import type { ExecutorId, JobKind, VoiceOption } from "./types.js";

const PORT = Number(process.env.STUDIO_PORT ?? 3002);
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const jobQueue = new StudioJobQueue();
const sseClients = new Set<express.Response>();

function broadcastSSE(event: string, payload: unknown): void {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    res.write(data);
  }
}

jobQueue.on("job-updated", (job) => broadcastSSE("job-updated", job));
jobQueue.on("job-log", (entry) => broadcastSSE("job-log", entry));
jobQueue.on("projects-changed", (info) => broadcastSSE("projects-changed", info));

fs.mkdirSync(STUDIO_PROJECTS_DIR, { recursive: true });
let watchTimer: NodeJS.Timeout | null = null;
const watcher = chokidar.watch(STUDIO_PROJECTS_DIR, {
  ignoreInitial: true,
  depth: 3,
});
watcher.on("all", (_eventName, changedPath) => {
  if (watchTimer) clearTimeout(watchTimer);
  watchTimer = setTimeout(() => {
    broadcastSSE("projects-changed", {
      path: path.relative(WORKSPACE_ROOT, changedPath).split(path.sep).join("/"),
      timestamp: new Date().toISOString(),
    });
  }, 250);
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "ai-video-studio-server",
    architecture: "agent-agnostic-file-based-local",
    workspaceRoot: WORKSPACE_ROOT,
    timestamp: new Date().toISOString(),
  });
});

// Supported AI Agent adapters
app.get("/api/agents", (_req, res) => {
  res.json({ agents: listAgentAdapters() });
});

app.get("/api/voices", (_req, res) => {
  const sampleDir = path.join(OUTPUT_DIR, "voice-samples");
  const findSample = (slug: string): string | undefined => {
    if (!fs.existsSync(sampleDir)) return undefined;
    const files = fs.readdirSync(sampleDir);
    const match = files.find((f) => f.toLowerCase().includes(slug) && f.includes("0.95x"));
    return match ? makeMediaUrls(path.join(sampleDir, match)).url : undefined;
  };

  const voices: VoiceOption[] = [
    {
      id: "Thanh Bình",
      label: "Thanh Bình — Nam Miền Bắc (Khuyên dùng)",
      provider: "vieneu-tts",
      region: "Miền Bắc",
      gender: "Nam",
      recommended: true,
      sampleUrl: findSample("thanh-binh"),
    },
    {
      id: "Hải Đăng",
      label: "Hải Đăng — Nam Miền Bắc",
      provider: "vieneu-tts",
      region: "Miền Bắc",
      gender: "Nam",
      sampleUrl: findSample("hải đăng"),
    },
    {
      id: "Phạm Tuyền",
      label: "Phạm Tuyền — Nam Miền Bắc",
      provider: "vieneu-tts",
      region: "Miền Bắc",
      gender: "Nam",
      sampleUrl: findSample("pham-tuyen"),
    },
    {
      id: "Thiện Minh",
      label: "Thiện Minh — Nam Miền Bắc",
      provider: "vieneu-tts",
      region: "Miền Bắc",
      gender: "Nam",
      sampleUrl: findSample("thiện minh"),
    },
    {
      id: "Thiện Tâm Đức",
      label: "Thiện Tâm Đức — Nam Miền Bắc",
      provider: "vieneu-tts",
      region: "Miền Bắc",
      gender: "Nam",
      sampleUrl: findSample("thien-tam-duc"),
    },
  ];
  res.json({ voices });
});

app.get("/api/projects", (_req, res) => {
  try {
    res.json({ projects: listAllProjects() });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.post("/api/projects", (req, res) => {
  try {
    const body = req.body ?? {};
    if (!body.topic || typeof body.topic !== "string" || !body.topic.trim()) {
      res.status(400).json({ error: "Vui lòng nhập chủ đề video." });
      return;
    }
    const agentProvider = isValidAgentProvider(body.agentProvider)
      ? body.agentProvider
      : isValidAgentProvider(body.agent?.provider)
        ? body.agent.provider
        : "antigravity";

    const project = createStudioProject({
      topic: body.topic,
      prompt: typeof body.prompt === "string" && body.prompt.trim() ? body.prompt : body.topic,
      series: typeof body.series === "string" ? body.series : undefined,
      durationSec: Number(body.durationSec ?? 90),
      language: typeof body.language === "string" ? body.language : "vi",
      voiceProvider: body.voiceProvider === "edge-tts" ? "edge-tts" : "vieneu-tts",
      voiceId: typeof body.voiceId === "string" ? body.voiceId : "Thanh Bình",
      speakingRate: Number(body.speakingRate ?? 0.95),
      visualStyle:
        typeof body.visualStyle === "string"
          ? body.visualStyle
          : "Cinematic Hybrid Animated Documentary",
      pacingMode:
        body.pacingMode === "fast" || body.pacingMode === "balanced" ? body.pacingMode : "slow",
      enableSubtitles: body.enableSubtitles !== false,
      subtitleMode: body.subtitleMode ?? "minimal",
      aspectRatios: Array.isArray(body.aspectRatios) ? body.aspectRatios : ["landscape", "portrait"],
      agentProvider,
      notes: typeof body.notes === "string" ? body.notes : undefined,
    });
    broadcastSSE("projects-changed", { projectId: project.id, action: "created" });
    res.status(201).json({ project });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.get("/api/projects/:id", (req, res) => {
  const detail = getStudioProjectDetail(req.params.id);
  if (!detail) {
    res.status(404).json({ error: "Không tìm thấy dự án." });
    return;
  }
  res.json({ project: detail });
});

app.put("/api/projects/:id/feedback", (req, res) => {
  const markdown = typeof req.body?.markdown === "string" ? req.body.markdown : "";
  const ok = saveProjectFeedback(req.params.id, markdown);
  if (!ok) {
    res.status(400).json({ error: "Không thể lưu feedback cho dự án này." });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "feedback" });
  res.json({ ok: true });
});

app.put("/api/projects/:id/status", (req, res) => {
  const { stepId, status, detail, executor } = req.body ?? {};
  if (!stepId || !status) {
    res.status(400).json({ error: "Thiếu stepId hoặc status." });
    return;
  }
  const updated = updateProjectStepStatus(req.params.id, stepId, status, detail, executor);
  if (!updated) {
    res.status(404).json({ error: "Không thể cập nhật trạng thái dự án." });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "status" });
  res.json({ status: updated });
});

// Concurrency & Locking endpoints
app.post("/api/projects/:id/lock", (req, res) => {
  const activeAgent = (req.body?.activeAgent ?? "antigravity") as ExecutorId;
  const note = typeof req.body?.note === "string" ? req.body.note : undefined;
  const result = acquireProjectLock(req.params.id, activeAgent, note);
  if (!result.ok) {
    res.status(result.conflict ? 409 : 400).json({ error: result.error, lock: result.lock });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "locked" });
  res.json({ lock: result.lock });
});

app.post("/api/projects/:id/unlock", (req, res) => {
  const note = typeof req.body?.note === "string" ? req.body.note : undefined;
  const result = releaseProjectLock(req.params.id, note);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "unlocked" });
  res.json({ lock: result.lock });
});

// Switch AI Agent safely (requires unlocked project)
app.put("/api/projects/:id/agent", (req, res) => {
  const provider = req.body?.provider;
  if (!isValidAgentProvider(provider)) {
    res.status(400).json({ error: "Provider AI Agent không hợp lệ." });
    return;
  }
  const handoverNote =
    typeof req.body?.handoverNote === "string" ? req.body.handoverNote : undefined;
  const result = switchProjectAgent(req.params.id, provider, handoverNote);
  if (!result.ok) {
    res.status(result.conflict ? 409 : 400).json({ error: result.error });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "agent-switched" });
  res.json({ project: result.project });
});

// Update handover notes/checkpoints
app.put("/api/projects/:id/handover", (req, res) => {
  const updated = updateProjectHandover(req.params.id, req.body ?? {});
  if (!updated) {
    res.status(404).json({ error: "Không thể cập nhật handover.json." });
    return;
  }
  broadcastSSE("projects-changed", { projectId: req.params.id, action: "handover-updated" });
  res.json({ handover: updated });
});

// Jobs
app.get("/api/jobs", (_req, res) => {
  res.json({ jobs: jobQueue.listJobs() });
});

app.post("/api/projects/:id/jobs", (req, res) => {
  try {
    const kind = req.body?.kind as JobKind | undefined;
    if (!kind) {
      res.status(400).json({ error: "Thiếu loại tác vụ (kind)." });
      return;
    }
    const job = jobQueue.enqueue(req.params.id, kind, {
      profiles: Array.isArray(req.body?.profiles) ? req.body.profiles : undefined,
      videoPath: typeof req.body?.videoPath === "string" ? req.body.videoPath : undefined,
      force: Boolean(req.body?.force),
    });
    res.status(202).json({ job });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.get("/api/logs", (req, res) => {
  const rel = typeof req.query.path === "string" ? req.query.path : "";
  const resolved = resolveSafeWorkspacePath(rel);
  if (!resolved || !fs.existsSync(resolved)) {
    res.status(404).json({ error: "Không tìm thấy tệp log." });
    return;
  }
  res.json({ content: fs.readFileSync(resolved, "utf-8") });
});

app.get("/api/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  sseClients.add(res);
  const heartbeat = setInterval(() => {
    res.write(`: heartbeat\n\n`);
  }, 20000);

  req.on("close", () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

const ALLOWED_ROOTS = ["studio-projects", "output", "public", "episodes", "studio/.logs"];

function resolveSafeWorkspacePath(relPath: string): string | null {
  if (!relPath || relPath.includes("..")) return null;
  const normalized = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!ALLOWED_ROOTS.some((root) => normalized === root || normalized.startsWith(`${root}/`))) {
    return null;
  }
  const abs = path.resolve(WORKSPACE_ROOT, normalized);
  if (!abs.startsWith(WORKSPACE_ROOT)) return null;
  return abs;
}

const MIME_MAP: Record<string, string> = {
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".srt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".log": "text/plain; charset=utf-8",
};

app.get("/api/media", (req, res) => {
  const rel = typeof req.query.path === "string" ? req.query.path : "";
  const abs = resolveSafeWorkspacePath(rel);
  if (!abs || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    res.status(404).json({ error: "Không tìm thấy tệp media." });
    return;
  }

  const stat = fs.statSync(abs);
  const ext = path.extname(abs).toLowerCase();
  const contentType = MIME_MAP[ext] ?? "application/octet-stream";

  if (req.query.download === "1") {
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(path.basename(abs))}"`
    );
    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", stat.size);
    fs.createReadStream(abs).pipe(res);
    return;
  }

  const range = req.headers.range;
  if (range) {
    const match = range.match(/bytes=(\d+)-(\d*)/);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(stat.size - 1, Number(match[2])) : stat.size - 1;
      const chunkSize = end - start + 1;
      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": contentType,
      });
      fs.createReadStream(abs, { start, end }).pipe(res);
      return;
    }
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
  });
  fs.createReadStream(abs).pipe(res);
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`[AI Video Studio] Agent-Agnostic Backend running at http://localhost:${PORT}`);
  console.log(`[AI Video Studio] Watching studio-projects at ${STUDIO_PROJECTS_DIR}`);
});
