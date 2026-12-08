import type { AspectRatioKey, ExecutorId, StudioProjectDetail } from "../server/types";
import { illustrationGuidance } from '../shared/illustration-guidance';
import { referenceImageGuidance } from '../shared/reference-images';

export type UiLocale = "en" | "vi";

export interface UiMessages {
  // Brand & Nav
  brandSubtitle: string;
  newVideoBtn: string;
  navLibrary: string;
  navJobs: string;
  navSetup: string;
  navAbout: string;
  headerAboutTitle: string;
  headerAboutSub: string;
  aboutHeroTitle: string;
  aboutHeroDesc: string;
  aboutHowTitle: string;
  aboutHow1Title: string;
  aboutHow1Desc: string;
  aboutHow2Title: string;
  aboutHow2Desc: string;
  aboutHow3Title: string;
  aboutHow3Desc: string;
  aboutHighlightsTitle: string;
  aboutFeat1Title: string;
  aboutFeat1Desc: string;
  aboutFeat2Title: string;
  aboutFeat2Desc: string;
  aboutFeat3Title: string;
  aboutFeat3Desc: string;
  aboutFeat4Title: string;
  aboutFeat4Desc: string;
  headerSetupTitle: string;
  headerSetupSub: string;
  setupStep1Title: string;
  setupStep1Desc: string;
  setupStep2Title: string;
  setupStep2Desc: string;
  setupPromptText: string;
  setupCopyPromptBtn: string;
  setupStep3Title: string;
  setupStep3Desc: string;
  setupAgentsTitle: string;
  sseConnected: string;
  sseConnecting: string;
  sidebarNote: string;
  liveSync: string;
  offline: string;
  darkMode: string;
  lightMode: string;
  switchToDark: string;
  switchToLight: string;
  langEnOption: string;
  langViOption: string;
  themeLightOption: string;
  themeDarkOption: string;

  // Topic folders
  newTopicBtn: string;
  newTopicPlaceholder: string;
  createTopicSubmit: string;
  addVideoToTopic: string;
  topicVideoCount: (n: number) => string;
  emptyTopicDesc: string;
  topicFolderLabel: string;
  topicFolderHint: string;
  topicFolderPlaceholder: string;
  createNewTopicOption: string;
  newTopicInputLabel: string;
  selectAgentLabel: string;
  headerLibrarySubTopics: (topics: number, videos: number) => string;

  // Header titles
  headerCreateTitle: string;
  headerCreateSub: string;
  headerJobsTitle: string;
  headerJobsSub: (running: number, total: number) => string;
  headerLibraryTitle: string;
  headerLibrarySub: (count: number) => string;

  // Library
  libraryIntroPrefix: string;
  libraryIntroSuffix: string;
  searchPlaceholder: string;
  loadingLibrary: string;
  emptySearchTitle: string;
  emptyLibraryTitle: string;
  emptySearchDesc: string;
  emptyLibraryDesc: string;
  progressLabel: string;
  lockedBadge: string;
  studioBadge: string;

  // Jobs View
  noJobsYet: string;
  waitingLog: string;

  // Create Form
  createBannerTitle: string;
  createBannerSubPrefix: string;
  createBannerSubSuffix: string;
  backToLibrary: string;
  openFolderBtn: string;
  topicRequiredError: string;
  promptRequiredError: string;
  createErrorFallback: string;
  sec01Title: string;
  sec01Sub: string;
  manualTrigger: string;
  testedBadge: string;
  compatibleBadge: string;
  sec02Title: string;
  sec02Sub: string;
  topicLabel: string;
  topicPlaceholder: string;
  promptLabel: string;
  promptPlaceholder: string;
  seriesLabel: string;
  seriesHint: string;
  notesLabel: string;
  notesPlaceholder: string;
  sec03Title: string;
  sec03Sub: string;
  selectedCount: (n: number) => string;
  ratioLandscapeTitle: string;
  ratioLandscapeDesc: string;
  ratioPortraitTitle: string;
  ratioPortraitDesc: string;
  ratioSquareTitle: string;
  ratioSquareDesc: string;
  sec04Title: string;
  sec04Sub: string;
  durationLabel: string;
  languageLabel: string;
  visualStyleLabel: string;
  visualStyles: { value: string; label: string }[];
  pacingLabel: string;
  pacingSlowTitle: string;
  pacingBalancedTitle: string;
  pacingFastTitle: string;
  pacingSlowSub: string;
  pacingBalancedSub: string;
  pacingFastSub: string;
  sec05Title: string;
  sec05Sub: string;
  voiceHeader: string;
  speedLabel: string;
  voiceSamplePrefix: string;
  subtitleHeader: string;
  subtitleToggleLabel: string;
  subtitleModeLabel: string;
  subtitleMinimal: string;
  subtitleStandard: string;
  subtitleKeyword: string;
  readyToCreatePrefix: string;
  cancelBtn: string;
  creatingBtn: string;
  createSubmitBtn: string;

