import type {
  AgentAdapterInfo,
  AgentProvider,
  AspectRatioKey,
  JobKind,
  PacingMode,
  StudioJob,
  StudioProjectDetail,
  StudioProjectSummary,
  StudioTopicFolder,
  SubtitleMode,
  VoiceOption,
} from "../server/types";

export async function fetchAgents(): Promise<AgentAdapterInfo[]> {
  const res = await fetch("/api/agents", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load AI Agents");
  const data = await res.json();
  return data.agents ?? [];
}

export async function fetchLibrary(): Promise<{
  projects: StudioProjectSummary[];
  topics: StudioTopicFolder[];
}> {
  const res = await fetch("/api/projects", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load project library");
  const data = await res.json();
  return {
    projects: data.projects ?? [],
    topics: data.topics ?? [],
  };
}

export async function createTopic(name: string): Promise<StudioTopicFolder> {
  const res = await fetch("/api/topics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Failed to create topic folder");
  return data.topic;
}

export async function fetchProjectDetail(id: string): Promise<StudioProjectDetail> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load project details");
  const data = await res.json();
  return data.project;
}

export async function fetchVoices(): Promise<VoiceOption[]> {
  const res = await fetch("/api/voices", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load voice list");
  const data = await res.json();
  return data.voices ?? [];
}

export async function fetchJobs(): Promise<StudioJob[]> {
  const res = await fetch("/api/jobs", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load job queue");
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
}, referenceImages: File[] = []): Promise<StudioProjectDetail> {
  const multipart = new FormData();
  multipart.append('payload', JSON.stringify(payload));
  for (const file of referenceImages) multipart.append('referenceImages', file);
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: referenceImages.length ? undefined : { "Content-Type": "application/json" },
    body: referenceImages.length ? multipart : JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Failed to create project");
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
    throw new Error(data.error ?? "Failed to save feedback");
  }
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
  if (!res.ok) throw new Error(data.error ?? "Failed to switch AI Agent");
  return data.project;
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
  if (!res.ok) throw new Error(data.error ?? "Failed to start job");
  return data.job;
}

export async function openWorkspacePath(relPath: string): Promise<void> {
  const res = await fetch("/api/open-path", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path: relPath }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Failed to open folder");
  }
}

export async function fetchLogContent(relPath: string): Promise<string> {
  const res = await fetch(`/api/logs?path=${encodeURIComponent(relPath)}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to read log file");
  const data = await res.json();
  return data.content ?? "";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
