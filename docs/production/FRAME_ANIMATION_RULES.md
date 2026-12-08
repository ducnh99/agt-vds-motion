# 2D Frame-by-Frame Cel Animation & Motion Comic Rules

This rulebook applies whenever `request.json -> visualStyle` is set to:
- **`2D Frame-by-Frame Cel Animation (12fps)`**
- **`2D Illustrated Storybook / Motion Comic`**

## 1. Override Real-Image-First Mode
- Follow `ILLUSTRATION_WORKFLOW.md` and `.agents/skills/illustrated-animation/SKILL.md`: establish stable designs and review one acting study before expanding an episode. No new model installation belongs to the default workflow.
- Unlike photographic documentaries, **2D Frame-by-Frame** and **Motion Comic** episodes are **purely illustrated 2D animated works**.
- Do **NOT** search for or mix live photographs unless the prompt explicitly requests archival references.
- Build rich, layered 2D illustrated environments, modular rigged SVG characters (`character-design`, `vector-illustration`, `environment-design`), and expressive frame-stepped motion.

## 2. Core Frame-by-Frame Primitives (`src/components/FrameAnimation.tsx`)
Use the built-in deterministic primitives so every AI Agent produces consistent hand-drawn motion:
1. **`useSteppedFrame(targetFps = 12, durationInFrames)`**:
   - Quantizes the 30 FPS Remotion timeline to **8–12 FPS** (*animating on twos/threes*) for authentic hand-drawn cel timing.
   - Always pass explicit `durationInFrames` when inside `<TransitionSeries.Sequence>`.
2. **`<LineBoilFilter id="boil" intensity={0.45} boilFps={8} />`**:
   - Adds subtle deterministic ink/pencil wobble ("line boil") to SVG `<g filter="url(#boil)">` layers.
3. **`<FrameSequenceSprite frames={[...]} fps={10} mode="loop|ping-pong|hold" />`**:
   - Plays 4–12 hand-drawn cel frames (inline SVG nodes or transparent PNGs in `public/images/<id>/`) for signature cycles: blinking, walking, bird flight, fire/water/smoke, facial expressions.
4. **`<CelShadedStage background="#FAF6EE" paperGrain panelBorder={...} />`**:
   - Provides a warm paper-textured cel stage (and optional comic panel framing for *Motion Comic* style), natively responsive across `16:9`, `9:16`, and `1:1`.

## 3. Visual Craft Standards
- **Identity & acting**: Reuse character paths/rigs and palette between shots. Use purposeful pose, gaze and expression changes. Sync mouth shapes to actual audio or keep the mouth resting.
- **Starters**: `StorybookCharacter`, `StorybookEnvironment` and `IllustrationShowcase` provide working references. Customize silhouettes/settings for the subject.
- **Memory**: Static grain, mild optional local line boil, serial half-resolution previews. Avoid full-frame animated filters; do not install models or use paid APIs by default.
- **Cel-Shading Palette**: Use cohesive 2–3 tone shadow/highlight blocks with crisp ink strokes rather than generic flat geometric shapes or PowerPoint boxes.
- **Layered Depth**: Separate Far Background → Midground → Animated Character/Subject → Foreground props with subtle stepped parallax.
- **No Forbidden On-Screen Text**: Never display episode numbers, `AI Generated`, scene IDs, or debug metadata. Keep Vietnamese/target subtitles clean and inside the `9:16` safe area (`top: 180, bottom: 420, left: 90, right: 180`).
