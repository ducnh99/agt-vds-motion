import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import express from "express";
import cors from "cors";
import chokidar from "chokidar";
import {
  OUTPUT_DIR,
  STUDIO_PROJECTS_DIR,
  WORKSPACE_ROOT,
  acquireProjectLock,
  createStudioProject,
  createTopicFolder,
  getStudioProjectDetail,
  listAllProjects,
  listTopicFolders,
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
import { beginUpdate, checkRelease, updaterState, updateInProgress } from './updates.js';
import { referenceUpload, uploadedFiles, validateReferenceUploads, cleanupReferenceUploads } from './reference-images.js';

const PORT = Number(process.env.STUDIO_PORT ?? 3002);
const app = express();
app.set("etag", false);
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  next();
});

const jobQueue = new StudioJobQueue();
// Updating executes trusted local code. Restrict this API to the local Studio UI.
app.use('/api/updates', (req, res, next) => {
  const host = req.hostname;
  const origin = req.headers.origin;
  const allowedHost = ['localhost', '127.0.0.1', '[::1]'].includes(host);
  const allowedOrigin = !origin || ['localhost', '127.0.0.1'].some(hostname => [Number(process.env.STUDIO_WEB_PORT ?? 3001), PORT].some(port => origin === `http://${hostname}:${port}`));
  if (!allowedHost || !allowedOrigin || (req.method === 'POST' && !req.is('application/json'))) {
    res.status(403).json({ error: 'Updates are available only from the local Studio UI.' }); return;
  }
  next();
});
app.get('/api/updates/status', (_req, res) => res.json(updaterState()));
app.get('/api/updates/check', async (req, res) => {
  try { res.json(await checkRelease(req.query.force === '1')); }
  catch (error) { res.status(503).json({ ...updaterState(), available: false, error: error instanceof Error ? error.message : String(error) }); }
});
app.post('/api/updates/install', async (_req, res) => {
  try { res.status(202).json(await beginUpdate(jobQueue)); }
  catch (error) { res.status(409).json({ error: error instanceof Error ? error.message : String(error) }); }
});
app.use('/api', (req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && updateInProgress()) {
    res.status(409).json({ error: 'An app update is in progress. Please wait for Studio to restart.' }); return;
  }
  next();
});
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
  depth: 4,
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
// Push updater changes instead of asking every idle browser to poll status forever.
const updateWatcher = chokidar.watch(path.join(WORKSPACE_ROOT, '.updates/state.json'), { ignoreInitial: true });
updateWatcher.on('all', () => broadcastSSE('update-status', updaterState()));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    version: updaterState().currentVersion,
    supervisorPid: Number(process.env.VDS_SUPERVISOR_PID) || null,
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
    { id: "Thanh Bình", label: "Thanh Bình — Nam · Bắc · Kể chuyện (Mặc định)", provider: "vieneu-tts", region: "Bắc", gender: "Nam", recommended: true, sampleUrl: findSample("thanh-binh") },
    { id: "Thiện Minh", label: "Thiện Minh — Nam · Bắc · Kể chuyện", provider: "vieneu-tts", region: "Bắc", gender: "Nam", sampleUrl: findSample("thiện minh") },
    { id: "Thiền Tâm Đức", label: "Thiền Tâm Đức — Nam · Bắc · Kể chuyện", provider: "vieneu-tts", region: "Bắc", gender: "Nam", sampleUrl: findSample("thien-tam-duc") },
    { id: "Hải Đăng", label: "Hải Đăng — Nam · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nam", sampleUrl: findSample("hải đăng") },
    { id: "Phạm Tuyên", label: "Phạm Tuyên — Nam · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nam", sampleUrl: findSample("pham-tuyen") },
    { id: "Minh Đức", label: "Minh Đức — Nam · Bắc · Tin tức", provider: "vieneu-tts", region: "Bắc", gender: "Nam" },
    { id: "Xuân Vĩnh", label: "Xuân Vĩnh — Nam · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nam" },
    { id: "Quốc Tuấn", label: "Quốc Tuấn — Nam · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nam" },
    { id: "Adam bựa", label: "Adam bựa — Nam · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nam", sampleUrl: findSample("adam bựa") },
    { id: "Trúc Ly", label: "Trúc Ly — Nữ · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Mai Anh", label: "Mai Anh — Nữ · Bắc · Tin tức", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Ngọc Huyền", label: "Ngọc Huyền — Nữ · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Ngọc Linh", label: "Ngọc Linh — Nữ · Bắc · Kể chuyện", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Đoan Trang", label: "Đoan Trang — Nữ · Bắc · Tự nhiên", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Quỳnh Anh", label: "Quỳnh Anh — Nữ · Bắc · Đọc truyện", provider: "vieneu-tts", region: "Bắc", gender: "Nữ" },
    { id: "Quang Sơn", label: "Quang Sơn — Nam · Trung · Tự nhiên", provider: "vieneu-tts", region: "Trung", gender: "Nam" },
    { id: "Ngọc Trân", label: "Ngọc Trân — Nữ · Trung · Tự nhiên", provider: "vieneu-tts", region: "Trung", gender: "Nữ" },
    { id: "Thái Sơn", label: "Thái Sơn — Nam · Nam · Kể chuyện", provider: "vieneu-tts", region: "Nam", gender: "Nam" },
    { id: "Minh Triết", label: "Minh Triết — Nam · Nam · Tin tức", provider: "vieneu-tts", region: "Nam", gender: "Nam" },
    { id: "Đức Trí", label: "Đức Trí — Nam · Nam · Đọc truyện", provider: "vieneu-tts", region: "Nam", gender: "Nam" },
    { id: "Adam", label: "Adam — Nam · Nam · Tự nhiên", provider: "vieneu-tts", region: "Nam", gender: "Nam" },
    { id: "Thùy Dung", label: "Thùy Dung — Nữ · Nam · Tin tức", provider: "vieneu-tts", region: "Nam", gender: "Nữ" },
    { id: "Thục Đoan", label: "Thục Đoan — Nữ · Nam · Kể chuyện", provider: "vieneu-tts", region: "Nam", gender: "Nữ" },
    { id: "Mỹ Duyên", label: "Mỹ Duyên — Nữ · Nam · Đọc truyện", provider: "vieneu-tts", region: "Nam", gender: "Nữ" },
    { id: "Kim Thanh", label: "Kim Thanh — Nữ · Nam · Đọc truyện", provider: "vieneu-tts", region: "Nam", gender: "Nữ" },
  ];
  res.json({ voices });
});

