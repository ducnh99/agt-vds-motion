# Visual & Documentary Art Direction Rules

1. **Default Style — Cinematic Hybrid Animated Documentary**:
   - Blend **Real Media** (~45% target), **Hybrid** (real photo/footage + explanatory scientific/geological/biological overlay, ~30%), and **Animated Explanation** (3D globe zoom, cross-sections, time-lapse simulations, ~25%).
   - Never rely solely on static photo zoom/pan slideshows or PowerPoint-style text slides.
2. **Real Image First Priority**:
   1. Commercial-safe real photographs (Wikimedia Commons, NASA, NOAA, Openverse).
   2. Licensed real video footage.
   3. True-color satellite imagery & accurate D3-geo / Natural Earth maps.
   4. Deterministic explanatory animations.
   5. AI illustrations **only** when real capture is impossible.
3. **Slow Cinematic Documentary Pacing (`pacing.mode = "slow"` default)**:
   - For a 90s documentary: 7–9 main scenes (`10–15s/scene`), 12–18 curated shots (`5–8s/shot`, extended vistas `8–12s+`, avoid `< 4s` cuts).
   - Smooth transitions only: Cross Dissolve (`0.8–1.2s`), Soft Dissolve (`0.8–1.5s`), Fade (`0.5–1.0s`) via `@remotion/transitions` `TransitionSeries`. No flash, glitch, spin, or whip-pan.
4. **Strictly Forbidden On-Screen Text**:
   - **NEVER** show episode numbers on video frames (`Episode 01`, `EP.02`, `Tập 1`, `Phần 2`, etc.).
   - **NEVER** show technical/internal notes (`AI Generated`, `AI Illustration`, `Scene 01`, prompts, filenames, component names, debug metadata).
   - Allowed on-screen text: Vietnamese subtitles, essential place/species names, verified scientific metrics, mandatory license credits.
5. **Native Multi-Format Composition (`16:9`, `9:16`, `1:1`)**:
   - Always render natively from `Episode JSON` using `useResponsiveLayout()` (`src/config/responsive.ts`). Never crop a horizontal MP4 into 9:16 or add black bars/blurred sidebars.
   - Portrait `1080×1920` conservative safe area: `top: 180px`, `bottom: 420px`, `left: 90px`, `right: 180px`. Inspect with `<SocialSafeAreaGuide />` in preview only; never render the guide into final MP4s.
