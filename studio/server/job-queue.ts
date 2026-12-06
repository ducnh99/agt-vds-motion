import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import type { AspectRatioKey, JobKind, StudioJob } from "./types.js";
import {
  STUDIO_PROJECTS_DIR,
  WORKSPACE_ROOT,
  appendAgentHistory,
  getStudioProjectDetail,
  toRelPath,
  updateProjectStepStatus,
} from "./projects.js";

export class StudioJobQueue extends EventEmitter {
  private jobs: StudioJob[] = [];
  private activeJobId: string | null = null;

  public listJobs(): StudioJob[] {
    return [...this.jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  public getJob(id: string): StudioJob | undefined {
    return this.jobs.find((j) => j.id === id);
  }

  public enqueue(
    projectId: string,
    kind: JobKind,
    params?: { profiles?: AspectRatioKey[]; videoPath?: string; force?: boolean }
  ): StudioJob {
    const detail = getStudioProjectDetail(projectId);
    if (!detail) {
      throw new Error(`Project not found: ${projectId}`);
    }

    const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const labels: Record<JobKind, string> = {
      tts: "Tạo giọng đọc VieNeu-TTS & Phụ đề",
      "qa-images": "Kiểm tra trùng lặp & độ phân giải ảnh",
      "qa-pacing": "Kiểm tra nhịp độ & timeline",
      "qa-audio": "Kiểm tra chuẩn âm lượng LUFS / dBTP",
      "render-previews": "Tạo Keyframe Preview & Contact Sheet",
      "render-video": `Render MP4 (${(params?.profiles ?? detail.aspectRatios).join(", ")})`,
      "remotion-studio": "Mở Remotion Studio (localhost:3000)",
    };

    const job: StudioJob = {
      id,
      projectId,
      projectTitle: detail.title,
      kind,
      executor: "local-engine",
      label: labels[kind],
      status: "queued",
      progress: 0,
      createdAt: new Date().toISOString(),
      recentLines: [],
      params,
    };

    this.jobs.unshift(job);
    if (this.jobs.length > 50) {
      this.jobs = this.jobs.slice(0, 50);
    }

    this.emit("job-updated", job);

    if (kind === "remotion-studio") {
      this.launchRemotionStudio(job);
      return job;
    }

    this.processNext();
    return job;
  }

  private launchRemotionStudio(job: StudioJob): void {
    job.status = "running";
    job.startedAt = new Date().toISOString();
    job.progress = 50;
    this.emit("job-updated", job);

    const child = spawn("npm", ["run", "dev"], {
      cwd: WORKSPACE_ROOT,
      shell: true,
      detached: true,
      stdio: "ignore",
    });
    child.unref();

    setTimeout(() => {
      job.status = "completed";
      job.progress = 100;
      job.finishedAt = new Date().toISOString();
      job.recentLines.push(
        "[local-engine] Remotion Studio đã được khởi chạy tại http://localhost:3000"
      );
      this.emit("job-updated", job);
    }, 1200);
  }

  private processNext(): void {
    if (this.activeJobId) return;
    const next = [...this.jobs].reverse().find((j) => j.status === "queued");
    if (!next) return;
    this.runJob(next);
  }

  private buildCommand(job: StudioJob): { cmd: string; args: string[]; stepId?: string } {
    const detail = getStudioProjectDetail(job.projectId);
    if (!detail) {
      throw new Error(`Project not found: ${job.projectId}`);
    }

    const episodePath = detail.episodeJsonPath;
    const isStudio = detail.source === "studio";
    const studioDir = path.join(STUDIO_PROJECTS_DIR, detail.id);

    switch (job.kind) {
      case "tts": {
        if (!episodePath) throw new Error("Chưa có episode.json để tạo giọng đọc.");
        const args = [
          "run",
          "generate:narration",
          "--",
          episodePath,
          `--provider=${detail.request.voiceProvider}`,
          `--voice=${detail.request.voiceId}`,
          `--speed=${detail.request.speakingRate}`,
        ];
        if (job.params?.force) args.push("--force");
        return { cmd: "npm", args, stepId: "tts" };
      }

      case "qa-images": {
        const epId =
          typeof detail.episodeJson?.id === "string" ? detail.episodeJson.id : detail.id;
        const imgDir = path.join("public", "images", epId);
        return {
          cmd: "npm",
          args: ["run", "images:check", "--", imgDir],
          stepId: "qa",
        };
      }

      case "qa-pacing": {
        if (!episodePath) throw new Error("Chưa có episode.json để kiểm tra pacing.");
        return {
          cmd: "npm",
          args: ["run", "pacing:check", "--", episodePath],
          stepId: "qa",
        };
      }

      case "qa-audio": {
        const videoRel =
          (typeof job.params?.videoPath === "string" ? job.params.videoPath : undefined) ??
          detail.videos[0]?.relPath;
        if (!videoRel) throw new Error("Chưa có file MP4 để kiểm tra âm lượng.");
        return {
          cmd: "npm",
          args: ["run", "audio:check", "--", videoRel],
          stepId: "qa",
        };
      }

      case "render-previews": {
        if (!episodePath) throw new Error("Chưa có episode.json để tạo preview.");
        const profiles =
          (job.params?.profiles as AspectRatioKey[] | undefined) ?? detail.aspectRatios;
        const profile = profiles[0] ?? "landscape";
        const args = ["scripts/render-previews.ts", episodePath, `--profile=${profile}`];
        if (isStudio) {
          args.push(`--output-dir=${toRelPath(path.join(studioDir, "previews", profile))}`);
        }
        return { cmd: "npx", args: ["tsx", ...args], stepId: "previews" };
      }

      case "render-video": {
        if (!episodePath) throw new Error("Chưa có episode.json để render video.");
        const profiles =
          (job.params?.profiles as AspectRatioKey[] | undefined) ?? detail.aspectRatios;
        const args = [
          "run",
          "render:episode",
          "--",
          episodePath,
          `--profiles=${profiles.join(",")}`,
        ];
        if (isStudio) {
          args.push(`--output-dir=${toRelPath(path.join(studioDir, "outputs"))}`);
        }
        return { cmd: "npm", args, stepId: "render" };
      }

      default:
        throw new Error(`Unsupported job kind: ${job.kind}`);
    }
  }

  private runJob(job: StudioJob): void {
    this.activeJobId = job.id;
    job.status = "running";
    job.startedAt = new Date().toISOString();
    job.progress = 2;

    let spec: { cmd: string; args: string[]; stepId?: string };
    try {
      spec = this.buildCommand(job);
    } catch (err) {
      job.status = "failed";
      job.error = err instanceof Error ? err.message : String(err);
      job.finishedAt = new Date().toISOString();
      this.activeJobId = null;
      this.emit("job-updated", job);
      this.processNext();
      return;
    }

    const logDir = job.projectId.startsWith("legacy-")
      ? path.join(WORKSPACE_ROOT, "studio", ".logs")
      : path.join(STUDIO_PROJECTS_DIR, job.projectId, "logs");
    fs.mkdirSync(logDir, { recursive: true });
    const logPath = path.join(logDir, `${job.id}-${job.kind}.log`);
    job.logFile = toRelPath(logPath);

    const logStream = fs.createWriteStream(logPath, { flags: "a" });
    const header = `[${new Date().toISOString()}] [local-engine] $ ${spec.cmd} ${spec.args.join(" ")}\n`;
    logStream.write(header);
    job.recentLines.push(header.trim());

    if (spec.stepId && !job.projectId.startsWith("legacy-")) {
      updateProjectStepStatus(job.projectId, spec.stepId, "in_progress", job.label, "local-engine");
    }

    this.emit("job-updated", job);

    const child = spawn(spec.cmd, spec.args, {
      cwd: WORKSPACE_ROOT,
      shell: true,
    });

    const handleChunk = (chunk: Buffer) => {
      const text = chunk.toString("utf-8");
      logStream.write(text);
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      for (const line of lines) {
        job.recentLines.push(line);
        if (job.recentLines.length > 150) {
          job.recentLines.shift();
        }
        const renderMatch = line.match(/Rendered\s+(\d+)\/(\d+)/i);
        if (renderMatch) {
          const cur = Number(renderMatch[1]);
          const total = Math.max(1, Number(renderMatch[2]));
          job.progress = Math.min(92, Math.max(5, Math.round((cur / total) * 90)));
        }
        const encodeMatch = line.match(/Encoded\s+(\d+)\/(\d+)/i);
        if (encodeMatch) {
          const cur = Number(encodeMatch[1]);
          const total = Math.max(1, Number(encodeMatch[2]));
          job.progress = Math.min(98, 90 + Math.round((cur / total) * 8));
        }
        this.emit("job-log", { jobId: job.id, executor: job.executor, line, progress: job.progress });
      }
      this.emit("job-updated", job);
    };

    child.stdout?.on("data", handleChunk);
    child.stderr?.on("data", handleChunk);

    child.on("close", (code) => {
      logStream.end();
      job.finishedAt = new Date().toISOString();
      if (code === 0) {
        job.status = "completed";
        job.progress = 100;
        if (spec.stepId && !job.projectId.startsWith("legacy-")) {
          updateProjectStepStatus(
            job.projectId,
            spec.stepId,
            "done",
            `${job.label} — Hoàn tất`,
            "local-engine"
          );
          appendAgentHistory(job.projectId, {
            executor: "local-engine",
            role: job.kind,
            summary: `${job.label} (Hoàn tất)`,
            startedAt: job.startedAt ?? job.createdAt,
            finishedAt: job.finishedAt,
            status: "completed",
          });
        }
      } else {
        job.status = "failed";
        job.error = `Tiến trình kết thúc với mã lỗi ${code}`;
        if (spec.stepId && !job.projectId.startsWith("legacy-")) {
          updateProjectStepStatus(
            job.projectId,
            spec.stepId,
            "failed",
            job.error,
            "local-engine"
          );
          appendAgentHistory(job.projectId, {
            executor: "local-engine",
            role: job.kind,
            summary: `${job.label} — Lỗi (${code})`,
            startedAt: job.startedAt ?? job.createdAt,
            finishedAt: job.finishedAt,
            status: "failed",
          });
        }
      }
      this.activeJobId = null;
      this.emit("job-updated", job);
      this.emit("projects-changed", { projectId: job.projectId });
      this.processNext();
    });

    child.on("error", (err) => {
      logStream.end();
      job.status = "failed";
      job.error = err.message;
      job.finishedAt = new Date().toISOString();
      this.activeJobId = null;
      this.emit("job-updated", job);
      this.processNext();
    });
  }
}
