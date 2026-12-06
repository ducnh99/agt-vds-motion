# AI Agent Capabilities & Honesty Matrix

Do **not** assume every AI Coding Agent has identical tools. Before executing a step, each Agent must evaluate its available capabilities:

| Capability | Needed For | If Missing |
| --- | --- | --- |
| **Filesystem access** | Reading/writing `studio-projects/`, `src/`, `episodes/` | Cannot execute project; stop and report. |
| **Terminal execution** | Running VieNeu-TTS, FFmpeg, Remotion, QA scripts | Hand off steps 7–10 to **AI Video Studio Local Engine** via `handover.json`. |
| **Web research** | Authoritative scientific/historical fact-checking | Report block clearly; request user-supplied references or handover to a web-capable Agent. |
| **Image search** | Querying Wikimedia Commons / NASA / Openverse | Report block or ask user/another Agent to supply verified local assets. |
| **Image generation** | Rare AI fallback illustrations (only when real photo is impossible) | Skip AI fallback; rely on real media + deterministic SVG/D3 animations, or request handover. |
| **Code generation** | Creating responsive Remotion scenes & hybrid animations | Handover to a coding-capable Agent. |
| **MCP tools** | Optional external research/asset integrations | Not mandatory; fall back to standard terminal/local tools. |
| **Visual inspection** | Auditing keyframe PNGs, contact sheets & 9:16 Safe Area | Mark Visual Quality Gate as `pending_user_review` in `handover.json` and ask the user to inspect in AI Video Studio. |
| **Video inspection** | Reviewing rendered MP4 playback | Rely on `ffprobe` + `audio:check` + keyframe review and ask the user to review MP4 in AI Video Studio. |

## Strict Anti-Fabrication Policy
- **NEVER** invent citations, URLs, license attributions, image files, FFprobe outputs, LUFS measurements, or visual inspection approvals when a capability is unavailable.
- **NEVER** silently introduce paid AI APIs to work around a missing capability.
- Always record missing capabilities transparently in `handover.json -> knownIssues` so the user or another Agent can seamlessly take over.
