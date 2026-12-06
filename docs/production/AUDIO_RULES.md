# Audio & Voice-Over Rules

1. **Official Vietnamese Voice (Local Offline, Free)**:
   - Default provider: `VieNeuTTSProvider` running locally via `.venv-vieneu/Scripts/python.exe scripts/vieneu_worker.py`.
   - Default voice: **`Thanh Bình`** (Northern male), speaking rate **`0.95x`**.
   - Never silently fall back to Southern voices or paid TTS APIs; never fake regional accents with pitch/rate hacks.
2. **Pronunciation Normalization**:
   - Normalize foreign names, scientific terms, units, and acronyms in `src/utils/vi-normalization.ts` before synthesis.
3. **FFprobe Duration Sync**:
   - Always measure real synthesized audio duration with `ffprobe` as the single source of truth for scene `durationInFrames` (via `npm run generate:narration`).
   - For `slow` pacing, add natural breathing room between scenes using `scripts/apply-slow-breathing-room.ts`.
4. **Loudness & Continuity**:
   - Target Integrated Loudness: **`~ -16 LUFS`** (acceptable documentary range `-17.5` to `-15.5 LUFS`), True Peak **`<= -1 dBTP`**.
   - Keep narration and BGM continuous across visual transitions.
   - Only mix BGM/SFX with verified commercial-safe licenses registered in `public/audio/catalog.json`. If no licensed BGM is available, keep clean normalized narration and report transparently.
