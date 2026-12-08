import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import {
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Copy,
  ExternalLink,
  Film,
  Folder,
  FolderOpen,
  FolderPlus,
  Globe,
  Info,
  Loader2,
  Lock,
  Moon,
  Plus,
  Rocket,
  Search,
  Sun,
  Terminal,
  CheckCircle2,
  XCircle,
  Download,
} from "lucide-react";
import { UpdateScreen, UPDATE_ACTIVE, type UpdateStatus } from './components/UpdateScreen';
import pkg from "../package.json";
import { createProjectSelection } from './project-selection';
import type {
  AgentAdapterInfo,
  StudioJob,
  StudioProjectDetail,
  StudioProjectSummary,
  StudioTopicFolder,
  VoiceOption,
} from "../server/types";
import {
  createTopic,
  fetchAgents,
  fetchJobs,
  fetchLibrary,
  fetchProjectDetail,
  fetchVoices,
  openWorkspacePath,
} from "./api";
import {
  MESSAGES,
  formatExecutorI18n,
  formatRatioI18n,
  type UiLocale,
} from "./i18n";
const CreateProjectForm = lazy(() =>
  import("./components/CreateProjectForm").then((m) => ({ default: m.CreateProjectForm }))
);
const ProjectWorkspace = lazy(() =>
  import("./components/ProjectWorkspace").then((m) => ({ default: m.ProjectWorkspace }))
);

type ViewMode = "library" | "create" | "detail" | "jobs" | "setup" | "about" | "update";
type ThemeMode = "light" | "dark";

