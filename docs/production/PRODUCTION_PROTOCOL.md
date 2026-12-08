# Shared Production Protocol (Agent-Agnostic, File-Based Local)

This document is the **single source of truth** for any AI Agent (**Google Antigravity**, **Claude Code**, **OpenAI Codex**, or **Generic AI Agent**) collaborating with **AI Video Studio** and the **VDS Motion Studio** local engine.

> Core principle: **Zero lock-in to any single AI provider or chat history.** Every project's state, decisions, checkpoints, locks, and deliverables live on the local filesystem inside `studio-projects/<project-id>/`.

---

## 1. Standard Project Directory (`studio-projects/<project-id>/`)

| File / Folder | Owner | Purpose |
| --- | --- | --- |
| `request.json` | Studio UI | User specifications (topic, prompt, duration, language, voice, style, pacing, subtitles, aspect ratios, `agent: { provider, triggerMode }`). |
| `reference-images/` | User (via Studio UI) | Optional uploaded visual references. `request.json -> referenceImages` records original name, safe local path, type and dimensions. Inspect these before storyboarding; never upload them to external services automatically. |
| `status.json` | Agent & Local Engine | Live 10-step progress, `executor` per step, overall status, `agentHistory`. |
| `handover.json` | Agent | Structured checkpoint & handover state so another Agent can resume without prior chat history. |
| `lock.json` | Studio / Agent | Concurrency lock (`lockState`, `activeAgent`, `executionId`, `startedAt`, `lastUpdatedAt`). |
| `feedback.md` | User (via Studio UI) | User revision notes to incorporate into the next iteration. |
| `research-references.md` | Agent | Fact-checked research and authoritative citations. |
| `script.md` | Agent | Vietnamese/target-language narration script. |
| `storyboard.md` | Agent | 24-field visual-first storyboard. |
| `episode.json` | Agent | Validated `EpisodeSchema` JSON (strictly agent-agnostic; synced to `episodes/<id>.json`). |
| `asset-manifest.json` | Agent | Basic asset manifest (local path, resolution, scene mapping, optional source URL). |
| `previews/` | Local Engine / Agent | Keyframe PNGs, contact sheets, and `tiktok-safe-area-preview.png`. |
| `outputs/` | Local Engine | Final MP4s (`16:9`, `9:16`, `1:1`), `.srt`, `.subtitles.json`, thumbnails, reports. |
| `logs/` | Local Engine / Agent | Execution logs per job/session. |

---

## 2. Mandatory Startup Sequence for Any AI Agent

1. **Check Lock (`lock.json`)**:
   - If `lockState === "locked"` by another Agent (`activeAgent !== yourProvider`), **STOP immediately** and ask the user to confirm stopping the active session and unlocking in AI Video Studio.
   - Never auto-release another Agent's lock simply because `lastUpdatedAt` is old.
   - When unlocked (or locked for your session), set `lockState: "locked"`, `activeAgent: "<your-provider>"`, `executionId`, `startedAt`, `lastUpdatedAt`.
2. **Read Project State**:
   - Read `request.json`, `status.json`, `handover.json`, and `feedback.md`.
   - Read existing artifacts (`research-references.md`, `script.md`, `storyboard.md`, `episode.json`) if present.
3. **Resume from Valid Checkpoint**:
   - Check `handover.json -> lastCompletedCheckpoint`. **Do NOT redo already valid artifacts** unless `feedback.md` explicitly requests changes to them.
4. **Verify Capabilities**:
   - Review `docs/production/AGENT_CAPABILITIES.md`. If you lack a required capability (e.g., web search or visual image inspection), report it clearly in `handover.json -> knownIssues` and to the user. **Never fabricate sources, images, QA results, or logs.**
5. **Follow Shared Rulebooks**:
   - `docs/production/PRODUCTION_WORKFLOW.md`
   - `docs/production/VISUAL_RULES.md`
   - `docs/production/ANIMATION_RULES.md`
   - `docs/production/FRAME_ANIMATION_RULES.md` (when `visualStyle` is 2D Frame-by-Frame Cel or Motion Comic)
   - `docs/production/AUDIO_RULES.md`
   - `docs/production/SUBTITLE_RULES.md`
   - `docs/production/ASSET_RULES.md`
   - `docs/production/QUALITY_CONTROL.md`
   - `docs/production/RENDER_WORKFLOW.md`
6. **Handover & Unlock on Completion/Pause**:
   - Update `status.json` (mark completed steps with your `executor` name and append to `agentHistory`).
   - Update `handover.json` (`currentStep`, `completedSteps`, `pendingTasks`, `currentCheckpoint`, `lastCompletedCheckpoint`, `knownIssues`, `productionDecisions`, `modifiedFiles`, `artifactReferences`, `lastExecutor`, `handoverNotes`).
   - Release `lock.json` (`lockState: "unlocked"`, `activeAgent: null`, `executionId: null`) only when your work is cleanly finished or handed off.

---

## 3. Agent-Agnostic Data Guarantee
- `request.json -> agent` is **coordination metadata only**.
- `episode.json` (`EpisodeSchema` in `src/types/episode.ts`) MUST remain 100% independent of which AI Agent created or edited it.
- No paid AI APIs may be introduced to compensate for missing Agent capabilities.
