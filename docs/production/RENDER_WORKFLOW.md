# Render Workflow (Local Engine)

All rendering is executed locally using Remotion + FFmpeg (zero cloud render cost):

1. **Keyframe & Contact Sheet Previews**:
   ```bash
   npx tsx scripts/render-previews.ts episodes/<id>.json --profile=landscape --output-dir=studio-projects/<slug>/previews/landscape
   npx tsx scripts/render-previews.ts episodes/<id>.json --profile=portrait --output-dir=studio-projects/<slug>/previews/portrait
   ```
2. **Multi-Format Production Render (H.264, AAC, yuv420p, FFmpeg `+faststart`)**:
   ```bash
   npm run render:episode -- episodes/<id>.json --profiles=landscape,portrait --output-dir=studio-projects/<slug>/outputs
   ```
   - `scripts/render-episode.ts` automatically:
     - Validates the Episode JSON with Zod.
     - Renders each requested profile (`landscape`, `portrait`, `square`) sequentially via Remotion.
     - Applies lossless `ffmpeg -c copy -movflags +faststart` for instant web/social playback.
     - Copies `.srt` and `.subtitles.json` beside each MP4.
3. **Post-Render Audio Loudness Verification**:
   ```bash
   npm run audio:check -- studio-projects/<slug>/outputs/<file>.mp4
   ```
4. **Interactive Inspection**:
   - Launch `npm run dev` (Remotion Studio at `http://localhost:3000`) or trigger **Mở Remotion Studio** directly from AI Video Studio.