export const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>("about");
  const [locale, setLocale] = useState<UiLocale>(() => {
    try {
      return localStorage.getItem("vds-motion-locale") === "vi" ? "vi" : "en";
    } catch {
      return "en";
    }
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem("vds-motion-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [projects, setProjects] = useState<StudioProjectSummary[]>([]);
  const [topics, setTopics] = useState<StudioTopicFolder[]>([]);
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});
  const [creatingTopic, setCreatingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const [savingTopic, setSavingTopic] = useState(false);
  const [preselectedTopicName, setPreselectedTopicName] = useState<string | undefined>(undefined);
  const [selectedProject, setSelectedProject] = useState<StudioProjectDetail | null>(null);
  const projectSelection = useMemo(() => createProjectSelection(fetchProjectDetail, setSelectedProject), []);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [agents, setAgents] = useState<AgentAdapterInfo[]>([]);
  const [jobs, setJobs] = useState<StudioJob[]>([]);
  const [sseConnected, setSseConnected] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [copiedSetup, setCopiedSetup] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UpdateStatus | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateDisconnected, setUpdateDisconnected] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const checkUpdates = useCallback(async () => {
    setCheckingUpdate(true);
    try {
      const response = await fetch('/api/updates/check?force=1');
      const data = await response.json();
      setUpdateInfo(data);
      setUpdateError(response.ok ? null : data.error);
    } catch (error) { setUpdateError(error instanceof Error ? error.message : String(error)); }
    finally { setCheckingUpdate(false); }
  }, []);

  const installUpdate = async () => {
    setView('update'); setUpdateError(null);
    setUpdateInfo(info => info ? { ...info, state: { phase: 'queued', message: locale === 'vi' ? 'Đang chuẩn bị cập nhật…' : 'Preparing update…' } } : info);
    try {
      const response = await fetch('/api/updates/install', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setUpdateInfo(info => ({ ...info, ...data }));
    } catch (error) {
      setUpdateError(error instanceof Error ? error.message : String(error));
      setUpdateInfo(info => info ? { ...info, state: { phase: 'failed', message: locale === 'vi' ? 'Chưa thể cập nhật.' : 'Unable to start update.' } } : info);
    }
  };

  useEffect(() => {
    void checkUpdates();
  }, [checkUpdates]);

  const updateActive = UPDATE_ACTIVE.includes(updateInfo?.state.phase ?? '');
  useEffect(() => {
    if (!updateActive) return;
    let stopped = false;
    let inFlight = false;
    const poll = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch('/api/updates/status');
        if (!response.ok) throw new Error('Update status unavailable');
        const data: UpdateStatus = await response.json();
        if (stopped) return;
        setUpdateDisconnected(false);
        setUpdateInfo(info => ({ ...info, ...data, available: data.state.phase === 'completed' ? false : info?.available }));
        if (UPDATE_ACTIVE.includes(data.state.phase)) setView('update');
        if (data.state.phase === 'completed' && data.currentVersion !== pkg.version) window.location.reload();
      } catch { if (!stopped) setUpdateDisconnected(true); }
      finally { inFlight = false; }
    };
    const timer = setInterval(() => void poll(), 2000);
    return () => { stopped = true; clearInterval(timer); };
  }, [updateActive]);

  const t = MESSAGES[locale];
  const appVersion = `v${updateInfo?.currentVersion ?? pkg.version}`;

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("vds-motion-locale", locale);
    } catch {
      // ignore
    }
  }, [locale]);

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

  const reloadLibrary = useCallback(async () => {
    const lib = await fetchLibrary();
    setProjects(lib.projects);
    setTopics(lib.topics);
  }, []);

  const loadInitial = useCallback(async () => {
    try {
      const [lib, vList, aList, jList] = await Promise.all([
        fetchLibrary(),
        fetchVoices(),
        fetchAgents(),
        fetchJobs(),
      ]);
      setProjects(lib.projects);
      setTopics(lib.topics);
      setVoices(vList);
      setAgents(aList);
      setJobs(jList);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSelected = useCallback(async (id: string) => {
    try {
      await projectSelection.refresh(id);
    } catch {
      // ignore
    }
  }, [projectSelection]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("connected", () => setSseConnected(true));
    es.onerror = () => setSseConnected(false);
    es.addEventListener('update-status', event => {
      try {
        const data = JSON.parse((event as MessageEvent).data) as UpdateStatus;
        setUpdateInfo(info => ({ ...info, ...data }));
        if (UPDATE_ACTIVE.includes(data.state.phase)) setView('update');
      } catch { /* Ignore malformed events. */ }
    });

    es.addEventListener("projects-changed", () => {
      reloadLibrary().catch(() => {});
      const id = projectSelection.currentId();
      if (id) void refreshSelected(id);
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

    return () => {
      es.close();
      projectSelection.invalidate();
    };
  }, [reloadLibrary, refreshSelected, projectSelection]);

  const openProject = async (id: string) => {
    if (await projectSelection.open(id)) setView("detail");
  };

  const openCreateForm = (topicName?: string) => {
    projectSelection.select(null);
    setPreselectedTopicName(topicName);
    setView("create");
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;
    setSavingTopic(true);
    try {
      await createTopic(newTopicName.trim());
      setNewTopicName("");
      setCreatingTopic(false);
      await reloadLibrary();
    } finally {
      setSavingTopic(false);
    }
  };

  const toggleTopicCollapse = (slug: string) => {
    setCollapsedTopics((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return topics;
    return topics
      .map((folder) => {
        const folderMatches =
          folder.name.toLowerCase().includes(q) || folder.slug.toLowerCase().includes(q);
        const matchingProjects = folderMatches
          ? folder.projects
          : folder.projects.filter(
              (p) => p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
            );
        if (!folderMatches && matchingProjects.length === 0) return null;
        return { ...folder, projects: matchingProjects };
      })
      .filter((f): f is StudioTopicFolder => f !== null);
  }, [topics, search]);

  const runningJobCount = jobs.filter(
    (j) => j.status === "running" || j.status === "queued"
  ).length;

  const headerTitle =
    view === "update" ? (locale === 'vi' ? 'Cập nhật ứng dụng' : 'App update') : view === "create"
      ? t.headerCreateTitle
      : view === "jobs"
        ? t.headerJobsTitle
        : view === "setup"
          ? t.headerSetupTitle
          : view === "about"
            ? t.headerAboutTitle
            : view === "detail" && selectedProject
              ? selectedProject.title
              : t.headerLibraryTitle;

  const headerSubtitle =
    view === "update" ? (locale === 'vi' ? 'Phiên bản source và tiến trình cài đặt' : 'Source releases and installation progress') : view === "create"
      ? `${appVersion} • File-based Local`
      : view === "jobs"
        ? t.headerJobsSub(runningJobCount, jobs.length)
        : view === "setup"
          ? t.headerSetupSub
          : view === "about"
            ? t.headerAboutSub
            : view === "detail" && selectedProject
              ? `${selectedProject.topicName} / ${selectedProject.id} • ${selectedProject.durationSec}s`
              : t.headerLibrarySubTopics(topics.length, projects.length);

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
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#5B21B6] dark:text-violet-400">
              {appVersion}
              {(updateInfo?.available || UPDATE_ACTIVE.includes(updateInfo?.state.phase ?? '')) && <button
                onClick={() => { if (UPDATE_ACTIVE.includes(updateInfo?.state.phase ?? '')) setView('update'); else void installUpdate(); }}
                className="cursor-pointer rounded-md bg-violet-100 px-1.5 py-0.5 font-sans text-[10px] font-bold text-violet-800 hover:bg-violet-200 dark:bg-violet-900 dark:text-violet-100"
              >{locale === 'vi' ? 'Cập nhật' : 'Update'}</button>}
            </div>
          </div>
        </div>

        <button
          onClick={() => openCreateForm(undefined)}
          className="mb-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6D28D9] py-2.5 text-xs font-bold text-white shadow-md shadow-[#6D28D9]/30 transition hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" /> {t.newVideoBtn}
        </button>

        <nav className="space-y-1">
          <button
            onClick={() => setView("library")}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
              view === "library" || view === "detail"
                ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-slate-800/90 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4" /> {t.navLibrary}
            </span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => setView("jobs")}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
              view === "jobs"
                ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-slate-800/90 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2">
              <Terminal className="h-4 w-4" /> {t.navJobs}
            </span>
            {runningJobCount > 0 && (
              <span className="flex items-center gap-1 rounded-full bg-[#6D28D9]/15 px-2 py-0.5 text-[10px] font-semibold text-[#5B21B6] dark:bg-[#6D28D9]/20 dark:text-violet-300">
                <Loader2 className="h-3 w-3 animate-spin" /> {runningJobCount}
              </span>
            )}
          </button>

        </nav>

        <nav className="mt-auto space-y-1 border-t border-slate-200 pt-4 dark:border-slate-800/80">
          {([
            { target: 'about', label: t.navAbout, Icon: Info },
            { target: 'setup', label: t.navSetup, Icon: Rocket },
            { target: 'update', label: locale === 'vi' ? 'Phiên bản & cập nhật' : 'Versions & updates', Icon: Download },
          ] as const).map(({ target, label, Icon }) => (
            <button
              key={target}
              onClick={() => {
                setView(target);
                if (target === 'update') void checkUpdates();
              }}
              className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                view === target
                  ? "bg-[#6D28D9]/12 text-[#5B21B6] dark:bg-slate-800/90 dark:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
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
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold md:flex ${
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
              {sseConnected ? t.liveSync : t.offline}
            </div>

            {/* Language Select Dropdown */}
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#6D28D9] dark:text-violet-400" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as UiLocale)}
                className="cursor-pointer appearance-none rounded-full border border-slate-300 bg-slate-50 py-1.5 pr-9 pl-9 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <option value="en">{t.langEnOption}</option>
                <option value="vi">{t.langViOption}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-slate-500" />
            </div>

            {/* Theme Select Dropdown */}
            <div className="relative flex items-center">
              {theme === "light" ? (
                <Sun className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-amber-500" />
              ) : (
                <Moon className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-violet-400" />
              )}
              <select
                aria-label="Theme Mode"
                value={theme}
                onChange={(e) => setTheme(e.target.value as ThemeMode)}
                className="cursor-pointer appearance-none rounded-full border border-slate-300 bg-slate-50 py-1.5 pr-9 pl-9 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <option value="light">{t.themeLightOption}</option>
                <option value="dark">{t.themeDarkOption}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-slate-500" />
            </div>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {view === 'update' && <UpdateScreen info={updateInfo} error={updateError} disconnected={updateDisconnected} checking={checkingUpdate} onCheck={() => void checkUpdates()} onInstall={() => void installUpdate()} vi={locale === 'vi'} />}
          <Suspense
            fallback={
              <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#6D28D9]" /> {t.loadingLibrary}
              </div>
            }
          >
            {view === "create" && (
              <CreateProjectForm
                locale={locale}
                voices={voices}
                agents={agents}
                existingTopics={topics}
                defaultTopicName={preselectedTopicName}
                onCreated={(created) => {
                  projectSelection.select(created);
                  reloadLibrary().catch(() => {});
                  setView("detail");
                }}
                onCancel={() => setView("library")}
              />
            )}

            {view === "detail" && selectedProject && (
              <ProjectWorkspace
                key={selectedProject.id}
                locale={locale}
                project={selectedProject}
                agents={agents}
                jobs={jobs}
                onBack={() => setView("library")}
                onRefresh={() => refreshSelected(selectedProject.id)}
                onProjectUpdated={(updated) => {
                  projectSelection.updateCurrent(updated);
                  reloadLibrary().catch(() => {});
                }}
              />
            )}
          </Suspense>

          {view === "about" && (
            <div className="mx-auto max-w-4xl space-y-6 pb-8">
              {/* Hero Card */}
              <section className="overflow-hidden rounded-3xl border border-[#6D28D9]/25 bg-gradient-to-br from-[#6D28D9]/10 via-white to-fuchsia-500/8 p-7 shadow-sm dark:border-[#6D28D9]/35 dark:from-[#6D28D9]/20 dark:via-slate-900 dark:to-fuchsia-700/10">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D28D9] to-fuchsia-700 text-white shadow-lg shadow-[#6D28D9]/30">
                    <Clapperboard className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                        VDS Motion
                      </h2>
                      <span className="rounded-full bg-[#6D28D9]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#5B21B6] dark:bg-[#6D28D9]/30 dark:text-violet-300">
                        {appVersion}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-[#5B21B6] dark:text-violet-300">
                      {t.aboutHeroTitle}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {t.aboutHeroDesc}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openCreateForm(undefined)}
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-[#6D28D9] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#6D28D9]/25 transition hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                  >
                    <Plus className="h-4 w-4" /> {t.newVideoBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("setup")}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Rocket className="h-4 w-4 text-[#6D28D9]" /> {t.navSetup}
                  </button>
                </div>
              </section>

              {/* How It Works */}
              <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
                <h3 className="mb-4 text-base font-extrabold text-slate-950 dark:text-white">
                  {t.aboutHowTitle}
                </h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { num: "1", title: t.aboutHow1Title, desc: t.aboutHow1Desc },
                    { num: "2", title: t.aboutHow2Title, desc: t.aboutHow2Desc },
                    { num: "3", title: t.aboutHow3Title, desc: t.aboutHow3Desc },
                  ].map((step) => (
                    <div
                      key={step.num}
                      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <span className="mb-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-extrabold text-white">
                        {step.num}
                      </span>
                      <h4 className="text-sm font-bold text-slate-950 dark:text-white">
                        {step.title.replace(/^\d+\.\s*/, "")}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Highlights */}
              <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
                <h3 className="mb-4 text-base font-extrabold text-slate-950 dark:text-white">
                  {t.aboutHighlightsTitle}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { title: t.aboutFeat1Title, desc: t.aboutFeat1Desc },
                    { title: t.aboutFeat2Title, desc: t.aboutFeat2Desc },
                    { title: t.aboutFeat3Title, desc: t.aboutFeat3Desc },
                    { title: t.aboutFeat4Title, desc: t.aboutFeat4Desc },
                  ].map((feat) => (
                    <div
                      key={feat.title}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <h4 className="text-sm font-bold text-[#5B21B6] dark:text-violet-300">
                        {feat.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {feat.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {view === "setup" && (
            <div className="mx-auto max-w-4xl space-y-6 pb-8">
              {/* Step 1 */}
              <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
                <div className="flex items-center gap-3.5 border-b border-slate-200/80 bg-slate-50/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-sm font-extrabold text-white shadow-sm shadow-[#6D28D9]/30">
                    1
                  </span>
                  <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                    {t.setupStep1Title.replace(/^1\.\s*/, "")}
                  </h3>
                </div>
                <div className="p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {t.setupStep1Desc}
                </div>
              </section>

              {/* Step 2: Copy SETUP.md Prompt */}
              <section className="overflow-hidden rounded-3xl border border-[#6D28D9]/30 bg-white shadow-sm shadow-[#6D28D9]/10 dark:border-[#6D28D9]/40 dark:bg-slate-900/80">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-[#6D28D9]/6 px-6 py-4 dark:border-slate-800 dark:bg-[#6D28D9]/15">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-sm font-extrabold text-white shadow-sm shadow-[#6D28D9]/30">
                      2
                    </span>
                    <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                      {t.setupStep2Title.replace(/^2\.\s*/, "")}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openWorkspacePath("SETUP.md").catch(() => {})}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#6D28D9] hover:text-[#5B21B6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> SETUP.md
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(t.setupPromptText);
                          setCopiedSetup(true);
                          setTimeout(() => setCopiedSetup(false), 2000);
                        } catch {
                          // ignore
                        }
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                    >
                      {copiedSetup ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> {t.copiedBtn}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> {t.setupCopyPromptBtn}
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="space-y-4 p-6">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {t.setupStep2Desc}
                  </p>
                  <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
                    {t.setupPromptText}
                  </pre>
                </div>
              </section>

              {/* Step 3 */}
              <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-sm font-extrabold text-white shadow-sm shadow-[#6D28D9]/30">
                      3
                    </span>
                    <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                      {t.setupStep3Title.replace(/^3\.\s*/, "")}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateForm(undefined)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#6D28D9] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                  >
                    <Plus className="h-3.5 w-3.5" /> {t.newVideoBtn}
                  </button>
                </div>
                <div className="p-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {t.setupStep3Desc}
                </div>
              </section>

              {/* Supported AI Agents Reference */}
              <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                  <Bot className="h-4 w-4 text-[#6D28D9]" /> {t.setupAgentsTitle}
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {agents.map((ag) => (
                    <div
                      key={ag.provider}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {ag.displayName}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-[#5B21B6] dark:text-violet-300">
                        {ag.instructionEntrypoint}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {view === "jobs" && (
            <div className="mx-auto max-w-4xl space-y-4">
              {jobs.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                  {t.noJobsYet}
                </div>
              ) : (
                jobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70"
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
                              {formatExecutorI18n(job.executor, locale)}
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
                    <pre className="max-h-48 overflow-auto rounded-2xl bg-slate-900 p-3 font-mono text-[11px] text-slate-200 dark:bg-slate-950 dark:text-slate-300">
                      {job.recentLines.slice(-20).join("\n") || t.waitingLog}
                    </pre>
                  </div>
                ))
              )}
            </div>
          )}

          {view === "library" && (
            <div className="space-y-6">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span>{t.libraryIntroPrefix}</span>
                  <code className="rounded bg-violet-50 px-1.5 py-0.5 text-xs font-semibold text-[#5B21B6] dark:bg-slate-800 dark:text-violet-300">
                    studio-projects/&lt;topic&gt;/&lt;video&gt;/
                  </code>
                  <button
                    type="button"
                    onClick={() => openWorkspacePath("studio-projects").catch(() => {})}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs transition hover:border-[#6D28D9] hover:text-[#5B21B6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ExternalLink className="h-3 w-3" /> {t.openFolderBtn}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="rounded-full border border-slate-300 bg-white py-2 pr-4 pl-9 text-xs text-slate-950 placeholder-slate-400 shadow-2xs transition focus:border-[#6D28D9] focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCreatingTopic((v) => !v)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[#6D28D9]/35 bg-white px-4 py-2 text-xs font-bold text-[#5B21B6] shadow-2xs transition hover:bg-[#6D28D9]/8 dark:border-[#6D28D9]/50 dark:bg-slate-900 dark:text-violet-300 dark:hover:bg-slate-800"
                  >
                    <FolderPlus className="h-4 w-4" /> {t.newTopicBtn}
                  </button>
                </div>
              </div>

              {/* Inline Create Topic Folder Form */}
              {creatingTopic && (
                <form
                  onSubmit={handleCreateTopic}
                  className="flex flex-wrap items-center gap-3 rounded-3xl border border-[#6D28D9]/30 bg-white p-4 shadow-sm dark:bg-slate-900"
                >
                  <FolderPlus className="h-5 w-5 shrink-0 text-[#6D28D9] dark:text-violet-400" />
                  <input
                    type="text"
                    value={newTopicName}
                    onChange={(e) => setNewTopicName(e.target.value)}
                    placeholder={t.newTopicPlaceholder}
                    className="min-w-[240px] flex-1 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-[#6D28D9] focus:bg-white focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    autoFocus
                    required
                  />
                  <button
                    type="submit"
                    disabled={savingTopic}
                    className="cursor-pointer rounded-full bg-[#6D28D9] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#5B21B6] disabled:opacity-50"
                  >
                    {t.createTopicSubmit}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingTopic(false);
                      setNewTopicName("");
                    }}
                    className="cursor-pointer rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {t.cancelBtn}
                  </button>
                </form>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-20 text-slate-500 dark:text-slate-400">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#6D28D9]" /> {t.loadingLibrary}
                </div>
              ) : filteredTopics.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6D28D9]/10 text-[#6D28D9] dark:bg-[#6D28D9]/20 dark:text-violet-300">
                    <Film className="h-7 w-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    {search.trim() ? t.emptySearchTitle : t.emptyLibraryTitle}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {search.trim() ? t.emptySearchDesc : t.emptyLibraryDesc}
                  </p>
                  {!search.trim() && (
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        onClick={() => setCreatingTopic(true)}
                        className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <FolderPlus className="h-4 w-4 text-[#6D28D9]" /> {t.newTopicBtn}
                      </button>
                      <button
                        onClick={() => openCreateForm(undefined)}
                        className="flex cursor-pointer items-center gap-2 rounded-full bg-[#6D28D9] px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-[#6D28D9]/25 transition hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                      >
                        <Plus className="h-4 w-4" /> {t.newVideoBtn}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredTopics.map((folder) => {
                    const isCollapsed = Boolean(collapsedTopics[folder.slug]);
                    return (
                      <section
                        key={folder.slug}
                        className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-none"
                      >
                        {/* Topic Folder Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                          <button
                            type="button"
                            onClick={() => toggleTopicCollapse(folder.slug)}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                            )}
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#6D28D9]/12 text-[#6D28D9] dark:bg-[#6D28D9]/25 dark:text-violet-300">
                              {isCollapsed ? (
                                <Folder className="h-4.5 w-4.5" />
                              ) : (
                                <FolderOpen className="h-4.5 w-4.5" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-sm font-bold text-slate-950 dark:text-white">
                                  {folder.name}
                                </h3>
                                <span className="rounded-full bg-[#6D28D9]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#5B21B6] dark:bg-[#6D28D9]/25 dark:text-violet-300">
                                  {t.topicVideoCount(folder.projects.length)}
                                </span>
                              </div>
                              <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                studio-projects/{folder.slug}/
                              </div>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openWorkspacePath(`studio-projects/${folder.slug}`).catch(() => {})
                              }
                              className="flex cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#6D28D9] hover:text-[#5B21B6] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <ExternalLink className="h-3.5 w-3.5" /> {t.openFolderBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => openCreateForm(folder.name)}
                              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#6D28D9] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED]"
                            >
                              <Plus className="h-3.5 w-3.5" /> {t.addVideoToTopic}
                            </button>
                          </div>
                        </div>

                        {/* Videos inside Topic Folder */}
                        {!isCollapsed && (
                          <div className="p-5">
                            {folder.projects.length === 0 ? (
                              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                                {t.emptyTopicDesc}
                              </div>
                            ) : (
                              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {folder.projects.map((p) => (
                                  <button
                                    key={p.id}
                                    onClick={() => openProject(p.id)}
                                    className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50/50 text-left transition hover:-translate-y-0.5 hover:border-[#6D28D9]/60 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-900"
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
                                          <Film className="h-9 w-9" />
                                        </div>
                                      )}
                                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                                        <span className="rounded-full bg-slate-950/75 px-2.5 py-0.5 font-mono text-[10px] text-slate-100 backdrop-blur-md">
                                          {p.durationSec}s
                                        </span>
                                        {p.lockState === "locked" && (
                                          <span className="flex items-center gap-1 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                            <Lock className="h-2.5 w-2.5" /> {t.lockedBadge}
                                          </span>
                                        )}
                                      </div>
                                      {p.videoCount > 0 && (
                                        <span className="absolute right-2.5 bottom-2.5 rounded-full bg-emerald-500/95 px-2.5 py-0.5 text-[10px] font-bold text-white">
                                          {p.videoCount} MP4
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex flex-1 flex-col p-4">
                                      <h4 className="line-clamp-2 text-sm font-bold text-slate-900 group-hover:text-[#5B21B6] dark:text-white dark:group-hover:text-violet-300">
                                        {p.title}
                                      </h4>
                                      <div className="mt-2 flex flex-wrap gap-1.5">
                                        <span className="flex items-center gap-1 rounded-full bg-[#6D28D9]/10 px-2 py-0.5 text-[10px] font-semibold text-[#5B21B6] dark:bg-violet-500/15 dark:text-violet-300">
                                          <Bot className="h-2.5 w-2.5" />{" "}
                                          {formatExecutorI18n(p.agentProvider, locale)}
                                        </span>
                                        {p.aspectRatios.map((r) => (
                                          <span
                                            key={r}
                                            className="rounded-full bg-slate-200/70 px-2 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                          >
                                            {formatRatioI18n(r, locale)}
                                          </span>
                                        ))}
                                      </div>

                                      <div className="mt-auto pt-4">
                                        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                          <span>{t.progressLabel}</span>
                                          <span className="font-mono font-bold text-[#5B21B6] dark:text-violet-400">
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
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
