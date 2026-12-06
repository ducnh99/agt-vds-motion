# Shared Production Workflow & Checkpoints

All AI Coding Agents and the Local Engine follow the same 10-checkpoint pipeline:

| # | Step ID | Checkpoint | Default Owner | Expected Artifacts |
| --- | --- | --- | --- | --- |
| 1 | `request` | `REQUEST_CREATED` | User / Studio UI | `request.json`, `status.json`, `handover.json`, `lock.json` |
| 2 | `research` | `RESEARCH_VERIFIED` | AI Agent | `research-references.md` (facts vs hypotheses, authoritative citations) |
| 3 | `script` | `SCRIPT_APPROVED` | AI Agent | `script.md` (hook, natural spoken narration, duration-matched word count) |
| 4 | `storyboard` | `STORYBOARD_READY` | AI Agent | `storyboard.md` (24 fields per scene, visual continuity, pacing plan) |
| 5 | `assets` | `ASSETS_VERIFIED` | AI Agent | Real photos/satellite imagery in `public/images/<id>/`, `asset-manifest.json`, `duplicate-check.json` |
| 6 | `animation` | `COMPOSITION_READY` | AI Agent | Responsive Remotion scenes/animations, `episodes/<id>.json` + `studio-projects/<id>/episode.json`, registered in `src/Root.tsx` |
| 7 | `tts` | `AUDIO_SYNCED` | Local Engine / Agent | VieNeu-TTS audio in `public/audio/<id>/`, FFprobe-synced frames, `.srt`, `.subtitles.json` |
| 8 | `previews` | `PREVIEWS_GENERATED` | Local Engine / Agent | `previews/` keyframes, contact sheets, `tiktok-safe-area-preview.png` |
| 9 | `qa` | `QA_PASSED` | Local Engine / Agent | `validate:episodes`, `images:check`, `pacing:check`, visual inspection, `typecheck`, `test` |
| 10 | `render` | `OUTPUTS_DELIVERED` | Local Engine | Multi-profile MP4s (`16:9`, `9:16`, `1:1`) with `+faststart`, `audio:check`, `production-report.md` |

## Resuming & Handing Off to Local Engine
- When an Agent reaches `COMPOSITION_READY` (step 6), it may either run steps 7–10 via terminal scripts or hand off cleanly to **AI Video Studio Local Engine** by updating `status.json`, `handover.json`, and unlocking `lock.json`.
- If a subsequent Agent picks up a project after step 4 (`STORYBOARD_READY`), it starts directly at step 5 (`assets`) without rewriting `research-references.md`, `script.md`, or `storyboard.md` unless `feedback.md` requests revisions.