  // Workspace
  studioProjectBadge: string;
  lockedBy: (name: string) => string;
  unlockedBadge: string;
  openRemotionStudio: string;
  renderOutputsBtn: (count: number) => string;
  tabOverview: string;
  tabScript: string;
  tabStoryboard: (count: number) => string;
  tabPreviews: (count: number) => string;
  tabRender: (count: number) => string;
  tabLogs: (count: number) => string;
  instructionsFor: (name: string) => string;
  copiedBtn: string;
  copyInstructionsFor: (shortName: string) => string;
  pipelineTitle: string;
  historyTitle: string;
  noHistoryYet: string;
  lockCardTitle: string;
  lockStatusLabel: string;
  activeAgentLabel: string;
  confirmStopUnlock: string;
  lockSessionFor: (shortName: string) => string;
  switchAgentLabel: string;
  handingOver: string;
  confirmSwitchAgent: string;
  unlockBeforeSwitchHint: string;
  localToolsTitle: string;
  toolTts: string;
  toolPreviews: string;
  toolQaImages: string;
  toolQaPacing: string;
  unlockLocalToolsHintPrefix: string;
  unlockLocalToolsHintSuffix: string;
  handoverNotesTitle: string;
  handoverNotesPlaceholder: string;
  handoverSaved: string;
  saving: string;
  saveHandoverBtn: string;
  feedbackTitle: string;
  copyRevisionBtn: string;
  feedbackPlaceholder: string;
  feedbackSaved: string;
  saveFeedbackBtn: string;
  scriptTitle: string;
  noScriptYet: string;
  researchTitle: string;
  noResearchYet: string;
  noScenesYet: string;
  storyboardDetailTitle: string;
  filterAllImages: string;
  filterLandscape: string;
  filterPortrait: string;
  regeneratePreviewsBtn: string;
  noPreviewsYet: string;
  ttsAudioTitle: (count: number) => string;
  videoPlayerTitle: string;
  checkLufsBtn: string;
  downloadMp4Btn: string;
  noVideosYet: string;
  multiFormatRenderTitle: string;
  startRenderBtn: (count: number) => string;
  downloadsTitle: string;
  noOutputsYet: string;
  noSessionJobsYet: string;
  logHistoryTitle: string;
  cannotReadLog: string;
}

