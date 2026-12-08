# VDS Motion (`v0.0.2`)

**VDS Motion** is a local, agent-agnostic 2D animated video production studio built on **Remotion**, **React**, **TypeScript**, **FFmpeg**, and offline **VieNeu-TTS**.

Connect any AI Agent (**Google Antigravity**, **Anthropic Claude**, **OpenAI Codex**, **Grok Build (Cursor)**, **Meta Muse**, or **Other agent**) to create complete 2D animated documentaries and frame-by-frame 2D animations — with zero paid AI APIs.

---

## Quick Start (Zero Terminal Needed)

### 1. Let your AI Agent install the environment
Open this repository folder inside your AI Agent and send:

> `Please read SETUP.md in this project and check/install all required dependencies and local environment tools to run VDS Motion on this machine.`

### 2. Launch VDS Motion
- **Windows**: Double-click **`START.bat`** (stop anytime with **`STOP.bat`**).
- **macOS**: Double-click **`START.command`**.
- **Linux / Terminal**: Run `npm start` (or `./start.sh` / `./stop.sh`).

VDS Motion opens automatically at **`http://localhost:3001`** (Local Backend API at `http://localhost:3002`).

---

## Key Features
- **Reference Images**: Attach multiple PNG/JPEG/WebP images to video requests; local paths are included in the Agent prompt. The Agent must support visual inspection; no image model installation is required.
- **Remembered Agent Choice**: The create form keeps the user's Agent selection in localStorage.
- **Agent-Agnostic File-Based Protocol**: Shared rules in `docs/production/PRODUCTION_PROTOCOL.md` with thin entrypoints for Antigravity (`AGENTS.md` + `.agents/skills/`), Claude (`CLAUDE.md`), Codex (`AGENTS.md`), and Cursor (`.cursor/rules/vds-motion.mdc`).
- **2-Level Topic Library**: Organize videos cleanly by Topic Folders (`studio-projects/<topic>/<video>/`) with 1-click OS folder open.
- **Cinematic Hybrid & 2D Frame-by-Frame Styles**: Supports real photography + deterministic explanatory animations AND 12fps hand-drawn cel animation (`useSteppedFrame`, `LineBoilFilter`, `FrameSequenceSprite`, `CelShadedStage`).
- **Multi-Format Native Export**: Render `16:9` (YouTube), `9:16` (TikTok/Shorts/Reels with safe area), and `1:1` (Square) from one shared `Episode JSON`.
- **Offline Vietnamese Voice-Over**: 25 local **VieNeu-TTS** voices + automatic SRT/JSON subtitle export + FFprobe sync & `-16 LUFS` loudness QA.
- **Bilingual UI & Theme**: English (default) & Vietnamese, Light Mode (default) & Dark Mode.

---

## Project Structure
```text
├── START.bat / STOP.bat       # 1-click Windows launcher & stopper
├── START.command / start.sh   # macOS & Linux launchers
├── SETUP.md                   # Agent-executable setup guide
├── AGENTS.md / CLAUDE.md      # AI Agent entrypoints
├── .cursor/rules/             # Cursor rules entrypoint
├── docs/production/           # Shared single-source-of-truth production rules
├── src/                       # Remotion Video Engine, Components & Animations
├── scripts/                   # Local CLI tools (TTS, Previews, QA, Render)
├── studio/                    # VDS Motion Web UI (React + Vite) & Local Backend
└── studio-projects/           # Your local video projects (git-ignored)
```
