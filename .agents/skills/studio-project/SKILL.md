---
name: studio-project
description: >-
  Coordinate Agent-agnostic File-based Local video production with AI Video Studio
  (studio-projects/<slug>/): read request.json, status.json, handover.json, lock.json,
  and feedback.md; follow docs/production/PRODUCTION_PROTOCOL.md; update checkpoints,
  executor history, and locks cleanly.
---

# Studio Project Protocol (`studio-projects/`)

## Single Source of Truth
This skill is the Antigravity entrypoint for **AI Video Studio**. All shared production rules, schemas, capability honesty policies, locking, and handover rules are maintained centrally in:
- `docs/production/PRODUCTION_PROTOCOL.md`
- `docs/production/PRODUCTION_WORKFLOW.md`
- `docs/production/AGENT_CAPABILITIES.md`
- `docs/production/VISUAL_RULES.md`, `ANIMATION_RULES.md`, `AUDIO_RULES.md`, `SUBTITLE_RULES.md`, `ASSET_RULES.md`, `QUALITY_CONTROL.md`, `RENDER_WORKFLOW.md`

## Mandatory Execution Checklist
1. **Check `lock.json`**: Stop if locked by another Agent. Acquire lock (`activeAgent: "antigravity"`, `lockState: "locked"`) before editing.
2. **Read State**: Read `request.json`, `status.json`, `handover.json`, and `feedback.md`.
3. **Resume from Checkpoint**: Continue from `handover.json -> lastCompletedCheckpoint` without redoing valid artifacts unless `feedback.md` requests changes.
4. **Record Executor & History**: Set `executor: "antigravity"` on updated steps in `status.json` and append a concise entry to `agentHistory`.
5. **Handover & Unlock**: Update `handover.json` (completed steps, pending tasks, decisions, modified files, artifact references, known issues, handover notes) and set `lock.json` back to `unlocked` when finished or pausing for handover.