export const MESSAGES: Record<UiLocale, UiMessages> = {
  en: {
    brandSubtitle: "Agent-Agnostic • Local",
    newVideoBtn: "New Video",
    navLibrary: "Project Library",
    navJobs: "Queue & Logs",
    navSetup: "Getting Started",
    navAbout: "About",
    headerAboutTitle: "About VDS Motion",
    headerAboutSub: "Connect with AI Agents to create 2D animated videos locally",
    aboutHeroTitle: "Create 2D Animated Videos with Your AI Agent",
    aboutHeroDesc:
      "VDS Motion is a local studio app that bridges your workspace with AI Agents (Google Antigravity, Claude Code, OpenAI Codex, Cursor, Meta Muse...) to turn simple ideas into complete 2D animated documentary videos — with voice-over, subtitles, and multi-format MP4 exports.",
    aboutHowTitle: "How It Works (3 Simple Steps)",
    aboutHow1Title: "1. Enter your idea",
    aboutHow1Desc:
      "Pick a topic, duration, narration voice, pacing, and aspect ratios (16:9, 9:16, 1:1) inside VDS Motion.",
    aboutHow2Title: "2. AI Agent builds the 2D video",
    aboutHow2Desc:
      "Copy the generated prompt to your AI Agent. It researches facts, writes the script, gathers visuals, and codes deterministic 2D animations in Remotion.",
    aboutHow3Title: "3. Local engine renders the final MP4",
    aboutHow3Desc:
      "Preview keyframes, generate offline VieNeu-TTS voice-over & subtitles, and export crisp H.264 MP4 videos right on your computer.",
    aboutHighlightsTitle: "Key Highlights",
    aboutFeat1Title: "Works with Any AI Agent",
    aboutFeat1Desc:
      "File-based local protocol with zero vendor lock-in. Start with one Agent and switch anytime.",
    aboutFeat2Title: "100% Local & Zero API Cost",
    aboutFeat2Desc:
      "Powered by Remotion, FFmpeg, and offline VieNeu-TTS directly on your machine.",
    aboutFeat3Title: "Rich 2D Hybrid Animation",
    aboutFeat3Desc:
      "Combines real photography with explanatory 2D diagrams, maps, cross-sections, and motion graphics.",
    aboutFeat4Title: "Native Multi-Format Export",
    aboutFeat4Desc:
      "Render 16:9 YouTube, 9:16 TikTok/Shorts/Reels, and 1:1 Square from a single project.",
    headerSetupTitle: "Getting Started & Setup Guide",
    headerSetupSub: "Let your AI Agent install the local environment automatically via SETUP.md",
    setupStep1Title: "1. Add this project folder to your AI Agent chat",
    setupStep1Desc:
      "Open this workspace folder in Google Antigravity, Claude Code, OpenAI Codex, Cursor, Meta Muse, or any AI Agent with filesystem & terminal access.",
    setupStep2Title: "2. Ask your AI Agent to read SETUP.md and install everything",
    setupStep2Desc:
      "Copy the 1-line instruction below and paste it into your AI Agent chat. The Agent will check Node.js, install FFmpeg/FFprobe, dependencies, VieNeu-TTS offline voices, and run health checks automatically.",
    setupPromptText:
      "Please read SETUP.md in this project and check/install all required dependencies and local environment tools to run VDS Motion on this machine.",
    setupCopyPromptBtn: "Copy Setup Prompt",
    setupStep3Title: "3. Create your first video",
    setupStep3Desc:
      "Once your AI Agent confirms setup is complete, click New Video in the left sidebar to configure your first project and copy the production prompt for your Agent.",
    setupAgentsTitle: "Supported AI Agents & Entrypoints",
    sseConnected: "Live file sync (SSE)",
    sseConnecting: "Connecting backend...",
    sidebarNote: "Supports Antigravity, Claude Code, Codex & Generic Agents via",
    liveSync: "Live Sync",
    offline: "Offline",
    darkMode: "Dark",
    lightMode: "Light",
    switchToDark: "Switch to Dark Mode",
    switchToLight: "Switch to Light Mode",
    langEnOption: "English (EN)",
    langViOption: "Tiếng Việt (VI)",
    themeLightOption: "Light Mode",
    themeDarkOption: "Dark Mode",

    newTopicBtn: "New Topic Folder",
    newTopicPlaceholder: "Enter topic folder name (e.g. Strangest Places on Earth)...",
    createTopicSubmit: "Create Folder",
    addVideoToTopic: "Add Video",
    topicVideoCount: (n) => `${n} video${n === 1 ? "" : "s"}`,
    emptyTopicDesc: "No videos in this topic folder yet. Click Add Video to create one.",
    topicFolderLabel: "Topic Folder (Series)",
    topicFolderHint: "(parent folder in studio-projects/)",
    topicFolderPlaceholder: "Enter new topic folder name...",
    createNewTopicOption: "+ Create new topic folder...",
    newTopicInputLabel: "New Topic Folder Name",
    selectAgentLabel: "Select AI Agent",
    headerLibrarySubTopics: (topics, videos) =>
      `${topics} topic${topics === 1 ? "" : "s"} • ${videos} video${videos === 1 ? "" : "s"}`,

    headerCreateTitle: "Create Video Production Request",
    headerCreateSub: "File-based Local • Agent-Agnostic",
    headerJobsTitle: "Task Queue & Live Logs",
    headerJobsSub: (running, total) => `${running} running • ${total} total`,
    headerLibraryTitle: "Project & Video Library",
    headerLibrarySub: (count) => `${count} project${count === 1 ? "" : "s"}`,

    libraryIntroPrefix: "Manage your local video projects inside",
    libraryIntroSuffix: ".",
    searchPlaceholder: "Search projects...",
    loadingLibrary: "Loading library...",
    emptySearchTitle: "No matching projects found",
    emptyLibraryTitle: "No video projects yet",
    emptySearchDesc: "Try a different keyword or clear your search filter.",
    emptyLibraryDesc:
      "Create your first video production request. All configs, checkpoints, and outputs are stored cleanly in studio-projects/.",
    progressLabel: "Progress",
    lockedBadge: "Locked",
    studioBadge: "Studio",

    noJobsYet: "No local jobs (TTS, QA, Preview, Render) have run in this session yet.",
    waitingLog: "Waiting for logs...",

    createBannerTitle: "Initialize a File-based Local Production Project",
    createBannerSubPrefix: "Automatically creates",
    createBannerSubSuffix: "compatible with any AI Agent.",
    backToLibrary: "Back to Library",
    openFolderBtn: "Open",
    topicRequiredError: "Please enter a video topic.",
    promptRequiredError: "Please enter a detailed prompt.",
    createErrorFallback: "Failed to create project.",
    sec01Title: "AI Production Agent",
    sec01Sub: "Choose the initial coordinating Agent (can be handed off anytime once unlocked)",
    manualTrigger: "Manual Trigger",
    testedBadge: "Tested",
    compatibleBadge: "Compatible",
    sec02Title: "Content & Script Concept",
    sec02Sub: "Main topic, scientific/story angle, and optional notes for the AI Agent",
    topicLabel: "Video Topic",
    topicPlaceholder: "e.g. Danakil Depression – The Hottest and Most Extreme Place on Earth",
    promptLabel: "Detailed Prompt / Story Angle",
    promptPlaceholder:
      "Describe key scientific/historical facts to cover, phenomena to illustrate with explanatory animation, or the closing takeaway...",
    seriesLabel: "Series Name",
    seriesHint: "(metadata only, never shown on video frames)",
    notesLabel: "Extra Notes for AI Agent",
    notesPlaceholder: "e.g. Prioritize NASA satellite views, keep visuals crisp and calm...",
    sec03Title: "Formats & Aspect Ratios",
    sec03Sub: "Select one or multiple aspect ratios — natively rendered from one shared Episode JSON",
    selectedCount: (n) => `Selected: ${n}`,
    ratioLandscapeTitle: "16:9 Landscape",
    ratioLandscapeDesc: "YouTube & standard documentaries",
    ratioPortraitTitle: "9:16 Portrait",
    ratioPortraitDesc: "TikTok, YouTube Shorts, Reels",
    ratioSquareTitle: "1:1 Square",
    ratioSquareDesc: "Facebook Feed, Instagram",
    sec04Title: "Duration, Visual Style & Pacing",
    sec04Sub: "Configure narration language, art direction, and documentary rhythm",
    durationLabel: "Target Duration (seconds)",
    languageLabel: "Narration Language",
    visualStyleLabel: "Visual Art Direction",
    visualStyles: [
      { value: "Cinematic Hybrid Animated Documentary", label: "Cinematic Hybrid Animated Documentary" },
      { value: "2D Frame-by-Frame Cel Animation (12fps)", label: "2D Frame-by-Frame Cel Animation (12fps)" },
      { value: "2D Illustrated Storybook / Motion Comic", label: "2D Illustrated Storybook / Motion Comic" },
      { value: "Cinematic Realistic Nature Documentary", label: "Cinematic Realistic Nature Documentary" },
      { value: "Science & Space Animated Documentary", label: "Science & Space Animated Documentary" },
      { value: "History & Civilization Documentary", label: "History & Civilization Documentary" },
    ],
    pacingLabel: "Editing Pacing",
    pacingSlowTitle: "Slow",
    pacingBalancedTitle: "Balanced",
    pacingFastTitle: "Fast",
    pacingSlowSub: "Slow documentary",
    pacingBalancedSub: "Balanced",
    pacingFastSub: "Fast",
    sec05Title: "Voice-Over & Subtitles",
    sec05Sub: "Offline VieNeu-TTS voice settings and burn-in + SRT subtitle options",
    voiceHeader: "VieNeu-TTS Local Voice",
    speedLabel: "Speed:",
    voiceSamplePrefix: "Preview voice sample",
    subtitleHeader: "Subtitles",
    subtitleToggleLabel: "Enable burn-in subtitles + export SRT/JSON",
    subtitleModeLabel: "Display Mode",
    subtitleMinimal: "Minimal (Recommended — clean 1–2 lines)",
    subtitleStandard: "Standard",
    subtitleKeyword: "Keyword Highlight",
    readyToCreatePrefix: "Ready to create a new project in",
    cancelBtn: "Cancel",
    creatingBtn: "Creating project...",
    createSubmitBtn: "Create Production Request",

    studioProjectBadge: "Studio Project",
    lockedBy: (name) => `Locked by ${name}`,
    unlockedBadge: "Unlocked",
    openRemotionStudio: "Open Remotion Studio",
    renderOutputsBtn: (count) => `Render & Outputs (${count})`,
    tabOverview: "Overview, Agent & Progress",
    tabScript: "Script & Research",
    tabStoryboard: (count) => `Storyboard (${count})`,
    tabPreviews: (count) => `Previews (${count})`,
    tabRender: (count) => `Render & Video (${count})`,
    tabLogs: (count) => `Logs (${count})`,
    instructionsFor: (name) => `Instructions for ${name}`,
    copiedBtn: "Copied",
    copyInstructionsFor: (shortName) => `Copy prompt for ${shortName}`,
    pipelineTitle: "Production Progress (10 Checkpoints)",
    historyTitle: "Agent & Local Engine History",
    noHistoryYet: "No history entries yet.",
    lockCardTitle: "Project Lock & Agent Handover",
    lockStatusLabel: "Lock state:",
    activeAgentLabel: "Active Agent:",
    confirmStopUnlock: "Confirm Stop & Unlock",
    lockSessionFor: (shortName) => `Lock session for ${shortName}`,
    switchAgentLabel: "Switch to another AI Agent (Handover)",
    handingOver: "Handing over...",
    confirmSwitchAgent: "Confirm Agent Switch",
    unlockBeforeSwitchHint:
      "Unlock the project before switching Agents to prevent concurrent file edits.",
    localToolsTitle: "Local Engine Tools",
    toolTts: "Generate VieNeu-TTS Narration & Subtitles",
    toolPreviews: "Generate Keyframe Previews & Contact Sheet",
    toolQaImages: "Check Image Duplicates & Resolution (dHash)",
    toolQaPacing: "Check Timeline Pacing",
    unlockLocalToolsHintPrefix: "Local tools unlock automatically once the AI Agent creates",
    unlockLocalToolsHintSuffix: ".",
    handoverNotesTitle: "Handover Notes (handover.json)",
    handoverNotesPlaceholder: "Notes for the next AI Agent picking up this project...",
    handoverSaved: "Saved handover.json!",
    saving: "Saving...",
    saveHandoverBtn: "Save Handover",
    feedbackTitle: "Revision Feedback (feedback.md)",
    copyRevisionBtn: "Copy revision prompt",
    feedbackPlaceholder: "Write script, pacing, or animation revision notes for the AI Agent...",
    feedbackSaved: "Saved feedback.md!",
    saveFeedbackBtn: "Save Feedback",
    scriptTitle: "Narration Script (script.md)",
    noScriptYet: "No script.md yet. Once the AI Agent writes the script, it will appear here.",
    researchTitle: "Research & References (research-references.md)",
    noResearchYet: "No research-references.md yet.",
    noScenesYet: "No scenes found in episode.json yet.",
    storyboardDetailTitle: "Storyboard Details (storyboard.md)",
    filterAllImages: "All images",
    filterLandscape: "16:9 Landscape",
    filterPortrait: "9:16 Portrait",
    regeneratePreviewsBtn: "Regenerate Keyframe Previews",
    noPreviewsYet: "No preview images available for this filter.",
    ttsAudioTitle: (count) => `VieNeu-TTS Narration Audio (${count} files)`,
    videoPlayerTitle: "Video Preview Player",
    checkLufsBtn: "Check LUFS",
    downloadMp4Btn: "Download MP4",
    noVideosYet: "No MP4 rendered yet. Select aspect ratios on the right and click Start Render.",
    multiFormatRenderTitle: "Multi-Format Video Render",
    startRenderBtn: (count) => `Start Render (${count} format${count === 1 ? "" : "s"})`,
    downloadsTitle: "Download Outputs",
    noOutputsYet: "No output files yet.",
    noSessionJobsYet: "No local jobs have run in this session yet.",
    logHistoryTitle: "Saved Log Files",
    cannotReadLog: "Unable to read log file contents.",
  },
  vi: {
    brandSubtitle: "Agent-Agnostic • Local",
    newVideoBtn: "Tạo Video Mới",
    navLibrary: "Thư viện dự án",
    navJobs: "Hàng đợi & Logs",
    navSetup: "Hướng dẫn bắt đầu",
    navAbout: "Giới thiệu",
    headerAboutTitle: "Giới Thiệu Về VDS Motion",
    headerAboutSub: "Ứng dụng chạy local kết nối với AI Agent để tạo video hoạt hình 2D",
    aboutHeroTitle: "Kết nối với AI Agent để tạo video 2D hoàn chỉnh",
    aboutHeroDesc:
      "VDS Motion là ứng dụng studio chạy trực tiếp trên máy tính, giúp bạn kết nối với các AI Agent (Google Antigravity, Claude Code, OpenAI Codex, Cursor, Meta Muse...) để biến một ý tưởng ngắn thành video hoạt hình tài liệu 2D hoàn chỉnh — có sẵn giọng đọc, phụ đề và xuất đa tỷ lệ khung hình.",
    aboutHowTitle: "Cách hoạt động (3 bước đơn giản)",
    aboutHow1Title: "1. Nhập ý tưởng của bạn",
    aboutHow1Desc:
      "Chọn chủ đề, thời lượng, giọng đọc, nhịp độ và tỷ lệ khung hình (16:9, 9:16, 1:1) ngay trên giao diện VDS Motion.",
    aboutHow2Title: "2. AI Agent dựng video 2D",
    aboutHow2Desc:
      "Copy lệnh gợi ý gửi cho AI Agent. AI sẽ tự nghiên cứu thông tin, viết kịch bản, tìm ảnh và lập trình các cảnh chuyển động 2D bằng Remotion.",
    aboutHow3Title: "3. Máy tính tự tạo giọng đọc & xuất MP4",
    aboutHow3Desc:
      "Xem trước hình ảnh, tạo giọng đọc VieNeu-TTS offline cùng phụ đề và render ra file video MP4 sắc nét ngay trên máy bạn.",
    aboutHighlightsTitle: "Điểm nổi bật",
    aboutFeat1Title: "Tương thích nhiều AI Agent",
    aboutFeat1Desc:
      "Giao tiếp qua file cục bộ, không bị khóa vào một công cụ AI duy nhất — dễ dàng chuyển đổi AI khi cần.",
    aboutFeat2Title: "Chạy Local 100%, không tốn phí API",
    aboutFeat2Desc:
      "Sử dụng trực tiếp Remotion, FFmpeg và VieNeu-TTS offline ngay trên máy tính cá nhân.",
    aboutFeat3Title: "Animation 2D kết hợp ảnh thực tế",
    aboutFeat3Desc:
      "Kết hợp ảnh chụp chân thực với bản đồ 3D, mặt cắt địa chất, mô phỏng khoa học và chuyển động 2D mượt mà.",
    aboutFeat4Title: "Xuất đa tỷ lệ khung hình",
    aboutFeat4Desc:
      "Xuất đồng thời bản ngang 16:9 (YouTube), bản dọc 9:16 (TikTok / Shorts / Reels) và 1:1 từ cùng một dự án.",
    headerSetupTitle: "Hướng Dẫn Bắt Đầu",
    headerSetupSub: "Để AI Agent tự động kiểm tra và cài đặt toàn bộ môi trường qua SETUP.md",
    setupStep1Title: "1. Thêm thư mục dự án vào một đoạn chat của AI Agent",
    setupStep1Desc:
      "Mở thư mục gốc của dự án này trong Google Antigravity, Claude Code, OpenAI Codex, Cursor, Meta Muse hoặc bất kỳ AI Agent nào có quyền đọc file & chạy terminal.",
    setupStep2Title: "2. Yêu cầu AI Agent đọc file SETUP.md để tự cài đặt",
    setupStep2Desc:
      "Sao chép câu lệnh 1 dòng bên dưới và dán vào đoạn chat của AI Agent. AI sẽ tự kiểm tra Node.js, cài FFmpeg/FFprobe, thư viện, giọng đọc VieNeu-TTS offline và chạy kiểm tra hệ thống.",
    setupPromptText:
      "Hãy đọc file SETUP.md trong dự án này và kiểm tra, cài đặt toàn bộ môi trường cần thiết để chạy VDS Motion trên máy này giúp tôi.",
    setupCopyPromptBtn: "Copy lệnh cài đặt",
    setupStep3Title: "3. Bắt đầu tạo video đầu tiên",
    setupStep3Desc:
      "Sau khi AI Agent xác nhận cài đặt hoàn tất, bấm nút Tạo Video Mới ở thanh bên trái để cấu hình dự án và copy hướng dẫn cho AI sản xuất video.",
    setupAgentsTitle: "Các AI Agent hỗ trợ & Entrypoint",
    sseConnected: "Đồng bộ file trực tiếp (SSE)",
    sseConnecting: "Đang kết nối backend...",
    sidebarNote: "Hỗ trợ Antigravity, Claude Code, Codex & Generic Agent qua",
    liveSync: "Live Sync",
    offline: "Offline",
    darkMode: "Dark",
    lightMode: "Light",
    switchToDark: "Chuyển sang Dark Mode",
    switchToLight: "Chuyển sang Light Mode",
    langEnOption: "English (EN)",
    langViOption: "Tiếng Việt (VI)",
    themeLightOption: "Giao diện Sáng",
    themeDarkOption: "Giao diện Tối",

    newTopicBtn: "Tạo Chủ Đề Mới",
    newTopicPlaceholder: "Nhập tên thư mục chủ đề (VD: Những địa điểm kỳ lạ)...",
    createTopicSubmit: "Tạo thư mục",
    addVideoToTopic: "Thêm Video",
    topicVideoCount: (n) => `${n} video`,
    emptyTopicDesc: "Chưa có video nào trong chủ đề này. Bấm Thêm Video để bắt đầu.",
    topicFolderLabel: "Thư mục Chủ đề (Folder cha)",
    topicFolderHint: "(lưu trong studio-projects/)",
    topicFolderPlaceholder: "Nhập tên thư mục chủ đề mới...",
    createNewTopicOption: "+ Tạo thư mục chủ đề mới...",
    newTopicInputLabel: "Tên thư mục chủ đề mới",
    selectAgentLabel: "Chọn AI Agent",
    headerLibrarySubTopics: (topics, videos) => `${topics} chủ đề • ${videos} video`,

    headerCreateTitle: "Tạo Yêu Cầu Sản Xuất Video",
    headerCreateSub: "File-based Local • Agent-Agnostic",
    headerJobsTitle: "Hàng Đợi Tác Vụ & Live Logs",
    headerJobsSub: (running, total) => `${running} tác vụ đang chạy • ${total} tổng cộng`,
    headerLibraryTitle: "Thư Viện Dự Án & Video",
    headerLibrarySub: (count) => `${count} dự án`,

    libraryIntroPrefix: "Quản lý các dự án video của bạn trong",
    libraryIntroSuffix: ".",
    searchPlaceholder: "Tìm dự án...",
    loadingLibrary: "Đang tải thư viện...",
    emptySearchTitle: "Không tìm thấy dự án phù hợp",
    emptyLibraryTitle: "Chưa có dự án video nào",
    emptySearchDesc: "Thử tìm bằng từ khóa khác hoặc xóa bộ lọc tìm kiếm.",
    emptyLibraryDesc:
      "Bắt đầu tạo yêu cầu sản xuất video đầu tiên của bạn. Mọi cấu hình, tiến độ và đầu ra sẽ được lưu gọn trong studio-projects/.",
    progressLabel: "Tiến độ",
    lockedBadge: "Đang khóa",
    studioBadge: "Studio",

    noJobsYet: "Chưa có tác vụ cục bộ nào (TTS, QA, Preview, Render) trong phiên làm việc này.",
    waitingLog: "Đang chờ log...",

    createBannerTitle: "Khởi tạo hồ sơ sản xuất chuẩn File-based Local",
    createBannerSubPrefix: "Tự động sinh",
    createBannerSubSuffix: "tương thích mọi AI Agent.",
    backToLibrary: "Quay lại thư viện",
    openFolderBtn: "Mở thư mục",
    topicRequiredError: "Vui lòng nhập chủ đề video.",
    promptRequiredError: "Vui lòng nhập prompt chi tiết.",
    createErrorFallback: "Đã xảy ra lỗi khi tạo dự án.",
    sec01Title: "AI Production Agent",
    sec01Sub: "Chọn Agent điều phối ban đầu (có thể bàn giao sang Agent khác bất cứ lúc nào)",
    manualTrigger: "Manual Trigger",
    testedBadge: "Đã kiểm thử",
    compatibleBadge: "Chuẩn tương thích",
    sec02Title: "Nội dung & Ý tưởng kịch bản",
    sec02Sub: "Chủ đề chính, góc nhìn khoa học/địa lý và ghi chú riêng cho AI Agent",
    topicLabel: "Chủ đề video",
    topicPlaceholder: "Ví dụ: Vùng trũng Danakil – Nơi nóng và khắc nghiệt nhất Trái Đất",
    promptLabel: "Prompt chi tiết / Góc tiếp cận mong muốn",
    promptPlaceholder:
      "Mô tả những điểm khoa học/lịch sử/địa lý cần nhấn mạnh, hiện tượng cần minh họa bằng animation giải thích, hoặc thông điệp kết thúc...",
    seriesLabel: "Tên Series",
    seriesHint: "(chỉ lưu metadata, không hiện lên video)",
    notesLabel: "Ghi chú thêm cho AI Agent",
    notesPlaceholder: "Ví dụ: Ưu tiên ảnh vệ tinh NASA, không dùng hình ảnh gây sợ...",
    sec03Title: "Định dạng & Tỷ lệ khung hình",
    sec03Sub: "Có thể chọn nhiều tỷ lệ cùng lúc — hệ thống render native từ chung một Episode JSON",
    selectedCount: (n) => `Đã chọn: ${n}`,
    ratioLandscapeTitle: "16:9 Ngang",
    ratioLandscapeDesc: "YouTube, Phim tài liệu chuẩn",
    ratioPortraitTitle: "9:16 Dọc",
    ratioPortraitDesc: "TikTok, YouTube Shorts, Reels",
    ratioSquareTitle: "1:1 Vuông",
    ratioSquareDesc: "Facebook Feed, Instagram",
    sec04Title: "Thời lượng, Phong cách & Nhịp độ",
    sec04Sub: "Cấu hình ngôn ngữ, định hướng mỹ thuật và tốc độ chuyển cảnh",
    durationLabel: "Thời lượng mục tiêu (giây)",
    languageLabel: "Ngôn ngữ thuyết minh",
    visualStyleLabel: "Phong cách mỹ thuật",
    visualStyles: [
      { value: "Cinematic Hybrid Animated Documentary", label: "Phim tài liệu điện ảnh kết hợp Animation (Hybrid)" },
      { value: "2D Frame-by-Frame Cel Animation (12fps)", label: "Hoạt hình 2D Frame-by-Frame vẽ tay (12fps Cel)" },
      { value: "2D Illustrated Storybook / Motion Comic", label: "Hoạt hình 2D Khung truyện / Motion Comic" },
      { value: "Cinematic Realistic Nature Documentary", label: "Phim tài liệu thiên nhiên chân thực" },
      { value: "Science & Space Animated Documentary", label: "Phim tài liệu khoa học & vũ trụ hoạt hình" },
      { value: "History & Civilization Documentary", label: "Phim tài liệu lịch sử & các nền văn minh" },
    ],
    pacingLabel: "Nhịp độ dựng phim",
    pacingSlowTitle: "Chậm",
    pacingBalancedTitle: "Cân bằng",
    pacingFastTitle: "Nhanh",
    pacingSlowSub: "Tài liệu chậm rãi",
    pacingBalancedSub: "Nhịp cân bằng",
    pacingFastSub: "Nhanh, ngắn gọn",
    sec05Title: "Giọng đọc & Phụ đề",
    sec05Sub: "Giọng nam miền Bắc VieNeu-TTS offline kèm cấu hình phụ đề burn-in + SRT",
    voiceHeader: "Giọng đọc VieNeu-TTS Local",
    speedLabel: "Tốc độ:",
    voiceSamplePrefix: "Nghe thử mẫu giọng",
    subtitleHeader: "Phụ đề",
    subtitleToggleLabel: "Bật phụ đề burn-in + xuất SRT/JSON",
    subtitleModeLabel: "Chế độ hiển thị",
    subtitleMinimal: "Tối giản (Khuyên dùng — tối đa 2 dòng gọn)",
    subtitleStandard: "Tiêu chuẩn",
    subtitleKeyword: "Nổi bật từ khóa",
    readyToCreatePrefix: "Sẵn sàng tạo dự án mới trong",
    cancelBtn: "Hủy",
    creatingBtn: "Đang tạo dự án...",
    createSubmitBtn: "Tạo Yêu Cầu Sản Xuất",

    studioProjectBadge: "Studio Project",
    lockedBy: (name) => `Khóa bởi ${name}`,
    unlockedBadge: "Đang mở khóa",
    openRemotionStudio: "Mở Remotion Studio",
    renderOutputsBtn: (count) => `Render & Đầu ra (${count})`,
    tabOverview: "Tổng quan, Agent & Tiến độ",
    tabScript: "Kịch bản & Nghiên cứu",
    tabStoryboard: (count) => `Storyboard (${count})`,
    tabPreviews: (count) => `Xem trước (${count})`,
    tabRender: (count) => `Render & Video (${count})`,
    tabLogs: (count) => `Logs (${count})`,
    instructionsFor: (name) => `Hướng dẫn dành cho ${name}`,
    copiedBtn: "Đã sao chép",
    copyInstructionsFor: (shortName) => `Copy hướng dẫn cho ${shortName}`,
    pipelineTitle: "Tiến độ sản xuất (10 Checkpoint)",
    historyTitle: "Lịch sử Agent & Local Engine tham gia",
    noHistoryYet: "Chưa có bản ghi lịch sử nào.",
    lockCardTitle: "Khóa Dự Án & Chuyển Đổi Agent",
    lockStatusLabel: "Trạng thái khóa:",
    activeAgentLabel: "Active Agent:",
    confirmStopUnlock: "Xác nhận dừng & Mở khóa",
    lockSessionFor: (shortName) => `Khóa phiên cho ${shortName}`,
    switchAgentLabel: "Chuyển sang AI Agent khác (Handover)",
    handingOver: "Đang bàn giao...",
    confirmSwitchAgent: "Xác nhận chuyển Agent",
    unlockBeforeSwitchHint:
      "Cần mở khóa dự án trước khi chuyển Agent để tránh xung đột ghi file đồng thời.",
    localToolsTitle: "Công cụ chạy cục bộ (Local Engine)",
    toolTts: "Tạo giọng đọc VieNeu-TTS & Phụ đề",
    toolPreviews: "Tạo Keyframe Preview & Contact Sheet",
    toolQaImages: "Kiểm tra trùng lặp ảnh (dHash)",
    toolQaPacing: "Kiểm tra nhịp độ Timeline (Pacing)",
    unlockLocalToolsHintPrefix: "Các nút cục bộ sẽ tự mở khóa sau khi AI Agent tạo xong",
    unlockLocalToolsHintSuffix: ".",
    handoverNotesTitle: "Ghi chú bàn giao (handover.json)",
    handoverNotesPlaceholder: "Ghi chú bàn giao giữa các Agent...",
    handoverSaved: "Đã lưu handover.json!",
    saving: "Đang lưu...",
    saveHandoverBtn: "Lưu bàn giao",
    feedbackTitle: "Ghi chú chỉnh sửa (feedback.md)",
    copyRevisionBtn: "Copy lệnh sửa",
    feedbackPlaceholder: "Nhập góp ý sửa kịch bản, nhịp độ hoặc animation cho AI Agent...",
    feedbackSaved: "Đã lưu feedback.md!",
    saveFeedbackBtn: "Lưu ghi chú",
    scriptTitle: "Kịch bản lời thoại (script.md)",
    noScriptYet: "Chưa có tệp script.md. Sau khi AI Agent viết kịch bản, nội dung sẽ xuất hiện tại đây.",
    researchTitle: "Nghiên cứu & Nguồn kiểm chứng (research-references.md)",
    noResearchYet: "Chưa có tệp research-references.md.",
    noScenesYet: "Chưa có danh sách cảnh trong episode.json.",
    storyboardDetailTitle: "Chi tiết Storyboard (storyboard.md)",
    filterAllImages: "Tất cả ảnh",
    filterLandscape: "16:9 Ngang",
    filterPortrait: "9:16 Dọc",
    regeneratePreviewsBtn: "Tạo lại Keyframe Preview",
    noPreviewsYet: "Chưa có ảnh preview nào cho bộ lọc này.",
    ttsAudioTitle: (count) => `Âm thanh thuyết minh VieNeu-TTS (${count} tệp)`,
    videoPlayerTitle: "Trình phát xem trước Video",
    checkLufsBtn: "Kiểm tra LUFS",
    downloadMp4Btn: "Tải MP4",
    noVideosYet: "Chưa có file MP4 nào được render. Chọn tỷ lệ bên phải và bấm Bắt đầu Render.",
    multiFormatRenderTitle: "Render Video Đa Tỷ Lệ",
    startRenderBtn: (count) => `Bắt đầu Render (${count} tỷ lệ)`,
    downloadsTitle: "Tải xuống đầu ra",
    noOutputsYet: "Chưa có tệp đầu ra nào.",
    noSessionJobsYet: "Chưa có tác vụ cục bộ nào chạy trong phiên này.",
    logHistoryTitle: "Lịch sử tệp log",
    cannotReadLog: "Không thể đọc nội dung tệp log.",
  },
};

