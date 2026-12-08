import type { AgentAdapterInfo, AgentProvider, ExecutorId, ProjectHandover } from "./types.js";
import { illustrationGuidance } from '../shared/illustration-guidance.js';
import { referenceImageGuidance, type ReferenceImage } from '../shared/reference-images.js';

export interface AgentPromptContext {
  projectId: string;
  projectDirRel: string;
  isLegacy: boolean;
  episodeJsonPath?: string;
  handover: ProjectHandover;
  pendingStepLabels: string[];
  visualStyle?: string;
  referenceImages?: ReferenceImage[];
}

export interface AgentAdapter extends AgentAdapterInfo {
  buildInstruction(ctx: AgentPromptContext): string;
  buildRevisionInstruction(ctx: AgentPromptContext): string;
}

const PROTOCOL_PATH = "docs/production/PRODUCTION_PROTOCOL.md";

function buildStandardPrompt(
  adapter: AgentAdapterInfo,
  ctx: AgentPromptContext,
  mode: "produce" | "revise"
): string {
  if (ctx.isLegacy) {
    return [
      `[${adapter.displayName} — Legacy Episode Task]`,
      `- Entrypoint: ${adapter.instructionEntrypoint}`,
      `- Shared Protocol: ${PROTOCOL_PATH}`,
      `- Episode JSON: ${ctx.episodeJsonPath ?? "episodes/"}`,
      mode === "revise"
        ? `- Nhiệm vụ: Cập nhật và cải thiện tập phim theo góp ý mới, giữ nguyên cấu trúc EpisodeSchema và chạy QA trước khi hoàn tất.`
        : `- Nhiệm vụ: Kiểm tra, nâng cấp hoặc bổ sung phiên bản tỷ lệ khung hình cho tập phim này theo chuẩn trong ${PROTOCOL_PATH}.`,
    ].join("\n");
  }

  const nextTasks =
    ctx.pendingStepLabels.length > 0
      ? ctx.pendingStepLabels.slice(0, 4).join(" -> ")
      : "Kiểm tra lại đầu ra và hoàn tất bàn giao";

  const lines = [
    `[${adapter.displayName} — AI Video Studio Task]`,
    `- Project ID: ${ctx.projectId}`,
    `- Project Directory: ${ctx.projectDirRel}`,
    `- Agent Entrypoint: ${adapter.instructionEntrypoint}`,
    `- Shared Production Protocol: ${PROTOCOL_PATH}`,
    `- Request File: ${ctx.projectDirRel}/request.json`,
    `- Status File: ${ctx.projectDirRel}/status.json`,
    `- Handover File: ${ctx.projectDirRel}/handover.json`,
    `- Lock File: ${ctx.projectDirRel}/lock.json`,
    `- Feedback File: ${ctx.projectDirRel}/feedback.md`,
    `- Checkpoint hiện tại: ${ctx.handover.currentCheckpoint} (Hoàn tất gần nhất: ${ctx.handover.lastCompletedCheckpoint})`,
  ];

  if (mode === "revise") {
    lines.push(
      `- Nhiệm vụ: Đọc ${ctx.projectDirRel}/feedback.md và ${ctx.projectDirRel}/handover.json, kiểm tra lock.json (khóa với activeAgent="${adapter.provider}"), xử lý đúng các điểm cần sửa mà không làm lại các artifact còn hợp lệ, cập nhật status.json (executor="${adapter.provider}"), handover.json và mở khóa lock.json khi xong.`
    );
  } else {
    lines.push(
      `- Công việc tiếp theo: ${nextTasks}.`,
      `- Yêu cầu bắt buộc: Kiểm tra lock.json (khóa với activeAgent="${adapter.provider}"), tiếp tục từ checkpoint ${ctx.handover.lastCompletedCheckpoint}, tuân thủ ${PROTOCOL_PATH} & docs/production/AGENT_CAPABILITIES.md (không tạo dữ liệu/log giả nếu thiếu capability), cập nhật status.json (executor="${adapter.provider}"), handover.json và mở khóa lock.json khi hoàn tất hoặc bàn giao cho Local Engine.`
    );
  }

  lines.push(...illustrationGuidance(ctx.visualStyle, 'vi'));
  lines.push(...referenceImageGuidance(ctx.referenceImages, 'vi'));
  return lines.join("\n");
}

