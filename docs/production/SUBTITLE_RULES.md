# Subtitle Rules

1. **Defaults**:
   - `enableSubtitles: true`, `subtitleMode: "minimal"`, `burnInSubtitles: true`, `exportSRT: true`, `exportSubtitleJSON: true`.
2. **Visual Design**:
   - Crisp white text with subtle dark outline/drop-shadow, **no heavy opaque background box**.
   - Maximum 2 lines (prefer 1–2 balanced lines using `textWrap: "balance"`).
3. **Timeline-Level Continuity**:
   - Render `<DocumentarySubtitleOverlay />` at the **root composition timeline level** (outside `<TransitionSeries>`) so subtitles never flicker, duplicate, or cut off during cross/soft dissolves.
4. **Multi-Format Positioning**:
   - Landscape `1920×1080`: bottom safe margin `>= 64px`.
   - Portrait `1080×1920`: strictly inside the TikTok/Shorts/Reels safe area (`bottom >= 420px`, `left >= 90px`, `right >= 180px`, mobile-legible font size ~`40–46px`).
