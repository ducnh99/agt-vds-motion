# Quality Control & Verification Rules

Every video must pass these objective checks before marking `OUTPUTS_DELIVERED`:

1. **Schema & Static Checks**:
   - `npm run typecheck`
   - `npm run lint`
   - `npm run validate:episodes`
   - `npm run test`
2. **Asset Diversity & Resolution**:
   - `npm run images:check -- public/images/<id>` (`0` images `< 1280×720`, `0` exact/near duplicates `dHash <= 8`, `0` reused images across scenes).
3. **Timeline & Pacing**:
   - `npm run pacing:check -- episodes/<id>.json` (verify slow pacing bounds, `0` rapid-cut clusters, smooth transitions).
4. **Visual Quality Gate (Pre-Render)**:
   - Render keyframes + contact sheet (+ `tiktok-safe-area-preview.png` for 9:16) via `npx tsx scripts/render-previews.ts`.
   - Inspect images visually (if the active Agent has visual inspection capability; otherwise explicitly report that visual inspection requires user or a vision-capable Agent).
   - Verify: zero episode numbers, zero AI/debug notes, zero black bars, crisp readability inside safe areas.
5. **Post-Render Media & Loudness QA**:
   - `ffprobe` on every exported MP4 (exact resolution, `30 FPS`, `yuv420p`, H.264, AAC 48kHz stereo, matching duration).
   - `npm run audio:check -- <output.mp4>` (`~ -16 LUFS`, true peak `<= -1 dBTP`).
6. **Zero Fabrication Rule**:
   - Never fabricate command outputs, FFprobe numbers, visual inspection results, or citations. Report only checks actually executed.
