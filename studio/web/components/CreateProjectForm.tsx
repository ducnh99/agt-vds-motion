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
} from "lucide-react";
import type {
  AgentAdapterInfo,
  AgentProvider,
  AspectRatioKey,
  PacingMode,
  StudioProjectDetail,
  SubtitleMode,
  VoiceOption,
} from "../../server/types";
import { createProject } from "../api";

interface Props {
  voices: VoiceOption[];
  agents: AgentAdapterInfo[];
  onCreated: (project: StudioProjectDetail) => void;
  onCancel: () => void;
}

const STYLE_OPTIONS = [
  "Cinematic Hybrid Animated Documentary",
  "Cinematic Realistic Nature Documentary",
  "Science & Space Animated Documentary",
  "History & Civilization Documentary",
];

const DURATION_PRESETS = [30, 60, 90, 120, 180];

export const CreateProjectForm: React.FC<Props> = ({
  voices,
  agents,
  onCreated,
  onCancel,
}) => {
  const [topic, setTopic] = useState("");
  const [prompt, setPrompt] = useState("");
  const [series, setSeries] = useState("Những địa điểm kỳ lạ trên Trái Đất");
  const [durationSec, setDurationSec] = useState<number>(90);
  const [language, setLanguage] = useState("vi");
  const [voiceId, setVoiceId] = useState("Thanh Bình");
  const [speakingRate, setSpeakingRate] = useState<number>(0.95);
  const [visualStyle, setVisualStyle] = useState(STYLE_OPTIONS[0]);
  const [pacingMode, setPacingMode] = useState<PacingMode>("slow");
  const [enableSubtitles, setEnableSubtitles] = useState(true);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>("minimal");
  const [aspectRatios, setAspectRatios] = useState<AspectRatioKey[]>(["landscape", "portrait"]);
  const [agentProvider, setAgentProvider] = useState<AgentProvider>("antigravity");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedVoice = voices.find((v) => v.id === voiceId);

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
      setError("Vui lòng nhập chủ đề video.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const project = await createProject({
        topic: topic.trim(),
        prompt: prompt.trim() || topic.trim(),
        series: series.trim() || undefined,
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
      });
      onCreated(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo dự án.");
    } finally {
      setSubmitting(false);
    }
  };

  const sectionCard =
    "overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm shadow-slate-900/5 transition dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none";
  const sectionHeader =
    "flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40";
  const sectionBody = "p-6";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-900 dark:text-slate-100";
  const inputClass =
    "w-full rounded-2xl border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm text-slate-950 placeholder-slate-400 transition focus:border-[#6D28D9] focus:bg-white focus:ring-4 focus:ring-[#6D28D9]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-950";

  return (
    <div className="mx-auto max-w-4xl pb-10">
      {/* Intro Banner */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#6D28D9]/20 bg-gradient-to-r from-[#6D28D9]/8 via-white to-fuchsia-500/8 px-6 py-4 shadow-xs dark:border-[#6D28D9]/30 dark:from-[#6D28D9]/15 dark:via-slate-900 dark:to-fuchsia-600/10">
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-950 dark:text-white">
            Khởi tạo hồ sơ sản xuất chuẩn File-based Local
          </div>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Tự động sinh <code className="rounded-md bg-white px-1.5 py-0.5 font-semibold text-[#5B21B6] shadow-2xs dark:bg-slate-800 dark:text-violet-300">request.json</code>,{" "}
            <code className="rounded-md bg-white px-1.5 py-0.5 font-semibold text-[#5B21B6] shadow-2xs dark:bg-slate-800 dark:text-violet-300">handover.json</code> và{" "}
            <code className="rounded-md bg-white px-1.5 py-0.5 font-semibold text-[#5B21B6] shadow-2xs dark:bg-slate-800 dark:text-violet-300">lock.json</code> tương thích mọi AI Agent.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Quay lại thư viện
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* SECTION 01: AI Production Agent */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-bold text-white shadow-sm shadow-[#6D28D9]/30">
                01
              </span>
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white">
                  <Bot className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> AI Production Agent
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Chọn Agent điều phối ban đầu (có thể bàn giao sang Agent khác bất cứ lúc nào)
                </p>
              </div>
            </div>
            <span className="hidden rounded-full bg-slate-200/80 px-3 py-1 text-[11px] font-semibold text-slate-700 sm:inline-block dark:bg-slate-800 dark:text-slate-300">
              Manual Trigger
            </span>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {agents.map((ag) => {
                const selected = agentProvider === ag.provider;
                return (
                  <button
                    key={ag.provider}
                    type="button"
                    onClick={() => setAgentProvider(ag.provider)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                      selected
                        ? "border-[#6D28D9] bg-[#6D28D9]/[0.07] text-slate-950 shadow-sm shadow-[#6D28D9]/10 dark:bg-[#6D28D9]/20 dark:text-white"
                        : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-sm font-bold">{ag.displayName}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          ag.verificationStatus === "tested"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {ag.verificationStatus === "tested" ? "Đã kiểm thử" : "Chuẩn tương thích"}
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-[11px] font-medium text-[#5B21B6] dark:text-violet-300">
                      {ag.instructionEntrypoint}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {ag.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 02: Content & Prompt */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-bold text-white shadow-sm shadow-[#6D28D9]/30">
                02
              </span>
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white">
                  <Sparkles className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Nội dung & Ý tưởng kịch bản
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Chủ đề chính, góc nhìn khoa học/địa lý và ghi chú riêng cho AI Agent
                </p>
              </div>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-5">
              <div>
                <label className={labelClass}>
                  Chủ đề video <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Ví dụ: Vùng trũng Danakil – Nơi nóng và khắc nghiệt nhất Trái Đất"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Prompt chi tiết / Góc tiếp cận mong muốn</label>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Mô tả những điểm khoa học/lịch sử/địa lý cần nhấn mạnh, hiện tượng cần minh họa bằng animation giải thích, hoặc thông điệp kết thúc..."
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Tên Series{" "}
                    <span className="text-xs font-normal text-slate-500">
                      (chỉ lưu metadata, không hiện lên video)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Ghi chú thêm cho AI Agent</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ví dụ: Ưu tiên ảnh vệ tinh NASA, không dùng hình ảnh gây sợ..."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: Aspect Ratios */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-bold text-white shadow-sm shadow-[#6D28D9]/30">
                03
              </span>
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white">
                  <Layers className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Định dạng & Tỷ lệ khung hình
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Có thể chọn nhiều tỷ lệ cùng lúc — hệ thống render native từ chung một Episode JSON
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#6D28D9]/12 px-3 py-1 font-mono text-xs font-bold text-[#5B21B6] dark:bg-[#6D28D9]/25 dark:text-violet-300">
              Đã chọn: {aspectRatios.length}
            </span>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-3.5 sm:grid-cols-3">
              {(
                [
                  {
                    key: "landscape" as const,
                    title: "16:9 Ngang",
                    res: "1920 × 1080",
                    desc: "YouTube, Phim tài liệu chuẩn",
                  },
                  {
                    key: "portrait" as const,
                    title: "9:16 Dọc",
                    res: "1080 × 1920",
                    desc: "TikTok, YouTube Shorts, Reels",
                  },
                  {
                    key: "square" as const,
                    title: "1:1 Vuông",
                    res: "1080 × 1080",
                    desc: "Facebook Feed, Instagram",
                  },
                ]
              ).map((item) => {
                const selected = aspectRatios.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleRatio(item.key)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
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

        {/* SECTION 04: Duration, Style, Pacing & Language */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-bold text-white shadow-sm shadow-[#6D28D9]/30">
                04
              </span>
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white">
                  <Film className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Thời lượng, Phong cách & Nhịp độ
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Cấu hình ngôn ngữ, định hướng mỹ thuật và tốc độ chuyển cảnh
                </p>
              </div>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Clock className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Thời lượng mục tiêu (giây)
                </label>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {DURATION_PRESETS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDurationSec(sec)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        durationSec === sec
                          ? "bg-[#6D28D9] text-white shadow-sm shadow-[#6D28D9]/30"
                          : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={15}
                  max={600}
                  value={durationSec}
                  onChange={(e) => setDurationSec(Number(e.target.value))}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Languages className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Ngôn ngữ thuyết minh
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={inputClass}
                >
                  <option value="vi">Tiếng Việt (vi-VN)</option>
                  <option value="en">English (en-US)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Phong cách mỹ thuật</label>
                <select
                  value={visualStyle}
                  onChange={(e) => setVisualStyle(e.target.value)}
                  className={inputClass}
                >
                  {STYLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Gauge className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Nhịp độ dựng phim
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { key: "slow" as const, label: "Slow", sub: "Tài liệu chậm" },
                      { key: "balanced" as const, label: "Balanced", sub: "Cân bằng" },
                      { key: "fast" as const, label: "Fast", sub: "Nhanh" },
                    ]
                  ).map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setPacingMode(p.key)}
                      className={`rounded-2xl border-2 px-3 py-2.5 text-center transition ${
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

        {/* SECTION 05: Voice & Subtitles */}
        <section className={sectionCard}>
          <div className={sectionHeader}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D28D9] font-mono text-xs font-bold text-white shadow-sm shadow-[#6D28D9]/30">
                05
              </span>
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white">
                  <Volume2 className="h-4 w-4 text-[#6D28D9] dark:text-violet-400" /> Giọng đọc & Phụ đề
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Giọng nam miền Bắc VieNeu-TTS offline kèm cấu hình phụ đề burn-in + SRT
                </p>
              </div>
            </div>
          </div>

          <div className={sectionBody}>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-violet-400">
                  <Volume2 className="h-3.5 w-3.5" /> Giọng đọc VieNeu-TTS Local
                </label>
                <select
                  value={voiceId}
                  onChange={(e) => setVoiceId(e.target.value)}
                  className={inputClass}
                >
                  {voices.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>

                <div className="mt-3.5 flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tốc độ:
                  </span>
                  {[0.9, 0.95, 1.0].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeakingRate(rate)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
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
                      Nghe thử mẫu giọng{" "}
                      <strong className="text-slate-950 dark:text-white">{selectedVoice.id}</strong> (0.95x):
                    </div>
                    <audio controls src={selectedVoice.sampleUrl} className="h-8 w-full" />
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-violet-400">
                  <Subtitles className="h-3.5 w-3.5" /> Phụ đề tiếng Việt
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-300 bg-white px-4 py-3.5 transition hover:border-[#6D28D9]/60 dark:border-slate-700 dark:bg-slate-900">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Bật phụ đề burn-in + xuất SRT/JSON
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
                      Chế độ hiển thị
                    </label>
                    <select
                      value={subtitleMode}
                      onChange={(e) => setSubtitleMode(e.target.value as SubtitleMode)}
                      className={inputClass}
                    >
                      <option value="minimal">Minimal (Khuyên dùng — tối đa 2 dòng gọn)</option>
                      <option value="standard">Standard</option>
                      <option value="keyword">Keyword Highlight</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/90 bg-white px-6 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Sẵn sàng tạo dự án mới trong <code className="font-semibold text-[#5B21B6] dark:text-violet-300">studio-projects/</code>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-full bg-[#6D28D9] px-7 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#6D28D9]/30 transition hover:bg-[#5B21B6] disabled:opacity-50 dark:hover:bg-[#7C3AED]"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? "Đang tạo dự án..." : "Tạo Yêu Cầu Sản Xuất"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
