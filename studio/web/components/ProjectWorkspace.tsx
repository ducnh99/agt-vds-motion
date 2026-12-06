import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Check,
  Download,
  ExternalLink,
  FileText,
  Film,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  Mic,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
  Unlock,
  XCircle,
  X,
} from "lucide-react";
import type {
  AgentAdapterInfo,
  AgentProvider,
  AspectRatioKey,
  JobKind,
  StudioJob,
  StudioProjectDetail,
  StudioStep,
} from "../../server/types";
import {
  acquireLock,
  fetchLogContent,
  formatAspectRatioLabel,
  formatBytes,
  formatExecutorLabel,
  releaseLock,
  saveFeedback,
  saveHandover,
  switchAgent,
  triggerJob,
} from "../api";

interface Props {
  project: StudioProjectDetail;
  agents: AgentAdapterInfo[];
  jobs: StudioJob[];
  onBack: () => void;
  onRefresh: () => void;
}

type TabKey = "overview" | "script" | "storyboard" | "previews" | "render" | "logs";

export const ProjectWorkspace: React.FC<Props> = ({
  project,
  agents,
  jobs,
  onBack,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [copiedCmd, setCopiedCmd] = useState<"main" | "rev" | null>(null);
  const [feedback, setFeedback] = useState(project.feedbackMarkdown);
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [handoverNotes, setHandoverNotes] = useState(project.handover.handoverNotes);
  const [savingHandover, setSavingHandover] = useState(false);
  const [handoverSaved, setHandoverSaved] = useState(false);
  const [targetAgent, setTargetAgent] = useState<AgentProvider>(project.agentProvider);
  const [switchingAgent, setSwitchingAgent] = useState(false);
  const [lockBusy, setLockBusy] = useState(false);
  const [selectedRenderProfiles, setSelectedRenderProfiles] = useState<AspectRatioKey[]>(
    project.aspectRatios.length > 0 ? project.aspectRatios : ["landscape"]
  );
  const [activeVideoUrl, setActiveVideoUrl] = useState<string>(
    project.videos[0]?.url ?? ""
  );
  const [previewFilter, setPreviewFilter] = useState<"all" | "landscape" | "portrait">("all");
  const [lightboxImg, setLightboxImg] = useState<{ url: string; name: string } | null>(null);
  const [busyJobKind, setBusyJobKind] = useState<JobKind | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedLogFile, setSelectedLogFile] = useState<string | null>(null);
  const [logFileText, setLogFileText] = useState<string>("");

  const projectJobs = useMemo(
    () => jobs.filter((j) => j.projectId === project.id),
    [jobs, project.id]
  );

  const activeVideo =
    project.videos.find((v) => v.url === activeVideoUrl) ?? project.videos[0];

  const scenes = useMemo(() => {
    const ep = project.episodeJson as { scenes?: Array<Record<string, unknown>> } | undefined;
    return Array.isArray(ep?.scenes) ? ep.scenes : [];
  }, [project.episodeJson]);

  const filteredPreviews = useMemo(() => {
    if (previewFilter === "all") return project.previews;
    return project.previews.filter((p) => p.profile === previewFilter);
  }, [project.previews, previewFilter]);

  const isLocked = project.lock.lockState === "locked";

  const copyText = async (text: string, which: "main" | "rev") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(which);
      setTimeout(() => setCopiedCmd(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleSaveFeedback = async () => {
    setSavingFeedback(true);
    setActionError(null);
    try {
      await saveFeedback(project.id, feedback);
      setFeedbackSaved(true);
      setTimeout(() => setFeedbackSaved(false), 2000);
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Không thể lưu ghi chú.");
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleSaveHandover = async () => {
    setSavingHandover(true);
    setActionError(null);
    try {
      await saveHandover(project.id, { handoverNotes });
      setHandoverSaved(true);
      setTimeout(() => setHandoverSaved(false), 2000);
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Không thể lưu handover.json.");
    } finally {
      setSavingHandover(false);
    }
  };

  const handleToggleLock = async () => {
    setLockBusy(true);
    setActionError(null);
    try {
      if (isLocked) {
        await releaseLock(project.id, "Người dùng xác nhận dừng phiên làm việc và mở khóa.");
      } else {
        await acquireLock(
          project.id,
          project.agentProvider,
          `Khóa phiên cho ${project.agentAdapter.displayName}`
        );
      }
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Thao tác khóa dự án thất bại.");
    } finally {
      setLockBusy(false);
    }
  };

  const handleSwitchAgent = async () => {
    if (targetAgent === project.agentProvider) return;
    setSwitchingAgent(true);
    setActionError(null);
    try {
      await switchAgent(project.id, targetAgent, handoverNotes);
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Không thể chuyển đổi AI Agent.");
    } finally {
      setSwitchingAgent(false);
    }
  };

  const handleRunJob = async (
    kind: JobKind,
    params?: { profiles?: AspectRatioKey[]; videoPath?: string }
  ) => {
    setBusyJobKind(kind);
    setActionError(null);
    try {
      await triggerJob(project.id, kind, params);
      if (kind !== "remotion-studio") {
        setActiveTab("logs");
      }
      onRefresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Không thể chạy tác vụ.");
    } finally {
      setBusyJobKind(null);
    }
  };

  const toggleRenderProfile = (profile: AspectRatioKey) => {
    setSelectedRenderProfiles((prev) => {
      if (prev.includes(profile)) {
        if (prev.length === 1) return prev;
        return prev.filter((p) => p !== profile);
      }
      return [...prev, profile];
    });
  };

  const openLogFile = async (relPath: string) => {
    setSelectedLogFile(relPath);
    try {
      const content = await fetchLogContent(relPath);
      setLogFileText(content);
    } catch {
      setLogFileText("Không thể đọc nội dung tệp log.");
    }
  };

  const renderStepIcon = (step: StudioStep) => {
    if (step.status === "done") return <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />;
    if (step.status === "in_progress")
      return <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" />;
    if (step.status === "failed") return <XCircle className="h-4 w-4 text-rose-500 dark:text-rose-400" />;
    return <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" />;
  };

  const cardClass =
    "rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none";

  return (
    <div className="space-y-6">
      {/* Sub-header metadata & actions */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <button
            onClick={onBack}
            className="mt-0.5 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Quay lại thư viện"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  project.source === "studio"
                    ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                }`}
              >
                {project.source === "studio" ? "Studio Project" : "Thư viện sẵn có"}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-medium text-violet-800 dark:bg-violet-500/15 dark:text-violet-300">
                <Bot className="h-3 w-3" /> {project.agentAdapter.displayName}
              </span>
              {project.source === "studio" && (
                <span
                  className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isLocked
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
                  }`}
                >
                  {isLocked ? (
                    <>
                      <Lock className="h-3 w-3" /> Khóa bởi {formatExecutorLabel(project.lock.activeAgent)}
                    </>
                  ) : (
                    <>
                      <Unlock className="h-3 w-3" /> Đang mở khóa
                    </>
                  )}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>⏱ {project.durationSec}s</span>
              <span>•</span>
              <span>🎙 {project.voiceLabel}</span>
              <span>•</span>
              <span>🎬 Pacing: {project.pacingMode}</span>
              <span>•</span>
              <span>
                📍 Checkpoint:{" "}
                <code className="text-[#5B21B6] dark:text-violet-300">
                  {project.handover.lastCompletedCheckpoint}
                </code>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                {project.aspectRatios.map((r) => (
                  <span
                    key={r}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {formatAspectRatioLabel(r)}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleRunJob("remotion-studio")}
            disabled={busyJobKind !== null}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Mở Remotion Studio
          </button>
          {project.hasEpisodeJson && (
            <button
              onClick={() => setActiveTab("render")}
              className="flex items-center gap-1.5 rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
            >
              <Play className="h-3.5 w-3.5" /> Render & Đầu ra ({project.videos.length})
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {actionError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            { key: "overview", label: "Tổng quan, Agent & Tiến độ", icon: Sparkles },
            { key: "script", label: "Kịch bản & Nghiên cứu", icon: FileText },
            { key: "storyboard", label: `Storyboard (${scenes.length})`, icon: Layers },
            {
              key: "previews",
              label: `Xem trước (${project.previews.length})`,
              icon: ImageIcon,
            },
            {
              key: "render",
              label: `Render & Video (${project.videos.length})`,
              icon: Film,
            },
            {
              key: "logs",
              label: `Logs (${projectJobs.length})`,
              icon: Terminal,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#6D28D9] text-white shadow-sm shadow-[#6D28D9]/25"
                  : "text-slate-600 hover:bg-white hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Dynamic Agent Instruction */}
            <div className="rounded-2xl border border-[#6D28D9]/30 bg-[#6D28D9]/5 p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-[#5B21B6] dark:text-violet-300">
                    <Bot className="h-4 w-4" /> Hướng dẫn dành cho {project.agentAdapter.displayName}
                  </h2>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Entrypoint: {project.agentAdapter.instructionEntrypoint}
                  </div>
                </div>
                <button
                  onClick={() => copyText(project.agentInstruction, "main")}
                  className="flex items-center gap-1.5 rounded-lg bg-[#6D28D9] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                >
                  {copiedCmd === "main" ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Đã sao chép
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy hướng dẫn cho {project.agentAdapter.shortName}
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-200">
                {project.agentInstruction}
              </pre>
            </div>

            {/* 10-step Pipeline */}
            <div className={cardClass}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Tiến độ sản xuất (10 Checkpoint)
                </h2>
                <span className="font-mono text-xs font-semibold text-[#5B21B6] dark:text-violet-400">
                  {project.progressPercent}%
                </span>
              </div>
              <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-emerald-400 transition-all"
                  style={{ width: `${project.progressPercent}%` }}
                />
              </div>
              <div className="space-y-2.5">
                {project.status.steps.map((step, idx) => (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800/80 dark:bg-slate-950/60"
                  >
                    <div className="flex items-center gap-3">
                      {renderStepIcon(step)}
                      <div>
                        <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {idx + 1}. {step.label}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono">{step.checkpoint}</span>
                          {step.detail && <span>• {step.detail}</span>}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        step.executor === "local-engine"
                          ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300"
                          : step.executor === "user"
                            ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            : "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300"
                      }`}
                    >
                      {formatExecutorLabel(
                        step.executor ??
                          (step.owner === "local" ? "local-engine" : project.agentProvider)
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent History */}
            <div className={cardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <History className="h-4 w-4 text-[#6D28D9]" /> Lịch sử Agent & Local Engine tham gia
              </h2>
              {project.status.agentHistory.length > 0 ? (
                <div className="space-y-2">
                  {project.status.agentHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800/80 dark:bg-slate-950/60"
                    >
                      <div>
                        <span className="font-semibold text-[#5B21B6] dark:text-violet-300">
                          {formatExecutorLabel(h.executor)}
                        </span>{" "}
                        <span className="text-slate-500 dark:text-slate-400">({h.role})</span>
                        <div className="mt-0.5 text-slate-800 dark:text-slate-200">{h.summary}</div>
                      </div>
                      <div className="text-right font-mono text-[10px] text-slate-500">
                        {h.checkpoint && (
                          <div className="text-slate-600 dark:text-slate-400">{h.checkpoint}</div>
                        )}
                        <div>{new Date(h.startedAt).toLocaleString("vi-VN")}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Chưa có bản ghi lịch sử nào.
                </p>
              )}
            </div>
          </div>

          {/* Right col */}
          <div className="space-y-6">
            {project.source === "studio" && (
              <div className={cardClass}>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {isLocked ? (
                    <Lock className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                  ) : (
                    <Unlock className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                  )}
                  Khóa Dự Án & Chuyển Đổi Agent
                </h2>

                <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Trạng thái khóa:</span>
                    <span
                      className={
                        isLocked
                          ? "font-semibold text-amber-600 dark:text-amber-300"
                          : "font-semibold text-emerald-600 dark:text-emerald-300"
                      }
                    >
                      {isLocked ? "LOCKED" : "UNLOCKED"}
                    </span>
                  </div>
                  {isLocked && (
                    <>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Active Agent:</span>
                        <span className="font-mono text-slate-800 dark:text-slate-200">
                          {formatExecutorLabel(project.lock.activeAgent)}
                        </span>
                      </div>
                      <div className="mt-1 truncate font-mono text-[10px] text-slate-500">
                        ID: {project.lock.executionId}
                      </div>
                    </>
                  )}
                </div>

                <button
                  onClick={handleToggleLock}
                  disabled={lockBusy}
                  className={`mb-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                    isLocked
                      ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-500/40 dark:hover:bg-amber-500/30"
                      : "bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {isLocked ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" /> Xác nhận dừng & Mở khóa
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" /> Khóa phiên cho {project.agentAdapter.shortName}
                    </>
                  )}
                </button>

                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Chuyển sang AI Agent khác (Handover)
                  </label>
                  <select
                    value={targetAgent}
                    onChange={(e) => setTargetAgent(e.target.value as AgentProvider)}
                    disabled={isLocked}
                    className="mb-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {agents.map((ag) => (
                      <option key={ag.provider} value={ag.provider}>
                        {ag.displayName}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleSwitchAgent}
                    disabled={isLocked || switchingAgent || targetAgent === project.agentProvider}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#6D28D9]/12 py-2 text-xs font-semibold text-[#5B21B6] ring-1 ring-[#6D28D9]/40 hover:bg-[#6D28D9]/20 disabled:opacity-40 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {switchingAgent ? "Đang bàn giao..." : "Xác nhận chuyển Agent"}
                  </button>
                  {isLocked && (
                    <p className="mt-2 text-[11px] text-amber-600 dark:text-amber-300/90">
                      Cần mở khóa dự án trước khi chuyển Agent để tránh xung đột ghi file đồng thời.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Local Tools */}
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Công cụ chạy cục bộ (Local Engine)
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => handleRunJob("tts")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-[#6D28D9]" /> Tạo giọng đọc VieNeu-TTS & Phụ đề
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("render-previews")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-[#6D28D9]" /> Tạo Keyframe Preview & Contact Sheet
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("qa-images")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" /> Kiểm tra trùng lặp ảnh (dHash)
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("qa-pacing")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-500 dark:text-emerald-400" /> Kiểm tra nhịp độ Timeline (Pacing)
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
              {!project.hasEpisodeJson && (
                <p className="mt-3 text-xs text-amber-600 dark:text-amber-300/90">
                  Các nút cục bộ sẽ tự mở khóa sau khi AI Agent tạo xong <code>episode.json</code>.
                </p>
              )}
            </div>

            {project.source === "studio" && (
              <>
                <div className={cardClass}>
                  <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
                    Ghi chú bàn giao (handover.json)
                  </h2>
                  <textarea
                    rows={3}
                    value={handoverNotes}
                    onChange={(e) => setHandoverNotes(e.target.value)}
                    placeholder="Ghi chú bàn giao giữa các Agent..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-[#6D28D9] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:placeholder-slate-500"
                  />
                  <button
                    onClick={handleSaveHandover}
                    disabled={savingHandover}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {handoverSaved ? "Đã lưu handover.json!" : savingHandover ? "Đang lưu..." : "Lưu bàn giao"}
                  </button>
                </div>

                <div className={cardClass}>
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      Ghi chú chỉnh sửa (feedback.md)
                    </h2>
                    <button
                      onClick={() => copyText(project.agentRevisionInstruction, "rev")}
                      className="flex items-center gap-1 text-xs font-medium text-[#5B21B6] hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300"
                    >
                      {copiedCmd === "rev" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy lệnh sửa
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Nhập góp ý sửa kịch bản, nhịp độ hoặc animation cho AI Agent..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-[#6D28D9] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:placeholder-slate-500"
                  />
                  <button
                    onClick={handleSaveFeedback}
                    disabled={savingFeedback}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-medium text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {feedbackSaved ? "Đã lưu feedback.md!" : savingFeedback ? "Đang lưu..." : "Lưu ghi chú"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SCRIPT & RESEARCH */}
      {activeTab === "script" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-[#5B21B6] dark:text-violet-400">
              Kịch bản lời thoại (script.md)
            </h2>
            {project.scriptMarkdown ? (
              <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {project.scriptMarkdown}
              </pre>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có tệp <code>script.md</code>. Sau khi AI Agent viết kịch bản, nội dung sẽ xuất hiện tại đây.
              </p>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Nghiên cứu & Nguồn kiểm chứng (research-references.md)
            </h2>
            {project.researchMarkdown ? (
              <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {project.researchMarkdown}
              </pre>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có tệp <code>research-references.md</code>.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STORYBOARD & ANIMATION */}
      {activeTab === "storyboard" && (
        <div className="space-y-6">
          {scenes.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {scenes.map((scene, idx) => {
                const fps = Number((project.episodeJson as { fps?: number })?.fps ?? 30);
                const durSec = (Number(scene.durationInFrames ?? 0) / fps).toFixed(1);
                const sceneType = String(scene.sceneType ?? "REAL_MEDIA");
                const expl = scene.explanatoryAnimation as
                  | { component?: string; description?: string; category?: string }
                  | undefined;
                return (
                  <div
                    key={String(scene.id ?? idx)}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {String(scene.name ?? `Cảnh ${idx + 1}`)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            sceneType === "HYBRID"
                              ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300"
                              : sceneType === "ANIMATED_EXPLANATION"
                                ? "bg-[#6D28D9]/15 text-[#5B21B6] dark:bg-[#6D28D9]/20 dark:text-violet-300"
                                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          }`}
                        >
                          {sceneType}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {durSec}s
                        </span>
                      </div>
                    </div>
                    <p className="mb-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      “{String(scene.narration ?? "")}”
                    </p>
                    {expl?.component && (
                      <div className="mt-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-900 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200">
                        <strong>Animation:</strong> <code>{expl.component}</code> ({expl.category})
                        {expl.description ? ` — ${expl.description}` : ""}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={cardClass}>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có danh sách cảnh trong <code>episode.json</code>.
              </p>
            </div>
          )}

          {project.storyboardMarkdown && (
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-semibold text-[#5B21B6] dark:text-violet-400">
                Chi tiết Storyboard (storyboard.md)
              </h2>
              <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {project.storyboardMarkdown}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PREVIEWS & AUDIO */}
      {activeTab === "previews" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {(["all", "landscape", "portrait"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setPreviewFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    previewFilter === f
                      ? "bg-[#6D28D9] text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {f === "all" ? "Tất cả ảnh" : f === "landscape" ? "16:9 Ngang" : "9:16 Dọc"}
                </button>
              ))}
            </div>
            {project.hasEpisodeJson && (
              <button
                onClick={() => handleRunJob("render-previews")}
                disabled={busyJobKind !== null}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ImageIcon className="h-3.5 w-3.5" /> Tạo lại Keyframe Preview
              </button>
            )}
          </div>

          {filteredPreviews.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPreviews.map((img) => (
                <button
                  key={img.relPath}
                  onClick={() => setLightboxImg({ url: img.url, name: img.name })}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-[#6D28D9]/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                >
                  <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img
                      src={img.url}
                      alt={img.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {img.name}
                    </span>
                    <span className="text-slate-500">{formatBytes(img.sizeBytes)}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className={cardClass}>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có ảnh preview nào cho bộ lọc này.
              </p>
            </div>
          )}

          {project.audioFiles.length > 0 && (
            <div className={cardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Mic className="h-4 w-4 text-[#6D28D9]" /> Âm thanh thuyết minh VieNeu-TTS ({project.audioFiles.length} tệp)
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {project.audioFiles.map((aud) => (
                  <div
                    key={aud.relPath}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="truncate font-mono text-slate-800 dark:text-slate-200">
                        {aud.name}
                      </span>
                      <span className="text-slate-500">{formatBytes(aud.sizeBytes)}</span>
                    </div>
                    <audio controls src={aud.url} className="h-8 w-full" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: RENDER & OUTPUTS */}
      {activeTab === "render" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className={cardClass}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Trình phát xem trước Video
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {project.videos.map((v) => (
                    <button
                      key={v.relPath}
                      onClick={() => setActiveVideoUrl(v.url)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                        activeVideo?.url === v.url
                          ? "bg-[#6D28D9] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                    >
                      {v.profile ? formatAspectRatioLabel(v.profile) : v.name}
                    </button>
                  ))}
                </div>
              </div>

              {activeVideo ? (
                <div className="flex flex-col items-center">
                  <video
                    key={activeVideo.url}
                    controls
                    src={activeVideo.url}
                    className={`rounded-xl bg-black ${
                      activeVideo.profile === "portrait"
                        ? "max-h-[68vh] w-auto"
                        : "max-h-[60vh] w-full"
                    }`}
                  />
                  <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {activeVideo.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{formatBytes(activeVideo.sizeBytes)}</span>
                      <button
                        onClick={() =>
                          handleRunJob("qa-audio", { videoPath: activeVideo.relPath })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Kiểm tra LUFS
                      </button>
                      <a
                        href={activeVideo.downloadUrl}
                        download
                        className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 font-semibold text-white hover:bg-emerald-600"
                      >
                        <Download className="h-3.5 w-3.5" /> Tải MP4
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Chưa có file MP4 nào được render. Chọn tỷ lệ bên phải và bấm Render Video.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Render Video Đa Tỷ Lệ
              </h2>
              <div className="space-y-2">
                {(["landscape", "portrait", "square"] as const).map((ratio) => {
                  const checked = selectedRenderProfiles.includes(ratio);
                  return (
                    <label
                      key={ratio}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                        checked
                          ? "border-[#6D28D9] bg-[#6D28D9]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                      }`}
                    >
                      <span>{formatAspectRatioLabel(ratio)}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRenderProfile(ratio)}
                        className="h-4 w-4 accent-[#6D28D9]"
                      />
                    </label>
                  );
                })}
              </div>

              <button
                onClick={() =>
                  handleRunJob("render-video", { profiles: selectedRenderProfiles })
                }
                disabled={!project.hasEpisodeJson || busyJobKind !== null}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D28D9] py-2.5 text-xs font-semibold text-white hover:bg-[#5B21B6] disabled:opacity-40 dark:hover:bg-[#7C3AED]"
              >
                <Film className="h-4 w-4" /> Bắt đầu Render ({selectedRenderProfiles.length} tỷ lệ)
              </button>
            </div>

            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Tải xuống đầu ra
              </h2>
              <div className="space-y-2">
                {[...project.videos, ...project.subtitles, ...project.thumbnails].map((f) => (
                  <a
                    key={f.relPath}
                    href={f.downloadUrl}
                    download
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 hover:border-[#6D28D9]/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <span className="truncate pr-2 font-mono">{f.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[#5B21B6] dark:text-violet-400">
                      <span className="text-slate-500">{formatBytes(f.sizeBytes)}</span>
                      <Download className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
                {project.videos.length + project.subtitles.length + project.thumbnails.length ===
                  0 && <p className="text-xs text-slate-500">Chưa có tệp đầu ra nào.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: LOGS */}
      {activeTab === "logs" && (
        <div className="space-y-4">
          {projectJobs.length > 0 ? (
            projectJobs.map((job) => (
              <div key={job.id} className={cardClass}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {job.status === "running" && (
                      <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" />
                    )}
                    {job.status === "completed" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                    )}
                    {job.status === "failed" && (
                      <XCircle className="h-4 w-4 text-rose-500 dark:text-rose-400" />
                    )}
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {job.label}
                    </span>
                    <span className="rounded bg-[#6D28D9]/12 px-2 py-0.5 font-mono text-[10px] text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300">
                      {formatExecutorLabel(job.executor)}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#5B21B6] dark:text-violet-400">
                    {job.progress}%
                  </span>
                </div>
                <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full transition-all ${
                      job.status === "failed" ? "bg-rose-500" : "bg-[#6D28D9]"
                    }`}
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
                <pre className="max-h-64 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-200 dark:bg-slate-950 dark:text-slate-300">
                  {job.recentLines.join("\n") || "Đang chờ log..."}
                </pre>
              </div>
            ))
          ) : (
            <div className={cardClass}>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chưa có tác vụ cục bộ nào chạy trong phiên này.
              </p>
            </div>
          )}

          {project.logFiles.length > 0 && (
            <div className={cardClass}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Lịch sử tệp log
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.logFiles.map((lf) => (
                  <button
                    key={lf.relPath}
                    onClick={() => openLogFile(lf.relPath)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                      selectedLogFile === lf.relPath
                        ? "border-[#6D28D9] bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-200"
                        : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                    }`}
                  >
                    {lf.name}
                  </button>
                ))}
              </div>
              {selectedLogFile && (
                <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-slate-200 dark:bg-slate-950 dark:text-slate-300">
                  {logFileText}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
              <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                {lightboxImg.name}
              </span>
              <button
                onClick={() => setLightboxImg(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.name}
              className="max-h-[82vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
