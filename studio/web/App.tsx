import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bot,
  Clapperboard,
  Film,
  FolderOpen,
  Loader2,
  Lock,
  Moon,
  Plus,
  Radio,
  Search,
  Sun,
  Terminal,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import type {
  AgentAdapterInfo,
  StudioJob,
  StudioProjectDetail,
  StudioProjectSummary,
  VoiceOption,
} from "../server/types";
import {
  fetchAgents,
  fetchJobs,
  fetchProjectDetail,
  fetchProjects,
  fetchVoices,
  formatAspectRatioLabel,
  formatExecutorLabel,
} from "./api";
import { CreateProjectForm } from "./components/CreateProjectForm";
import { ProjectWorkspace } from "./components/ProjectWorkspace";

type ViewMode = "library" | "create" | "detail" | "jobs";
type ThemeMode = "light" | "dark";

export const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>("library");
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem("vds-motion-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [projects, setProjects] = useState<StudioProjectSummary[]>([]);
  const [selectedProject, setSelectedProject] = useState<StudioProjectDetail | null>(null);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [agents, setAgents] = useState<AgentAdapterInfo[]>([]);
  const [jobs, setJobs] = useState<StudioJob[]>([]);
  const [sseConnected, setSseConnected] = useState(false);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "studio" | "legacy">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("vds-motion-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const loadInitial = useCallback(async () => {
    try {
      const [pList, vList, aList, jList] = await Promise.all([
        fetchProjects(),
        fetchVoices(),
        fetchAgents(),
        fetchJobs(),
      ]);
      setProjects(pList);
      setVoices(vList);
      setAgents(aList);
      setJobs(jList);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSelected = useCallback(async (id: string) => {
    try {
      const detail = await fetchProjectDetail(id);
      setSelectedProject(detail);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("connected", () => setSseConnected(true));
    es.onerror = () => setSseConnected(false);

    es.addEventListener("projects-changed", () => {
      fetchProjects().then(setProjects).catch(() => {});
      setSelectedProject((curr) => {
        if (curr) {
          fetchProjectDetail(curr.id).then(setSelectedProject).catch(() => {});
        }
        return curr;
      });
    });

    es.addEventListener("job-updated", (ev) => {
      try {
        const updated = JSON.parse((ev as MessageEvent).data) as StudioJob;
        setJobs((prev) => {
          const idx = prev.findIndex((j) => j.id === updated.id);
          if (idx === -1) return [updated, ...prev];
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        });
      } catch {
        // ignore
      }
    });

    return () => es.close();
  }, []);

  const openProject = async (id: string) => {
    const detail = await fetchProjectDetail(id);
    setSelectedProject(detail);
    setView("detail");
  };

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (sourceFilter !== "all" && p.source !== sourceFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [projects, search, sourceFilter]);

  const runningJobCount = jobs.filter(
    (j) => j.status === "running" || j.status === "queued"
  ).length;

  const headerTitle =
    view === "create"
      ? "Tạo Yêu Cầu Sản Xuất Video"
      : view === "jobs"
        ? "Hàng Đợi Tác Vụ & Live Logs"
        : view === "detail" && selectedProject
          ? selectedProject.title
          : "Thư Viện Dự Án & Video";

  const headerSubtitle =
    view === "create"
      ? "File-based Local • Agent-Agnostic"
      : view === "jobs"
        ? `${runningJobCount} tác vụ đang chạy • ${jobs.length} tổng cộng`
        : view === "detail" && selectedProject
          ? `${selectedProject.id} • ${selectedProject.durationSec}s`
          : `${projects.length} dự án & tập phim`;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100/90 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      {/* Fixed Left Sidebar */}
      <aside className="flex h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800/80 dark:bg-slate-950/95 dark:shadow-none">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D28D9] to-fuchsia-700 text-white shadow-md shadow-[#6D28D9]/30">
            <Clapperboard className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-slate-950 dark:text-white">
              VDS Motion
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Agent-Agnostic • Local
            </div>
          </div>
        </div>

        <button
          onClick={() => setView("create")}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white shadow-md shadow-[#6D28D9]/30 transition hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" /> Tạo Video Mới
        </button>

        <nav className="space-y-1">
          <button
            onClick={() => setView("library")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
              view === "library" || view === "detail"
                ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-slate-800/90 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4" /> Thư viện dự án
            </span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => setView("jobs")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
              view === "jobs"
                ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-slate-800/90 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <Terminal className="h-4 w-4" /> Hàng đợi & Logs
            </span>
            {runningJobCount > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-[#6D28D9]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5B21B6] dark:bg-[#6D28D9]/20 dark:text-violet-300">
                <Loader2 className="h-3 w-3 animate-spin" /> {runningJobCount}
              </span>
            )}
          </button>
        </nav>

        <div className="mt-auto space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800/80">
          <div className="flex items-center gap-2 px-2 text-[11px] text-slate-500 dark:text-slate-400">
            <Radio
              className={`h-3.5 w-3.5 ${sseConnected ? "text-emerald-500 dark:text-emerald-400" : "text-amber-500 dark:text-amber-400"}`}
            />
            {sseConnected ? "Đồng bộ file trực tiếp (SSE)" : "Đang kết nối backend..."}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-200">VDS Motion • Local</strong>
            <br />
            Hỗ trợ Antigravity, Claude Code, Codex & Generic Agent qua giao thức{" "}
            <code className="text-[#5B21B6] dark:text-violet-300">docs/production/</code>.
          </div>
        </div>
      </aside>

      {/* Right Column: Fixed Header + Scrollable Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Fixed Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-6 shadow-2xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/95 dark:shadow-none lg:px-8">
          <div className="min-w-0">
            <h2 className="truncate text-base font-extrabold tracking-tight text-slate-950 dark:text-white">
              {headerTitle}
            </h2>
            <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
              {headerSubtitle}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold sm:flex ${
                sseConnected
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  sseConnected ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {sseConnected ? "Live Sync" : "Offline"}
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              className="flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={theme === "light" ? "Chuyển sang Dark Mode" : "Chuyển sang Light Mode"}
            >
              {theme === "light" ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#6D28D9]" /> Dark
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" /> Light
                </>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {view === "create" && (
            <CreateProjectForm
              voices={voices}
              agents={agents}
              onCreated={(created) => {
                setSelectedProject(created);
                fetchProjects().then(setProjects).catch(() => {});
                setView("detail");
              }}
              onCancel={() => setView("library")}
            />
          )}

          {view === "detail" && selectedProject && (
            <ProjectWorkspace
              project={selectedProject}
              agents={agents}
              jobs={jobs}
              onBack={() => setView("library")}
              onRefresh={() => refreshSelected(selectedProject.id)}
            />
          )}

          {view === "jobs" && (
            <div className="mx-auto max-w-4xl space-y-4">
              {jobs.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  Chưa có tác vụ cục bộ nào (TTS, QA, Preview, Render) trong phiên làm việc này.
                </div>
              ) : (
                jobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70"
                  >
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
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {job.label}
                            </span>
                            <span className="rounded bg-[#6D28D9]/12 px-2 py-0.5 font-mono text-[10px] text-[#5B21B6] dark:bg-[#6D28D9]/15 dark:text-violet-300">
                              {formatExecutorLabel(job.executor)}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {job.projectTitle}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#5B21B6] dark:text-violet-400">
                        {job.progress}%
                      </span>
                    </div>
                    <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${job.status === "failed" ? "bg-rose-500" : "bg-[#6D28D9]"}`}
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                    <pre className="max-h-48 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-slate-200 dark:bg-slate-950 dark:text-slate-300">
                      {job.recentLines.slice(-20).join("\n") || "Đang chờ..."}
                    </pre>
                  </div>
                ))
              )}
            </div>
          )}

          {view === "library" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Quản lý các yêu cầu mới trong{" "}
                  <code className="rounded bg-violet-50 px-1.5 py-0.5 text-[#5B21B6] dark:bg-transparent dark:p-0 dark:text-violet-300">
                    studio-projects/
                  </code>{" "}
                  và các tập phim tài liệu đã sản xuất.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Tìm dự án..."
                      className="rounded-full border border-slate-300 bg-white py-2 pr-4 pl-9 text-xs text-slate-950 placeholder-slate-400 shadow-2xs transition focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
                    />
                  </div>
                  {(["all", "studio", "legacy"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setSourceFilter(f)}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                        sourceFilter === f
                          ? "bg-[#6D28D9] text-white shadow-sm shadow-[#6D28D9]/25"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {f === "all" ? "Tất cả" : f === "studio" ? "Studio Mới" : "Tập đã tạo"}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#6D28D9]" /> Đang tải thư viện...
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProjects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => openProject(p.id)}
                      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white text-left shadow-sm shadow-slate-900/5 transition hover:-translate-y-0.5 hover:border-[#6D28D9]/60 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none dark:hover:bg-slate-900"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                        {p.thumbnailUrl ? (
                          <img
                            src={p.thumbnailUrl}
                            alt={p.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-300 dark:text-slate-700">
                            <Film className="h-10 w-10" />
                          </div>
                        )}
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${
                              p.source === "studio"
                                ? "bg-[#6D28D9]/90 text-white"
                                : "bg-slate-950/75 text-amber-300"
                            }`}
                          >
                            {p.source === "studio" ? "Studio" : "Sẵn có"}
                          </span>
                          <span className="rounded-full bg-slate-950/75 px-2 py-0.5 font-mono text-[10px] text-slate-100 backdrop-blur-md">
                            {p.durationSec}s
                          </span>
                          {p.lockState === "locked" && (
                            <span className="flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                              <Lock className="h-2.5 w-2.5" /> Locked
                            </span>
                          )}
                        </div>
                        {p.videoCount > 0 && (
                          <span className="absolute right-2.5 bottom-2.5 rounded-md bg-emerald-500/95 px-2 py-0.5 text-[10px] font-bold text-white">
                            {p.videoCount} MP4
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-[#5B21B6] dark:text-white dark:group-hover:text-violet-300">
                          {p.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="flex items-center gap-1 rounded bg-[#6D28D9]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#5B21B6] dark:bg-violet-500/15 dark:text-violet-300">
                            <Bot className="h-2.5 w-2.5" /> {formatExecutorLabel(p.agentProvider)}
                          </span>
                          {p.aspectRatios.map((r) => (
                            <span
                              key={r}
                              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {formatAspectRatioLabel(r)}
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto pt-4">
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span>Tiến độ</span>
                            <span className="font-mono font-semibold text-[#5B21B6] dark:text-violet-400">
                              {p.progressPercent}%
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-[#6D28D9]"
                              style={{ width: `${p.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
