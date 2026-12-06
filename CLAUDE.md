# CLAUDE.md — Claude Code Entrypoint for VDS Motion Studio

This file is a thin entrypoint for **Claude Code** so it follows the exact same production standards as Google Antigravity, OpenAI Codex, and Generic AI Coding Agents without duplicating rules.

## Single Source of Truth
Before modifying code or producing any video project in `studio-projects/<project-id>/`, read:
1. [AGENTS.md](AGENTS.md) — Core project rules and defaults.
2. [docs/production/PRODUCTION_PROTOCOL.md](docs/production/PRODUCTION_PROTOCOL.md) — File-based Local protocol (`request.json`, `status.json`, `handover.json`, `lock.json`, `feedback.md`, `episode.json`).
3. [docs/production/AGENT_CAPABILITIES.md](docs/production/AGENT_CAPABILITIES.md) — Capability honesty & anti-fabrication rules.
4. Supporting shared rulebooks in `docs/production/`:
   - `PRODUCTION_WORKFLOW.md`, `VISUAL_RULES.md`, `ANIMATION_RULES.md`, `AUDIO_RULES.md`, `SUBTITLE_RULES.md`, `ASSET_RULES.md`, `QUALITY_CONTROL.md`, `RENDER_WORKFLOW.md`.

## Key Reminders for Claude Code
- Always check `lock.json` before editing a project; never overwrite another Agent's active lock.
- Resume from `handover.json -> lastCompletedCheckpoint`; do not redo already valid artifacts unless requested in `feedback.md`.
- Record `"claude-code"` as `executor` in `status.json` and `lastExecutor` in `handover.json`, and release `lock.json` upon completion or handover.
- If a capability (e.g., web search or image inspection) is unavailable in your session, report it transparently in `handover.json -> knownIssues` and never fabricate data or use paid APIs.