export function formatRatioI18n(ratio: AspectRatioKey, locale: UiLocale): string {
  if (locale === "vi") {
    if (ratio === "landscape") return "16:9 Ngang";
    if (ratio === "portrait") return "9:16 Dọc";
    return "1:1 Vuông";
  }
  if (ratio === "landscape") return "16:9 Landscape";
  if (ratio === "portrait") return "9:16 Portrait";
  return "1:1 Square";
}

export function formatExecutorI18n(
  executor: ExecutorId | null | undefined,
  locale: UiLocale
): string {
  if (!executor) return locale === "vi" ? "Chưa phân công" : "Unassigned";
  switch (executor) {
    case "antigravity":
      return "Google Antigravity";
    case "claude-code":
      return "Anthropic Claude";
    case "codex":
      return "OpenAI Codex";
    case "cursor":
      return "Grok Build (Cursor)";
    case "meta-muse":
      return "Meta Muse";
    case "generic":
      return "Other agent";
    case "local-engine":
      return "Local Engine";
    case "user":
      return locale === "vi" ? "Người dùng" : "User";
    default:
      return executor;
  }
}

const STEP_LABELS: Record<UiLocale, Record<string, string>> = {
  en: {
    request: "Initialize production request",
    research: "Research & scientific fact-checking",
    script: "Write narration script",
    storyboard: "Design 24-field storyboard",
    assets: "Search & curate real visual assets",
    animation: "Design animations & Episode JSON",
    tts: "Generate VieNeu-TTS narration & subtitles",
    previews: "Generate keyframe previews & contact sheets",
    qa: "Run QA checks (dedup, pacing, safe area)",
    render: "Render multi-format MP4 & loudness QA",
  },
  vi: {
    request: "Khởi tạo yêu cầu sản xuất",
    research: "Nghiên cứu & kiểm chứng khoa học",
    script: "Viết kịch bản lời thoại",
    storyboard: "Thiết kế Storyboard 24 trường",
    assets: "Tìm kiếm ảnh thật & chọn lọc tài nguyên",
    animation: "Thiết kế Animation & Episode JSON",
    tts: "Tạo giọng đọc VieNeu-TTS & Phụ đề",
    previews: "Tạo Keyframe Preview & Contact Sheet",
    qa: "Kiểm tra QA (Trùng ảnh, Nhịp độ, Safe Area)",
    render: "Render MP4 đa tỷ lệ & Loudness QA",
  },
};

