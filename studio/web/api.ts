import type {
  AgentAdapterInfo,
  AgentProvider,
  AspectRatioKey,
  ExecutorId,
  JobKind,
  PacingMode,
  ProjectHandover,
  ProjectLock,
  StudioJob,
  StudioProjectDetail,
  StudioProjectSummary,
  SubtitleMode,
  VoiceOption,
} from "../server/types";

export async function fetchAgents(): Promise<AgentAdapterInfo[]> {
  const res = await fetch("/api/agents");
  if (!res.ok) throw new Error("Không thể tải danh sách AI Agent");
  const data = await res.json();
  return data.agents ?? [];
}

export async function fetchProjects(): Promise<StudioProjectSummary[]> {
  const res = await fetch("/api/projects");
  if (!res.ok) throw new Error("Không thể tải danh sách dự án");
  const data = await res.json();
  return data.projects ?? [];
}

export async function fetchProjectDetail(id: string): Promise<StudioProjectDetail> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error("Không thể tải chi tiết dự án");
  const data = await res.json();
  return data.project;
}

export async function fetchVoices(): Promise<VoiceOption[]> {
  const res = await fetch("/api/voices");
  if (!res.ok) throw new Error("Không thể tải danh sách giọng đọc");
  const data = await res.json();
  return data.voices ?? [];
}

export async function fetchJobs(): Promise<StudioJob[]> {
  const res = await fetch("/api/jobs");
  if (!res.ok) throw new Error("Không thể tải hàng đợi tác vụ");
  const data = await res.json();
  return data.jobs ?? [];
}

export async function createProject(payload: {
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
  agentProvider: AgentProvider;
  notes?: string;
}): Promise<StudioProjectDetail> {
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Tạo dự án thất bại");
  return data.project;
}

export async function saveFeedback(projectId: string, markdown: string): Promise<void> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/feedback`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ markdown }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Lưu ghi chú thất bại");
  }
}

export async function acquireLock(
  projectId: string,
  activeAgent: ExecutorId,
  note?: string
): Promise<ProjectLock> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/lock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ activeAgent, note }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Không thể khóa dự án");
  return data.lock;
}

export async function releaseLock(projectId: string, note?: string): Promise<ProjectLock> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/unlock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Không thể mở khóa dự án");
  return data.lock;
}

export async function switchAgent(
  projectId: string,
  provider: AgentProvider,
  handoverNote?: string
): Promise<StudioProjectDetail> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/agent`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider, handoverNote }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Không thể chuyển AI Agent");
  return data.project;
}

export async function saveHandover(
  projectId: string,
  patch: Partial<ProjectHandover>
): Promise<ProjectHandover> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/handover`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Không thể cập nhật handover.json");
  return data.handover;
}

export async function triggerJob(
  projectId: string,
  kind: JobKind,
  params?: { profiles?: AspectRatioKey[]; videoPath?: string; force?: boolean }
): Promise<StudioJob> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, ...params }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Không thể khởi chạy tác vụ");
  return data.job;
}

export async function fetchLogContent(relPath: string): Promise<string> {
  const res = await fetch(`/api/logs?path=${encodeURIComponent(relPath)}`);
  if (!res.ok) throw new Error("Không thể đọc tệp log");
  const data = await res.json();
  return data.content ?? "";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatAspectRatioLabel(ratio: AspectRatioKey): string {
  if (ratio === "landscape") return "16:9 Ngang";
  if (ratio === "portrait") return "9:16 Dọc";
  return "1:1 Vuông";
}

export function formatExecutorLabel(executor?: ExecutorId | null): string {
  if (!executor) return "Chưa phân công";
  switch (executor) {
    case "antigravity":
      return "Antigravity";
    case "claude-code":
      return "Claude Code";
    case "codex":
      return "OpenAI Codex";
    case "generic":
      return "Generic Agent";
    case "local-engine":
      return "Local Engine";
    case "user":
      return "Người dùng";
    default:
      return executor;
  }
}
