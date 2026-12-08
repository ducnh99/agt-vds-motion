import React, { useState } from "react";
import {
  Sparkles,
  Volume2,
  Check,
  Film,
  Subtitles,
  Gauge,
  Languages,
  Clock,
  Layers,
  Bot,
  ArrowLeft,
  ChevronDown,
  FolderOpen,
  ExternalLink,
} from "lucide-react";
import type {
  AgentAdapterInfo,
  AgentProvider,
  AspectRatioKey,
  PacingMode,
  StudioProjectDetail,
  StudioTopicFolder,
  SubtitleMode,
  VoiceOption,
} from "../../server/types";
import { createProject, openWorkspacePath } from "../api";
import { MESSAGES, type UiLocale } from "../i18n";
import { isIllustratedStyle } from '../../shared/illustration-guidance';
import { readAgentPreference, saveAgentPreference } from '../agent-preference';
import { ReferenceImageInput } from './ReferenceImageInput';

interface Props {
  locale: UiLocale;
  voices: VoiceOption[];
  agents: AgentAdapterInfo[];
  existingTopics: StudioTopicFolder[];
  defaultTopicName?: string;
  onCreated: (project: StudioProjectDetail) => void;
  onCancel: () => void;
}

const DURATION_PRESETS = [30, 60, 90, 120, 180];
const NEW_TOPIC_SENTINEL = "__new__";

