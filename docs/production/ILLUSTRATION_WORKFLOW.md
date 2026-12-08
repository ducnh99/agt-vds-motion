# Illustrated 2D production: local code, no new models

Applies to `2D Frame-by-Frame Cel Animation (12fps)` and `2D Illustrated Storybook / Motion Comic`. Real-media documentaries retain their existing rules. Illustrated projects do not need photographic asset ratios.

## Establish a design before full production

Under the active project folder, after acquiring its lock:

1. Save `art-direction.json`: style, palette, line treatment, lighting and framing. Adapt `examples/illustration/art-direction.json`.
2. Save `character-library.json`: stable IDs, identity invariants, source assets/component, joints, poses/expressions and mouth controls. Adapt `examples/illustration/character-library.json`.
3. Render `previews/character-sheet.png`: rest, gesture and expressive poses, plus inspect a face close-up. Reject anatomy drift, disconnected hands and unnatural joints.
4. Build one 10–15 second acting study. Inspect start/middle/end frames in requested aspect ratios and watch actual movement in Studio before extending the whole episode. Record decisions and remaining issues in the handover.

These are production artifacts, not required additions to EpisodeSchema, and never on-screen production labels. Preserve valid designs during feedback revisions.

## Working library

- `StorybookCharacter`: layered SVG explorer with `pose` (rest/point/welcome), `gesture` (0..1 pose blend), `expression`, `gaze`, explicit `mouth`, palette, mirror and `motionMode` (smooth/cel). Arm lengths are constrained by a two-bone solver. Blend gestures instead of swapping extended poses abruptly. Face and joint geometry remain programmatic, not individual freehand Studio controls.
- `StorybookEnvironment`: native-aspect scenery with separate background and foreground so actors can sit between them. It is a stylized forest, not verified geography. Adapt settings and character silhouettes to the actual subject; do not reuse this explorer/forest indiscriminately.
- `IllustrationShowcase`: under `Illustration-Library` in Remotion: `StorybookActingLandscape`, `StorybookActingPortrait`, `StorybookActingSquare`, `CelActingLandscape`, plus the still `CharacterDesignSheet`. Change `motionMode` in composition props to compare. Main layers are separately named Studio elements. These are silent acting samples, not finished episodes.

## Quality decisions

| Area | Check |
| --- | --- |
| Identity | Same proportions, face, hair, outfit, palette and handedness across shots. |
| Drawing | Clear silhouettes, intentional contours, coherent shading and readable hands/eyes. More gradients alone cannot fix a weak silhouette. |
| Acting | Held starting pose, anticipation, readable gesture, settle; environmental motion is secondary. |
| Voice | Keep mouth resting unless shapes follow actual audio. Never call unsynchronized mouth flapping lip sync. |
| Timing | Smooth camera with optional stepped acting. 12fps acting on 30fps output has uneven holds; use 24fps/12fps for exact two-frame holds. |
| Formats | Reposition/scale subjects for each native ratio; captions and science labels remain inside social safe areas. |
| Texture | Static subtle grain; small optional local line boil. Avoid animated full-frame turbulence. |

Use `character-design`, `vector-illustration`, `environment-design`, `motion-design`, `cinematic-composition` and `visual-quality-review` as appropriate. Reusing a character rig is expected; duplicating whole scene artwork is not scene diversity. Existing prohibitions on episode numbers/debug metadata remain in force.

## Memory and preview

Run `npm run preview:illustration`. It bundles once and renders half-resolution stills serially with concurrency 1, including a character sheet and start/middle/end frames. Open `output/illustration-review/contact-sheet.html` for the overview. Open Studio for motion QA. No models or new runtime packages are needed.

For a narrated episode, preserve the existing real-audio/FFprobe/subtitle pipeline. This sample does not create narration or pretend to certify audio sync. Prefer native SVG to large raster textures and complex full-frame filters.

For optional future models/hardware, see `docs/OPTIONAL_IMAGE_MODELS.md`. No such provider is enabled by this upgrade.