const ADAPTER_INFOS: Record<AgentProvider, AgentAdapterInfo> = {
  antigravity: {
    provider: "antigravity",
    displayName: "Google Antigravity",
    shortName: "Antigravity",
    instructionEntrypoint: "AGENTS.md + .agents/skills/studio-project/SKILL.md",
    verificationStatus: "tested",
    description: "Agent mặc định (đã kiểm thử thực tế với toàn bộ 30+ Agent Skills và Video Engine).",
  },
  "claude-code": {
    provider: "claude-code",
    displayName: "Anthropic Claude",
    shortName: "Claude",
    instructionEntrypoint: "CLAUDE.md -> AGENTS.md + docs/production/PRODUCTION_PROTOCOL.md",
    verificationStatus: "compatible_design",
    description: "Tương thích qua CLAUDE.md và giao thức dùng chung (thiết kế chuẩn tương thích, chưa chạy thử CLI trực tiếp).",
  },
  codex: {
    provider: "codex",
    displayName: "OpenAI Codex",
    shortName: "Codex",
    instructionEntrypoint: "AGENTS.md + docs/production/PRODUCTION_PROTOCOL.md",
    verificationStatus: "compatible_design",
    description: "Tương thích qua AGENTS.md và giao thức dùng chung (thiết kế chuẩn tương thích, chưa chạy thử CLI trực tiếp).",
  },
  cursor: {
    provider: "cursor",
    displayName: "Grok Build (Cursor)",
    shortName: "Grok Build (Cursor)",
    instructionEntrypoint: ".cursor/rules/vds-motion.mdc -> AGENTS.md + docs/production/PRODUCTION_PROTOCOL.md",
    verificationStatus: "compatible_design",
    description: "Tương thích qua .cursor/rules/vds-motion.mdc và AGENTS.md (thiết kế chuẩn tương thích, chưa chạy thử trực tiếp).",
  },
  "meta-muse": {
    provider: "meta-muse",
    displayName: "Meta Muse",
    shortName: "Meta Muse",
    instructionEntrypoint: "AGENTS.md + docs/production/PRODUCTION_PROTOCOL.md",
    verificationStatus: "compatible_design",
    description: "Tương thích qua AGENTS.md và docs/production/PRODUCTION_PROTOCOL.md (thiết kế chuẩn tương thích, chưa chạy thử trực tiếp).",
  },
  generic: {
    provider: "generic",
    displayName: "Other agent",
    shortName: "Other agent",
    instructionEntrypoint: "docs/production/PRODUCTION_PROTOCOL.md",
    verificationStatus: "compatible_design",
    description: "Dành cho bất kỳ AI Agent nào đọc trực tiếp docs/production/PRODUCTION_PROTOCOL.md.",
  },
};

export const AGENT_ADAPTERS: Record<AgentProvider, AgentAdapter> = {
  antigravity: {
    ...ADAPTER_INFOS.antigravity,
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.antigravity, ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.antigravity, ctx, "revise"),
  },
  "claude-code": {
    ...ADAPTER_INFOS["claude-code"],
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS["claude-code"], ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS["claude-code"], ctx, "revise"),
  },
  codex: {
    ...ADAPTER_INFOS.codex,
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.codex, ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.codex, ctx, "revise"),
  },
  cursor: {
    ...ADAPTER_INFOS.cursor,
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.cursor, ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.cursor, ctx, "revise"),
  },
  "meta-muse": {
    ...ADAPTER_INFOS["meta-muse"],
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS["meta-muse"], ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS["meta-muse"], ctx, "revise"),
  },
  generic: {
    ...ADAPTER_INFOS.generic,
    buildInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.generic, ctx, "produce"),
    buildRevisionInstruction: (ctx) => buildStandardPrompt(ADAPTER_INFOS.generic, ctx, "revise"),
  },
};

export function isValidAgentProvider(value: unknown): value is AgentProvider {
  return (
    value === "antigravity" ||
    value === "claude-code" ||
    value === "codex" ||
    value === "cursor" ||
    value === "meta-muse" ||
    value === "generic"
  );
}

export function getAgentAdapter(provider?: unknown): AgentAdapter {
  if (isValidAgentProvider(provider)) {
    return AGENT_ADAPTERS[provider];
  }
  return AGENT_ADAPTERS.antigravity;
}

export function listAgentAdapters(): AgentAdapterInfo[] {
  return [
    ADAPTER_INFOS.antigravity,
    ADAPTER_INFOS["claude-code"],
    ADAPTER_INFOS.codex,
    ADAPTER_INFOS.cursor,
    ADAPTER_INFOS["meta-muse"],
    ADAPTER_INFOS.generic,
  ];
}

export function formatExecutorName(executor?: ExecutorId | null): string {
  if (!executor) return "Chưa phân công";
  if (executor === "local-engine") return "Local Engine";
  if (executor === "user") return "Người dùng";
  return AGENT_ADAPTERS[executor]?.displayName ?? executor;
}