export const CreateProjectForm: React.FC<Props> = ({
  locale,
  voices,
  agents,
  existingTopics,
  defaultTopicName,
  onCreated,
  onCancel,
}) => {
  const t = MESSAGES[locale];
  const matchedExisting = defaultTopicName
    ? existingTopics.find((f) => f.name === defaultTopicName)
    : undefined;

  const [selectedTopicOption, setSelectedTopicOption] = useState<string>(
    matchedExisting ? matchedExisting.name : NEW_TOPIC_SENTINEL
  );
  const [newTopicInput, setNewTopicInput] = useState<string>(
    matchedExisting ? "" : (defaultTopicName ?? "")
  );
  const [topic, setTopic] = useState("");
  const [prompt, setPrompt] = useState("");
  const [durationSec, setDurationSec] = useState<number>(90);
  const [language, setLanguage] = useState("vi");
  const [voiceId, setVoiceId] = useState("Thanh Bình");
  const [speakingRate, setSpeakingRate] = useState<number>(0.95);
  const [visualStyle, setVisualStyle] = useState(t.visualStyles[0].value);
  const [pacingMode, setPacingMode] = useState<PacingMode>("balanced");
  const [enableSubtitles, setEnableSubtitles] = useState(true);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>("minimal");
  const [aspectRatios, setAspectRatios] = useState<AspectRatioKey[]>(["landscape", "portrait"]);
  const [agentProvider, setAgentProvider] = useState<AgentProvider>(readAgentPreference);
  const [referenceImages, setReferenceImages] = useState<File[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedVoice = voices.find((v) => v.id === voiceId);
  const isCreatingNewTopic = selectedTopicOption === NEW_TOPIC_SENTINEL;

  const toggleRatio = (ratio: AspectRatioKey) => {
    setAspectRatios((prev) => {
      if (prev.includes(ratio)) {
        if (prev.length === 1) return prev;
        return prev.filter((r) => r !== ratio);
      }
      return [...prev, ratio];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError(t.topicRequiredError);
      return;
    }
    if (!prompt.trim()) {
      setError(t.promptRequiredError);
      return;
    }
    const resolvedTopicFolder = isCreatingNewTopic
      ? newTopicInput.trim() || undefined
      : selectedTopicOption;

    setSubmitting(true);
    setError(null);
    try {
      const project = await createProject({
        topic: topic.trim(),
        prompt: prompt.trim(),
        series: resolvedTopicFolder,
        durationSec,
        language,
        voiceProvider: "vieneu-tts",
        voiceId,
        speakingRate,
        visualStyle,
        pacingMode,
        enableSubtitles,
        subtitleMode,
        aspectRatios,
        agentProvider,
        notes: notes.trim() || undefined,
      }, referenceImages);
      onCreated(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.createErrorFallback);
    } finally {
      setSubmitting(false);
    }
  };

  const sectionCard =
    "overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 transition dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none";
  const sectionHeader =
    "flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40";
  const sectionNumBadge =
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-base font-extrabold text-white shadow-sm shadow-[#6D28D9]/30";
  const sectionHeading =
    "flex items-center gap-2 text-base font-extrabold tracking-tight text-slate-950 sm:text-lg dark:text-white";
  const sectionBody = "p-6";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-900 dark:text-slate-100";
  const inputClass =
    "w-full rounded-2xl border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm text-slate-950 placeholder-slate-400 transition focus:border-[#6D28D9] focus:bg-white focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-950";
  const selectClass = `${inputClass} cursor-pointer appearance-none pr-12 font-medium`;

  return (
    <div className="mx-auto max-w-4xl pb-10">
      {/* Compact Back Action */}
      <div className="mb-5 flex items-center justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {t.backToLibrary}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* SECTION 1: AI Production Agent */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3.5">
              <span className={sectionNumBadge}>1</span>
              <h2 className={sectionHeading}>
                <Bot className="h-5 w-5 text-[#6D28D9] dark:text-violet-400" /> {t.sec01Title}
              </h2>
            </div>
          </div>

          <div className={sectionBody}>
            <label className={labelClass}>{t.selectAgentLabel}</label>
            <div className="relative">
              <select
                value={agentProvider}
                onChange={(e) => {
                  const provider = e.target.value as AgentProvider;
                  setAgentProvider(provider); saveAgentPreference(provider);
                }}
                className={selectClass}
              >
                {agents.map((ag) => (
                  <option key={ag.provider} value={ag.provider}>
                    {ag.displayName}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </section>

        {/* SECTION 2: Content, Topic Folder Select & Required Prompt */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3.5">
              <span className={sectionNumBadge}>2</span>
              <h2 className={sectionHeading}>
                <Sparkles className="h-5 w-5 text-[#6D28D9] dark:text-violet-400" /> {t.sec02Title}
              </h2>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-5">
              {/* Parent Topic Folder Select + Optional New Folder Input */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <FolderOpen className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" />{" "}
                    {t.topicFolderLabel}
                  </label>
                  <div className="relative">
                    <select
                      value={selectedTopicOption}
                      onChange={(e) => setSelectedTopicOption(e.target.value)}
                      className={selectClass}
                    >
                      <option value={NEW_TOPIC_SENTINEL}>{t.createNewTopicOption}</option>
                      {existingTopics.map((f) => (
                        <option key={f.slug} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>

                {isCreatingNewTopic && (
                  <div>
                    <label className={labelClass}>{t.newTopicInputLabel}</label>
                    <input
                      type="text"
                      value={newTopicInput}
                      onChange={(e) => setNewTopicInput(e.target.value)}
                      placeholder={t.topicFolderPlaceholder}
                      className={inputClass}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  {t.topicLabel} <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={t.topicPlaceholder}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  {t.promptLabel} <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t.promptPlaceholder}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <ReferenceImageInput files={referenceImages} onChange={setReferenceImages} disabled={submitting} vi={locale === 'vi'} />
              </div>
              <div>
                <label className={labelClass}>{t.notesLabel}</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Aspect Ratios */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3.5">
              <span className={sectionNumBadge}>3</span>
              <h2 className={sectionHeading}>
                <Layers className="h-5 w-5 text-[#6D28D9] dark:text-violet-400" /> {t.sec03Title}
              </h2>
            </div>
            <span className="rounded-full bg-[#6D28D9]/12 px-3 py-1 font-mono text-xs font-bold text-[#5B21B6] dark:bg-[#6D28D9]/25 dark:text-violet-300">
              {t.selectedCount(aspectRatios.length)}
            </span>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-3.5 sm:grid-cols-3">
              {(
                [
                  {
                    key: "landscape" as const,
                    title: t.ratioLandscapeTitle,
                    res: "1920 × 1080",
                    desc: t.ratioLandscapeDesc,
                  },
                  {
                    key: "portrait" as const,
                    title: t.ratioPortraitTitle,
                    res: "1080 × 1920",
                    desc: t.ratioPortraitDesc,
                  },
                  {
                    key: "square" as const,
                    title: t.ratioSquareTitle,
                    res: "1080 × 1080",
                    desc: t.ratioSquareDesc,
                  },
                ]
              ).map((item) => {
                const selected = aspectRatios.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleRatio(item.key)}
                    className={`flex cursor-pointer flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                      selected
                        ? "border-[#6D28D9] bg-[#6D28D9]/[0.07] text-slate-950 shadow-sm shadow-[#6D28D9]/10 dark:bg-[#6D28D9]/20 dark:text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-bold">{item.title}</span>
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                          selected
                            ? "bg-[#6D28D9] text-white"
                            : "border-2 border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                    <span className="mt-1.5 rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#5B21B6] shadow-2xs dark:bg-slate-900 dark:text-violet-300">
                      {item.res}
                    </span>
                    <span className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: Duration, Style, Pacing & Language */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3.5">
              <span className={sectionNumBadge}>4</span>
              <h2 className={sectionHeading}>
                <Film className="h-5 w-5 text-[#6D28D9] dark:text-violet-400" /> {t.sec04Title}
              </h2>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Duration: Input ON TOP, Quick Presets BELOW */}
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Clock className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> {t.durationLabel}
                </label>
                <input
                  type="number"
                  min={15}
                  max={600}
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className={inputClass}
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DURATION_PRESETS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDurationSec(sec)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        durationSec === sec
                          ? "bg-[#6D28D9] text-white shadow-sm shadow-[#6D28D9]/30"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Languages className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> {t.languageLabel}
                </label>
                <div className="relative">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className={selectClass}
                  >
                    <option value="vi">Tiếng Việt (vi-VN)</option>
                    <option value="en">English (en-US)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              </div>

              <div>
                <label className={labelClass}>{t.visualStyleLabel}</label>
                <div className="relative">
                  <select
                    value={visualStyle}
                    onChange={(e) => setVisualStyle(e.target.value)}
                    className={selectClass}
                  >
                    {t.visualStyles.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
                {isIllustratedStyle(visualStyle) && <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {locale === 'vi' ? 'Nhân vật nhất quán, chuyển động theo tư thế và tranh nhiều lớp. Agent sẽ làm cảnh mẫu trước khi mở rộng toàn phim; không cần cài thêm model.' : 'Consistent characters, pose-based acting and layered illustration. The Agent reviews a sample scene before expanding the film; no additional model installation required.'}
                </p>}
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Gauge className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> {t.pacingLabel}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: "slow" as const, label: t.pacingSlowTitle, sub: t.pacingSlowSub },
                      { key: "balanced" as const, label: t.pacingBalancedTitle, sub: t.pacingBalancedSub },
                      { key: "fast" as const, label: t.pacingFastTitle, sub: t.pacingFastSub },
                    ]
                  ).map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPacingMode(p.key)}
                      className={`cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-center transition ${
                        pacingMode === p.key
                          ? "border-[#6D28D9] bg-[#6D28D9]/[0.08] text-slate-950 dark:bg-[#6D28D9]/20 dark:text-white"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <div className="text-xs font-bold">{p.label}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">{p.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Voice & Subtitles */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3.5">
              <span className={sectionNumBadge}>5</span>
              <h2 className={sectionHeading}>
                <Volume2 className="h-5 w-5 text-[#6D28D9] dark:text-violet-400" /> {t.sec05Title}
              </h2>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-violet-400">
                  <Volume2 className="h-3.5 w-3.5" /> {t.voiceHeader} ({voices.length})
                </label>
                <div className="relative">
                  <select
                    value={voiceId}
                    onChange={(e) => setVoiceId(e.target.value)}
                    className={selectClass}
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>

                <div className="mt-3.5 flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {t.speedLabel}
                  </span>
                  {[0.9, 0.95, 1.0].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeakingRate(rate)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                        speakingRate === rate
                          ? "bg-[#6D28D9] text-white"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {rate.toFixed(2)}x
                    </button>
                  ))}
                </div>

                {selectedVoice?.sampleUrl && (
                  <div className="mt-3.5 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {t.voiceSamplePrefix}{" "}
                      <strong className="text-slate-950 dark:text-white">{selectedVoice.id}</strong> (0.95x):
                    </div>
                    <audio controls src={selectedVoice.sampleUrl} className="h-8 w-full" />
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-violet-400">
                  <Subtitles className="h-3.5 w-3.5" /> {t.subtitleHeader}
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-300 bg-white px-4 py-3.5 transition hover:border-[#6D28D9]/60 dark:border-slate-700 dark:bg-slate-900">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t.subtitleToggleLabel}
                  </span>
                  <input
                    type="checkbox"
                    checked={enableSubtitles}
                    onChange={(e) => setEnableSubtitles(e.target.checked)}
                    className="h-4 w-4 accent-[#6D28D9]"
                  />
                </label>

                {enableSubtitles && (
                  <div className="mt-3.5">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.subtitleModeLabel}
                    </label>
                    <div className="relative">
                      <select
                        value={subtitleMode}
                        onChange={(e) => setSubtitleMode(e.target.value as SubtitleMode)}
                        className={selectClass}
                      >
                        <option value="minimal">{t.subtitleMinimal}</option>
                        <option value="standard">{t.subtitleStandard}</option>
                        <option value="keyword">{t.subtitleKeyword}</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/90 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>{t.readyToCreatePrefix}</span>
            <code className="rounded bg-violet-50 px-1.5 py-0.5 font-semibold text-[#5B21B6] dark:bg-slate-800 dark:text-violet-300">
              studio-projects/
            </code>
            <button
              type="button"
              onClick={() => openWorkspacePath("studio-projects").catch(() => {})}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-[#6D28D9] hover:text-[#5B21B6] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ExternalLink className="h-3 w-3" /> {t.openFolderBtn}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-[#6D28D9] px-7 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#6D28D9]/30 transition hover:bg-[#5B21B6] disabled:opacity-50 dark:hover:bg-[#7C3AED]"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? t.creatingBtn : t.createSubmitBtn}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
