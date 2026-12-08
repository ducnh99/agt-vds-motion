# VDS Motion 0.0.2

- Fix delayed SSE/detail requests replacing a newly created or newly selected project with an older project. Reset per-project workspace state when switching IDs.
- Add optional multi-image references when creating video requests: PNG/JPEG/WebP, maximum eight images, 10 MB each and 40 MB total. Disk-backed uploads validate format/dimensions before project creation. Images stay under each project's `reference-images/`; request metadata and Agent prompts include local paths. Existing projects without images remain compatible. The Agent must be able to inspect images; this does not install or enable any image-generation model.
- Remember the selected production Agent in localStorage (`vds-motion-agent-provider`). Invalid/unavailable storage falls back safely.
- Stop idle `/api/updates/status` polling. Check version once at startup; push update-state changes with SSE and poll only during active installation/reconnection.
- Include the model-free illustrated-animation starter library, reusable character rig/environment, sample scenes, visual review workflow and optional future model hardware notes.

Reference images, production projects, models and previews are user data and remain excluded from source ZIPs. No model is installed by this release. The optional model document is planning guidance only.
