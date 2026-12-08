import type { ReferenceImage } from '../shared/reference-images.js';
export type AspectRatioKey = "landscape" | "portrait" | "square";
export type PacingMode = "slow" | "balanced" | "fast";
export type SubtitleMode = "none" | "minimal" | "standard" | "keyword";
export type StepStatus = "pending" | "in_progress" | "done" | "failed" | "skipped";
export type StepOwner = "agent" | "local" | "user";

export type AgentProvider =
  | "antigravity"
  | "claude-code"
  | "codex"
  | "cursor"
  | "meta-muse"
  | "generic";
export type ExecutorId = AgentProvider | "local-engine" | "user";

export interface AgentConfig {
  provider: AgentProvider;
  triggerMode: "manual";
}

export interface AgentAdapterInfo {
  provider: AgentProvider;
  displayName: string;
  shortName: string;
  instructionEntrypoint: string;
  verificationStatus: "tested" | "compatible_design";
  description: string;
}

export interface ProjectLock {
  lockState: "unlocked" | "locked";
  activeAgent: ExecutorId | null;
  executionId: string | null;
  startedAt: string | null;
  lastUpdatedAt: string;
  note?: string;
}

export interface AgentHistoryEntry {
  id: string;
  executor: ExecutorId;
  role: string;
  summary: string;
  checkpoint?: string;
  startedAt: string;
  finishedAt?: string;
  status: "in_progress" | "completed" | "handed_off" | "failed";
}

export interface ProjectHandover {
  projectId: string;
  currentStep: string;
  completedSteps: string[];
  pendingTasks: string[];
  currentCheckpoint: string;
  lastCompletedCheckpoint: string;
  knownIssues: string[];
  userFeedbackSummary: string;
  productionDecisions: string[];
  modifiedFiles: string[];
  artifactReferences: string[];
  lastExecutor: ExecutorId;
  handoverNotes: string;
  updatedAt: string;
}

export interface StudioRequest {
  referenceImages?: ReferenceImage[];
  id: string;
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
  agent: AgentConfig;
  notes?: string;
  createdAt: string;
}

export interface StudioStep {
  id: string;
  label: string;
  checkpoint: string;
  owner: StepOwner;
  status: StepStatus;
  executor?: ExecutorId;
  detail?: string;
  updatedAt?: string;
}

export interface StudioStatus {
  projectId: string;
  overallStatus: "draft" | "in_progress" | "ready_to_render" | "rendering" | "completed" | "failed";
  progressPercent: number;
  updatedAt: string;
  steps: StudioStep[];
  agentHistory: AgentHistoryEntry[];
}

export interface MediaFileEntry {
  name: string;
  relPath: string;
  url: string;
  downloadUrl: string;
  sizeBytes: number;
  category: "video" | "preview" | "thumbnail" | "subtitle" | "audio" | "report";
  profile?: AspectRatioKey;
}

export interface StudioProjectSummary {
  id: string;
  title: string;
  topic: string;
  topicSlug: string;
  topicName: string;
  projectDirRel: string;
  source: "studio" | "legacy";
  createdAt: string;
  updatedAt: string;
  durationSec: number;
  language: string;
  voiceLabel: string;
  visualStyle: string;
  pacingMode: PacingMode;
  aspectRatios: AspectRatioKey[];
  agentProvider: AgentProvider;
  lockState: "unlocked" | "locked";
  activeAgent: ExecutorId | null;
  overallStatus: StudioStatus["overallStatus"];
  progressPercent: number;
  thumbnailUrl?: string;
  videoCount: number;
  previewCount: number;
  hasEpisodeJson: boolean;
  episodeJsonPath?: string;
}

export interface StudioTopicFolder {
  slug: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  projects: StudioProjectSummary[];
}

export interface StudioProjectDetail extends StudioProjectSummary {
  request: StudioRequest;
  status: StudioStatus;
  lock: ProjectLock;
  handover: ProjectHandover;
  agentAdapter: AgentAdapterInfo;
  agentInstruction: string;
  agentRevisionInstruction: string;
  feedbackMarkdown: string;
  researchMarkdown?: string;
  scriptMarkdown?: string;
  storyboardMarkdown?: string;
  productionReportMarkdown?: string;
  timelineReportMarkdown?: string;
  animationReportMarkdown?: string;
  episodeJson?: Record<string, unknown>;
  assetManifest?: Record<string, unknown>;
  videos: MediaFileEntry[];
  previews: MediaFileEntry[];
  thumbnails: MediaFileEntry[];
  subtitles: MediaFileEntry[];
  audioFiles: MediaFileEntry[];
  logFiles: { name: string; relPath: string; sizeBytes: number; updatedAt: string }[];
}

export type JobKind =
  | "tts"
  | "qa-images"
  | "qa-pacing"
  | "qa-audio"
  | "render-previews"
  | "render-video"
  | "remotion-studio";

export interface StudioJob {
  id: string;
  projectId: string;
  projectTitle: string;
  kind: JobKind;
  executor: ExecutorId;
  label: string;
  status: "queued" | "running" | "completed" | "failed";
  progress: number;
  createdAt: string;
  startedAt?: string;
  finishedAt?: string;
  logFile?: string;
  error?: string;
  recentLines: string[];
  params?: Record<string, unknown>;
}

export interface VoiceOption {
  id: string;
  label: string;
  provider: "vieneu-tts" | "edge-tts";
  region: string;
  gender: string;
  recommended?: boolean;
  sampleUrl?: string;
}