export function formatStepLabel(
  stepId: string,
  fallbackLabel: string,
  locale: UiLocale
): string {
  return STEP_LABELS[locale][stepId] ?? fallbackLabel;
}

export function buildLocalizedAgentInstruction(
  project: StudioProjectDetail,
  locale: UiLocale,
  mode: "produce" | "revise"
): string {
  const protocolPath = "docs/production/PRODUCTION_PROTOCOL.md";
  const adapter = project.agentAdapter;
  const dir = project.projectDirRel;
  const pendingLabels = project.status.steps
    .filter((s) => s.status === "pending" || s.status === "in_progress")
    .map((s) => formatStepLabel(s.id, s.label, locale));

  if (locale === "vi") {
    const nextTasks =
      pendingLabels.length > 0
        ? pendingLabels.slice(0, 4).join(" -> ")
        : "Kiểm tra lại đầu ra và hoàn tất bàn giao";
    const lines = [
      `[${adapter.displayName} — VDS Motion Task]`,
      `- Project ID: ${project.id}`,
      `- Thư mục dự án: ${dir}`,
      `- Agent Entrypoint: ${adapter.instructionEntrypoint}`,
      `- Giao thức sản xuất dùng chung: ${protocolPath}`,
      `- Request File: ${dir}/request.json`,
      `- Status File: ${dir}/status.json`,
      `- Handover File: ${dir}/handover.json`,
      `- Lock File: ${dir}/lock.json`,
      `- Feedback File: ${dir}/feedback.md`,
      `- Checkpoint hiện tại: ${project.handover.currentCheckpoint} (Hoàn tất gần nhất: ${project.handover.lastCompletedCheckpoint})`,
    ];
    if (mode === "revise") {
      lines.push(
        `- Nhiệm vụ: Đọc ${dir}/feedback.md và ${dir}/handover.json, kiểm tra lock.json (khóa với activeAgent="${adapter.provider}"), xử lý đúng các điểm cần sửa mà không làm lại các artifact còn hợp lệ, cập nhật status.json (executor="${adapter.provider}"), handover.json và mở khóa lock.json khi xong.`
      );
    } else {
      lines.push(
        `- Công việc tiếp theo: ${nextTasks}.`,
        `- Yêu cầu bắt buộc: Kiểm tra lock.json (khóa với activeAgent="${adapter.provider}"), tiếp tục từ checkpoint ${project.handover.lastCompletedCheckpoint}, tuân thủ ${protocolPath} & docs/production/AGENT_CAPABILITIES.md (không tạo dữ liệu/log giả nếu thiếu capability), cập nhật status.json (executor="${adapter.provider}"), handover.json và mở khóa lock.json khi hoàn tất hoặc bàn giao cho Local Engine.`
      );
    }
    lines.push(...illustrationGuidance(project.request.visualStyle, 'vi'));
    lines.push(...referenceImageGuidance(project.request.referenceImages, 'vi'));
    return lines.join("\n");
  }

  const nextTasksEn =
    pendingLabels.length > 0
      ? pendingLabels.slice(0, 4).join(" -> ")
      : "Verify outputs and finalize handover";

  const linesEn = [
    `[${adapter.displayName} — VDS Motion Task]`,
    `- Project ID: ${project.id}`,
    `- Project Directory: ${dir}`,
    `- Agent Entrypoint: ${adapter.instructionEntrypoint}`,
    `- Shared Production Protocol: ${protocolPath}`,
    `- Request File: ${dir}/request.json`,
    `- Status File: ${dir}/status.json`,
    `- Handover File: ${dir}/handover.json`,
    `- Lock File: ${dir}/lock.json`,
    `- Feedback File: ${dir}/feedback.md`,
    `- Current Checkpoint: ${project.handover.currentCheckpoint} (Last completed: ${project.handover.lastCompletedCheckpoint})`,
  ];

  if (mode === "revise") {
    linesEn.push(
      `- Task: Read ${dir}/feedback.md and ${dir}/handover.json, check lock.json (acquire lock with activeAgent="${adapter.provider}"), apply only the requested revisions without redoing valid artifacts, update status.json (executor="${adapter.provider}") & handover.json, and unlock lock.json when done.`
    );
  } else {
    linesEn.push(
      `- Next Steps: ${nextTasksEn}.`,
      `- Mandatory Rules: Check lock.json (acquire lock with activeAgent="${adapter.provider}"), resume from checkpoint ${project.handover.lastCompletedCheckpoint}, follow ${protocolPath} & docs/production/AGENT_CAPABILITIES.md (never fabricate data or logs if a capability is missing), update status.json (executor="${adapter.provider}") & handover.json, and unlock lock.json upon completion or handover to Local Engine.`
    );
  }
  linesEn.push(...illustrationGuidance(project.request.visualStyle, 'en'));
  linesEn.push(...referenceImageGuidance(project.request.referenceImages, 'en'));
  return linesEn.join("\n");
}