// Open a workspace folder/path directly in OS File Explorer
app.post("/api/open-path", (req, res) => {
  const rel = typeof req.body?.path === "string" ? req.body.path.trim() : "";
  const abs = resolveSafeWorkspacePath(rel);
  if (!abs) {
    res.status(400).json({ error: "Invalid or restricted workspace path." });
    return;
  }
  if (!fs.existsSync(abs)) {
    fs.mkdirSync(abs, { recursive: true });
  }
  const targetDir = fs.statSync(abs).isDirectory() ? abs : path.dirname(abs);
  try {
    if (process.platform === "win32") {
      const child = spawn("explorer.exe", [targetDir], { detached: true, stdio: "ignore" });
      child.unref();
    } else if (process.platform === "darwin") {
      const child = spawn("open", [targetDir], { detached: true, stdio: "ignore" });
      child.unref();
    } else {
      const child = spawn("xdg-open", [targetDir], { detached: true, stdio: "ignore" });
      child.unref();
    }
    res.json({ ok: true, openedPath: targetDir });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.get("/api/projects", (_req, res) => {
  try {
    res.json({
      projects: listAllProjects(),
      topics: listTopicFolders(),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

app.post("/api/topics", (req, res) => {
  try {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name) {
      res.status(400).json({ error: "Topic folder name is required." });
      return;
    }
    const topic = createTopicFolder(name);
    broadcastSSE("projects-changed", { topicSlug: topic.slug, action: "topic-created" });
    res.status(201).json({ topic });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

const receiveReferences = referenceUpload(WORKSPACE_ROOT);
app.post('/api/projects', (req, res, next) => {
  receiveReferences(req, res, error => {
    if (error) {
      cleanupReferenceUploads(uploadedFiles(req.files));
      res.status(400).json({ error: error instanceof Error ? error.message : String(error) }); return;
    }
    next();
  });
}, async (req, res) => {
  try {
    const body = req.is('multipart/form-data') ? JSON.parse(req.body?.payload ?? '{}') : (req.body ?? {});
    if (!body.topic || typeof body.topic !== "string" || !body.topic.trim()) {
      res.status(400).json({ error: "Vui lòng nhập chủ đề video." });
      return;
    }
    const agentProvider = isValidAgentProvider(body.agentProvider)
      ? body.agentProvider
      : isValidAgentProvider(body.agent?.provider)
        ? body.agent.provider
        : "antigravity";

    const referenceUploads = await validateReferenceUploads(uploadedFiles(req.files));
    const project = createStudioProject({
      referenceUploads,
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
    res.status(400).json({ error: err instanceof Error ? err.message : String(err) });
  } finally {
    cleanupReferenceUploads(uploadedFiles(req.files));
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

const ALLOWED_ROOTS = [
  "studio-projects",
  "output",
  "public",
  "episodes",
  "studio/.logs",
  "SETUP.md",
  "docs",
];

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
