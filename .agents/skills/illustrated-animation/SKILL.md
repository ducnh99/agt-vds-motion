---
name: illustrated-animation
description: Build or improve illustrated Motion Comic and 2D cel scenes in VDS without installing image models. Use for character consistency, rigged acting, layered illustration and visual sample reviews; excludes photographic documentary scenes.
---

# Illustrated animation without local models

Read `docs/production/ILLUSTRATION_WORKFLOW.md` for production artifacts, quality criteria and starter examples. This applies only to the two illustrated styles; photographic documentaries keep Real Image First.

## Design before multiplying scenes

- Inspect references or existing frames. Record silhouette, proportions, outfit, palette, light and line treatment in `art-direction.json` and a stable character inventory in `character-library.json` inside the active project. Preserve valid designs during revisions.
- Render a sheet of the same actor in rest, gesture and expressive poses. Keep one character ID and SVG design across shots; move joints/face controls rather than regenerate anatomy each frame.
- Review one 10–15 second acting study and start/middle/end stills in requested aspect ratios. Fix awkward hands, disconnected joints, eye placement, contact shadows and background contrast before extending the episode. Record issues and visual decisions in the handover.

## Working code

- `src/components/illustration/StorybookCharacter.tsx`: original explorer with arm IK, gaze, blink, expression, explicit mouth shapes and palette. Reuse the mechanism; customize anatomy, silhouette and costume for each role. Do not use the explorer for every subject.
- `src/components/illustration/StorybookEnvironment.tsx`: responsive authored scenery with foreground/background separation. It is a stylized forest, not verified geography.
- `src/animations/character-motion.ts`: frame-derived acting time, eased gestures, bounded arm geometry.
- `src/compositions/IllustrationShowcase.tsx`: silent 12-second reference with smooth and stepped modes, plus a QA character sheet. It is not a narrated episode.

## Acting and memory

Each action needs a held starting pose, anticipation, readable gesture and settle. Avoid perpetual whole-body oscillation. In cel mode quantize acting, not narration/camera. At 30fps, 12fps acting alternates frame holds; use 24fps output for exact two-frame holds.

Mouth shapes must follow actual audio boundaries or remain at rest. Do not call sinusoidal mouth movement lip sync. Use line boil sparingly; a static paper texture is usually sufficient.

Prefer authored SVG or existing user-provided illustrations. Do not install model weights, add paid API calls or runtime packages to finish this workflow. Start previews at scale 0.5 with concurrency 1, one at a time. Avoid large raster textures and full-frame animated filters.

Follow normal locks and handover rules. Unreviewed imagery is pending, never approved. Reusing an actor across scenes is expected; duplicating complete scene artwork is not shot diversity.
