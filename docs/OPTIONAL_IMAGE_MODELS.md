# Optional image models: planning only

This upgrade installs no models, ComfyUI, Python packages or GPU runtime. The SVG illustration library works with the current Remotion stack. Generative image models are an optional later source of artwork, not replacements for rigging, shot direction or visual QA.

## Candidate workflow

Qwen-Image-Edit-2511 with ComfyUI is a candidate for editing a reference character into additional poses, alternate costumes or compositions. Preserve an approved reference sheet; inspect face, proportions and clothes after every edit. Never assume identity consistency is perfect. Use the model to generate/select still assets, then animate separate layers or rigs deterministically in Remotion. Independently generating every video frame will not guarantee stable animation.

Official ComfyUI workflow: https://docs.comfy.org/tutorials/image/qwen/qwen-image-edit-2511

The workflow needs a diffusion model, text encoder and VAE; optional Lightning LoRA changes sampling speed. Comfy's model repository lists the 2511 FP8 mixed diffusion checkpoint at about **20.5 GB**, BF16 at **40.9 GB**. Those are disk sizes of one component, **not total VRAM requirements**. Text encoding, activations, VAE, resolution, reference count and offloading add to resource requirements.

Model files: https://huggingface.co/Comfy-Org/Qwen-Image-Edit/tree/main/split_files/diffusion_models

## Practical planning estimates, not official guaranteed minima

| Use | GPU VRAM | System RAM | Free SSD | Qualification |
| --- | --- | --- | --- | --- |
| Current SVG/Remotion workflow | No new ML GPU requirement | Existing app environment | Previews/source only | Use serial half-size previews; actual RAM depends on scene complexity and other apps. |
| Quantized experimentation | 12–16 GB | Prefer 32 GB or more | 60–100 GB | Community Q4/GGUF or similar workflows, CPU offload, one image at a time. Slower and requires compatibility checks; no guarantee all 1024px/multi-reference jobs fit. |
| FP8 workflow with headroom | 24–32 GB | Prefer 64 GB | 100 GB or more | A more useful target for regular editing; still may offload encoder/model components. 24 GB is not a promise of fully resident inference. |
| BF16 experimentation | 48 GB or more | 64–128 GB | 150 GB or more | Full model is substantially heavier; workflow-dependent offload may still be needed. |

These are engineering budget recommendations based on component sizes and memory headroom, not benchmarks on this user's machine. Do not buy hardware solely on this table: validate the exact checkpoint, ComfyUI/PyTorch version, resolution and multi-reference workflow first. Start with a modern CUDA-capable NVIDIA GPU if selecting a dedicated machine; check current supported hardware/backends before purchase. CPU-only is technically possible in ComfyUI but is a poor practical target for this image-editing workload, particularly when RAM is already limited.

System compatibility: https://docs.comfy.org/installation/system_requirements

## Integration when explicitly requested later

1. Use a separate ComfyUI environment; do not modify `.venv-vieneu`.
2. Choose one checkpoint/precision plus its encoder and VAE; do not download the entire model repository.
3. Run one small reference edit and measure actual peak RAM/VRAM/time before larger jobs.
4. Add a real `ComfyUIProvider` implementation with queue, progress, cancellation, timeout and local output paths. The existing class in `src/utils/image-generation.ts` is still a disabled stub.
5. Store only generated/imported assets and provenance in projects. Model weights remain outside source releases; no implicit paid API fallback.
6. Run generation, unload it, then TTS/render sequentially when memory is tight.

A separate GPU workstation could also create the images and transfer approved assets to the VDS machine. The existing Ubuntu release server's GPU capability has not been established; Node/PM2/Nginx installation does not imply it can run these models.

Sources checked 2026-12-08. No performance measurements or hardware inspection were performed for model inference in this task.
