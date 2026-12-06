# Animation & Motion Rules

1. **100% Deterministic Timing**:
   - Compute every animation strictly from `useCurrentFrame()` and `useVideoConfig()`. Never use `Math.random()`, `Date.now()`, or CSS transitions/keyframes that desync during frame-by-frame Remotion rendering.
2. **`TransitionSeries.Sequence` Duration Rule**:
   - Inside `<TransitionSeries.Sequence>`, `useVideoConfig().durationInFrames` returns the **total composition duration**, not the individual sequence duration.
   - Always pass an explicit `durationInFrames={sequenceDuration}` prop into every scene and hybrid animation component.
3. **Explanatory Animations Over Zoom/Pan**:
   - Camera zoom, pan, fade, and dissolve do **not** count as explanatory animations.
   - Reuse and extend responsive components in `src/components/hybrid/`: `AnimatedGlobeZoom`, `TectonicIsolationAnimation`, `BiologicalFogHarvestOverlay`, `WaterStorageCutawayOverlay`, `KarstCrossSectionOverlay`, `MonsoonWindSandOverlay`, `EvaporationMineralBasin`, `MicroscopicPigmentOverlay`, `MineralCrystallizationOverlay`, `FlamingoEcosystemOverlay`.
4. **Responsive Coordinates**:
   - Every new animation component must call `useResponsiveLayout()` and adapt coordinates cleanly across `landscape` (`1920×1080`), `portrait` (`1080×1920`), and `square` (`1080×1080`) while respecting `safeArea`.
5. **Scale Transparency**:
   - When scientific or astronomical diagrams are not drawn to true scale, include a subtle, accurate Vietnamese scale note.
