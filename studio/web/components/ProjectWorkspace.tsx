import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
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
  Mic,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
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
  fetchLogContent,
  formatBytes,
  openWorkspacePath,
  saveFeedback,
  switchAgent,
  triggerJob,
} from "../api";
import {
  MESSAGES,
  buildLocalizedAgentInstruction,
  formatExecutorI18n,
  formatRatioI18n,
  formatStepLabel,
  type UiLocale,
} from "../i18n";

interface Props {
  locale: UiLocale;
  project: StudioProjectDetail;
  agents: AgentAdapterInfo[];
  jobs: StudioJob[];
  onBack: () => void;
  onRefresh: () => void;
  onProjectUpdated: (updated: StudioProjectDetail) => void;
}

type TabKey = "overview" | "script" | "storyboard" | "previews" | "render" | "logs";

export const ProjectWorkspace: React.FC<Props> = ({
  locale,
  project,
  agents,
  jobs,
  onBack,
  onRefresh,
  onProjectUpdated,
}) => {
  const t = MESSAGES[locale];
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [copiedCmd, setCopiedCmd] = useState<"main" | "rev" | null>(null);
  const [feedback, setFeedback] = useState(project.feedbackMarkdown);
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [targetAgent, setTargetAgent] = useState<AgentProvider>(project.agentProvider);
  const [switchingAgent, setSwitchingAgent] = useState(false);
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

  useEffect(() => {
    setTargetAgent(project.agentProvider);
  }, [project.id, project.agentProvider]);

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
  const localizedInstruction = useMemo(
    () => buildLocalizedAgentInstruction(project, locale, "produce"),
    [project, locale]
  );
  const localizedRevisionInstruction = useMemo(
    () => buildLocalizedAgentInstruction(project, locale, "revise"),
    [project, locale]
  );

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
      setActionError(err instanceof Error ? err.message : "Failed to save feedback.");
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleSwitchAgent = async () => {
    if (targetAgent === project.agentProvider) return;
    setSwitchingAgent(true);
    setActionError(null);
    try {
      const updated = await switchAgent(project.id, targetAgent);
      onProjectUpdated(updated);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to switch AI Agent.");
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
      setActionError(err instanceof Error ? err.message : "Failed to start local job.");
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
      setLogFileText(t.cannotReadLog);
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
            className="mt-0.5 rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            title={t.backToLibrary}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#6D28D9]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300">
                {t.studioProjectBadge}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-medium text-violet-800 dark:bg-violet-500/15 dark:text-violet-300">
                <Bot className="h-3 w-3" /> {project.agentAdapter.displayName}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>⏱ {project.durationSec}s</span>
              <span>•</span>
              <span>🎙 {project.voiceLabel}</span>
              <span>•</span>
              <span>🎬 Pacing: {project.pacingMode}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                📁{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {project.projectDirRel}
                </code>
                <button
                  type="button"
                  onClick={() => openWorkspacePath(project.projectDirRel).catch(() => {})}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#6D28D9] hover:text-[#5B21B6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ExternalLink className="h-3 w-3" /> {t.openFolderBtn}
                </button>
              </span>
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
                    {formatRatioI18n(r, locale)}
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project.hasEpisodeJson && (
            <button
              onClick={() => setActiveTab("render")}
              className="flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
            >
              <Play className="h-3.5 w-3.5" /> {t.renderOutputsBtn(project.videos.length)}
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {actionError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            { key: "overview", label: t.tabOverview, icon: Sparkles },
            { key: "script", label: t.tabScript, icon: FileText },
            { key: "storyboard", label: t.tabStoryboard(scenes.length), icon: Layers },
            { key: "previews", label: t.tabPreviews(project.previews.length), icon: ImageIcon },
            { key: "render", label: t.tabRender(project.videos.length), icon: Film },
            { key: "logs", label: t.tabLogs(projectJobs.length), icon: Terminal },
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
            {!!project.request.referenceImages?.length && <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold"><ImageIcon className="h-4 w-4" />{locale === 'vi' ? 'Ảnh tham chiếu' : 'Reference images'} ({project.request.referenceImages.length})</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{project.request.referenceImages.map(image => <a key={image.id} href={`/api/media?path=${encodeURIComponent(image.path)}`} target="_blank" rel="noreferrer" className="overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                <img src={`/api/media?path=${encodeURIComponent(image.path)}`} alt={image.name} loading="lazy" className="h-28 w-full rounded-lg object-contain" />
                <p className="mt-2 truncate text-xs" title={image.name}>{image.name}</p>
                <p className="mt-1 text-[10px] text-slate-500">{image.width} × {image.height} · {formatBytes(image.sizeBytes)}</p>
              </a>)}</div>
            </section>}
            {/* Dynamic Agent Instruction */}
            <div className="rounded-3xl border border-[#6D28D9]/30 bg-[#6D28D9]/5 p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[#5B21B6] dark:text-violet-300">
                    <Bot className="h-4 w-4" /> {t.instructionsFor(project.agentAdapter.displayName)}
                  </h2>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Entrypoint: {project.agentAdapter.instructionEntrypoint}
                  </div>
                </div>
                <button
                  onClick={() => copyText(localizedInstruction, "main")}
                  className="flex items-center gap-1.5 rounded-full bg-[#6D28D9] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                >
                  {copiedCmd === "main" ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> {t.copiedBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> {t.copyInstructionsFor(project.agentAdapter.shortName)}
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-200">
                {localizedInstruction}
              </pre>
            </div>

            {/* 10-step Pipeline */}
            <div className={cardClass}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  {t.pipelineTitle}
                </h2>
                <span className="font-mono text-xs font-bold text-[#5B21B6] dark:text-violet-400">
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
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800/80 dark:bg-slate-950/60"
                  >
                    <div className="flex items-center gap-3">
                      {renderStepIcon(step)}
                      <div>
                        <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {idx + 1}. {formatStepLabel(step.id, step.label, locale)}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono">{step.checkpoint}</span>
                          {step.detail && <span>• {step.detail}</span>}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        step.executor === "local-engine"
                          ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300"
                          : step.executor === "user"
                            ? "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            : "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300"
                      }`}
                    >
                      {formatExecutorI18n(
                        step.executor ??
                          (step.owner === "local" ? "local-engine" : project.agentProvider),
                        locale
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent History */}
            <div className={cardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <History className="h-4 w-4 text-[#6D28D9]" /> {t.historyTitle}
              </h2>
              {project.status.agentHistory.length > 0 ? (
                <div className="space-y-2">
                  {project.status.agentHistory.map((h) => (
                    <div
                      key={h.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800/80 dark:bg-slate-950/60"
                    >
                      <div>
                        <span className="font-semibold text-[#5B21B6] dark:text-violet-300">
                          {formatExecutorI18n(h.executor, locale)}
                        </span>{" "}
                        <span className="text-slate-500 dark:text-slate-400">({h.role})</span>
                        <div className="mt-0.5 text-slate-800 dark:text-slate-200">{h.summary}</div>
                      </div>
                      <div className="text-right font-mono text-[10px] text-slate-500">
                        {h.checkpoint && (
                          <div className="text-slate-600 dark:text-slate-400">{h.checkpoint}</div>
                        )}
                        <div>
                          {new Date(h.startedAt).toLocaleString(locale === "vi" ? "vi-VN" : "en-US")}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.noHistoryYet}</p>
              )}
            </div>
          </div>

          {/* Right col */}
          <div className="space-y-6">
            <div className={cardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <Bot className="h-4 w-4 text-[#6D28D9]" />
                {t.switchAgentLabel}
              </h2>

              <div className="relative mb-3">
                <select
                  value={targetAgent}
                  onChange={(e) => setTargetAgent(e.target.value as AgentProvider)}
                  disabled={isLocked}
                  className="w-full cursor-pointer appearance-none rounded-2xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-xs font-medium text-slate-900 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {agents.map((ag) => (
                    <option key={ag.provider} value={ag.provider}>
                      {ag.displayName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>

              <button
                onClick={handleSwitchAgent}
                disabled={isLocked || switchingAgent || targetAgent === project.agentProvider}
                className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#6D28D9]/12 py-2 text-xs font-semibold text-[#5B21B6] ring-1 ring-[#6D28D9]/40 hover:bg-[#6D28D9]/20 disabled:opacity-40 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {switchingAgent ? t.handingOver : t.confirmSwitchAgent}
              </button>
            </div>

            {/* Local Tools */}
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-bold text-slate-950 dark:text-white">
                {t.localToolsTitle}
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => handleRunJob("tts")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-[#6D28D9]" /> {t.toolTts}
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("render-previews")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-[#6D28D9]" /> {t.toolPreviews}
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("qa-images")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" /> {t.toolQaImages}
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => handleRunJob("qa-pacing")}
                  disabled={!project.hasEpisodeJson || busyJobKind !== null}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 hover:border-[#6D28D9]/60 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-emerald-500 dark:text-emerald-400" /> {t.toolQaPacing}
                  </span>
                  <Play className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
              {!project.hasEpisodeJson && (
                <p className="mt-3 text-xs text-amber-600 dark:text-amber-300/90">
                  {t.unlockLocalToolsHintPrefix} <code>episode.json</code>
                  {t.unlockLocalToolsHintSuffix}
                </p>
              )}
            </div>

            <div className={cardClass}>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  {t.feedbackTitle}
                </h2>
                <button
                  onClick={() => copyText(localizedRevisionInstruction, "rev")}
                  className="flex items-center gap-1 text-xs font-semibold text-[#5B21B6] hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300"
                >
                  {copiedCmd === "rev" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {t.copyRevisionBtn}
                </button>
              </div>
              <textarea
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder={t.feedbackPlaceholder}
                className="w-full rounded-2xl border border-slate-300 bg-white p-3 text-xs text-slate-800 placeholder-slate-400 focus:border-[#6D28D9] focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:placeholder-slate-500"
              />
              <button
                onClick={handleSaveFeedback}
                disabled={savingFeedback}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-slate-100 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Save className="h-3.5 w-3.5" />
                {feedbackSaved ? t.feedbackSaved : savingFeedback ? t.saving : t.saveFeedbackBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCRIPT & RESEARCH */}
      {activeTab === "script" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-bold text-[#5B21B6] dark:text-violet-400">
              {t.scriptTitle}
            </h2>
            {project.scriptMarkdown ? (
              <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {project.scriptMarkdown}
              </pre>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.noScriptYet}</p>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {t.researchTitle}
            </h2>
            {project.researchMarkdown ? (
              <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {project.researchMarkdown}
              </pre>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.noResearchYet}</p>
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
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {String(scene.name ?? `Scene ${idx + 1}`)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            sceneType === "HYBRID"
                              ? "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300"
                              : sceneType === "ANIMATED_EXPLANATION"
                                ? "bg-[#6D28D9]/15 text-[#5B21B6] dark:bg-[#6D28D9]/20 dark:text-violet-300"
                                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          }`}
                        >
                          {sceneType}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {durSec}s
                        </span>
                      </div>
                    </div>
                    <p className="mb-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      “{String(scene.narration ?? "")}”
                    </p>
                    {expl?.component && (
                      <div className="mt-2 rounded-2xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs text-violet-900 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200">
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
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.noScenesYet}</p>
            </div>
          )}

          {project.storyboardMarkdown && (
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-bold text-[#5B21B6] dark:text-violet-400">
                {t.storyboardDetailTitle}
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    previewFilter === f
                      ? "bg-[#6D28D9] text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {f === "all"
                    ? t.filterAllImages
                    : f === "landscape"
                      ? t.filterLandscape
                      : t.filterPortrait}
                </button>
              ))}
            </div>
            {project.hasEpisodeJson && (
              <button
                onClick={() => handleRunJob("render-previews")}
                disabled={busyJobKind !== null}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ImageIcon className="h-3.5 w-3.5" /> {t.regeneratePreviewsBtn}
              </button>
            )}
          </div>

          {filteredPreviews.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPreviews.map((img) => (
                <button
                  key={img.relPath}
                  onClick={() => setLightboxImg({ url: img.url, name: img.name })}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-[#6D28D9]/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
                >
                  <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                    <img
                      src={img.url}
                      alt={img.name}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 text-xs">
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
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.noPreviewsYet}</p>
            </div>
          )}

          {project.audioFiles.length > 0 && (
            <div className={cardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <Mic className="h-4 w-4 text-[#6D28D9]" /> {t.ttsAudioTitle(project.audioFiles.length)}
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {project.audioFiles.map((aud) => (
                  <div
                    key={aud.relPath}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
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
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  {t.videoPlayerTitle}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {project.videos.map((v) => (
                    <button
                      key={v.relPath}
                      onClick={() => setActiveVideoUrl(v.url)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        activeVideo?.url === v.url
                          ? "bg-[#6D28D9] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                      }`}
                    >
                      {v.profile ? formatRatioI18n(v.profile, locale) : v.name}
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
                    className={`rounded-2xl bg-black ${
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
                        className="rounded-full border border-slate-300 bg-white px-3 py-1 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {t.checkLufsBtn}
                      </button>
                      <a
                        href={activeVideo.downloadUrl}
                        download
                        className="flex items-center gap-1 rounded-full bg-emerald-500 px-3.5 py-1 font-semibold text-white hover:bg-emerald-600"
                      >
                        <Download className="h-3.5 w-3.5" /> {t.downloadMp4Btn}
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  {t.noVideosYet}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-bold text-slate-950 dark:text-white">
                {t.multiFormatRenderTitle}
              </h2>
              <div className="space-y-2">
                {(["landscape", "portrait", "square"] as const).map((ratio) => {
                  const checked = selectedRenderProfiles.includes(ratio);
                  return (
                    <label
                      key={ratio}
                      className={`flex cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs ${
                        checked
                          ? "border-[#6D28D9] bg-[#6D28D9]/10 text-slate-900 dark:text-white"
                          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                      }`}
                    >
                      <span>{formatRatioI18n(ratio, locale)}</span>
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
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white hover:bg-[#5B21B6] disabled:opacity-40 dark:hover:bg-[#7C3AED]"
              >
                <Film className="h-4 w-4" /> {t.startRenderBtn(selectedRenderProfiles.length)}
              </button>
            </div>

            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-bold text-slate-950 dark:text-white">
                {t.downloadsTitle}
              </h2>
              <div className="space-y-2">
                {[...project.videos, ...project.subtitles, ...project.thumbnails].map((f) => (
                  <a
                    key={f.relPath}
                    href={f.downloadUrl}
                    download
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 hover:border-[#6D28D9]/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <span className="truncate pr-2 font-mono">{f.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5 text-[#5B21B6] dark:text-violet-400">
                      <span className="text-slate-500">{formatBytes(f.sizeBytes)}</span>
                      <Download className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
                {project.videos.length + project.subtitles.length + project.thumbnails.length ===
                  0 && <p className="text-xs text-slate-500">{t.noOutputsYet}</p>}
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
                    <span className="rounded-full bg-[#6D28D9]/12 px-2 py-0.5 font-mono text-[10px] text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300">
                      {formatExecutorI18n(job.executor, locale)}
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
                <pre className="max-h-64 overflow-auto rounded-2xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-200 dark:bg-slate-950 dark:text-slate-300">
                  {job.recentLines.join("\n") || t.waitingLog}
                </pre>
              </div>
            ))
          ) : (
            <div className={cardClass}>
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.noSessionJobsYet}</p>
            </div>
          )}

          {project.logFiles.length > 0 && (
            <div className={cardClass}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.logHistoryTitle}
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.logFiles.map((lf) => (
                  <button
                    key={lf.relPath}
                    onClick={() => openLogFile(lf.relPath)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-xs ${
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
                <pre className="mt-3 max-h-72 overflow-auto rounded-2xl bg-slate-900 p-3 font-mono text-[11px] text-slate-200 dark:bg-slate-950 dark:text-slate-300">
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
            className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
              <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                {lightboxImg.name}
              </span>
              <button
                onClick={() => setLightboxImg(null)}
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
