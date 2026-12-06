---
name: storyboard
description: >-
  Plan visual-first documentary scenes with 18 structured storyboard fields
  (visual metaphor, layered environment, camera shot/move, secondary motion,
  lighting, minimal on-screen text) synchronized to real FFprobe audio duration.
---

# Storyboard

## Name
`storyboard`

## Description
Phân chia kịch bản thành các cảnh phim tài liệu hoạt hình 2D theo định hướng **Visual-First**, mô tả đầy đủ 18 trường cấu trúc điện ảnh và đồng bộ `startFrame` / `durationInFrames` tuyệt đối theo thời lượng giọng đọc thực tế đo từ FFprobe.

## Instructions
1. **Visual-First Before Coding**: Trước khi viết mã scene, phải xác định rõ cách truyền đạt nội dung bằng hình ảnh và chuyển động. Nếu cảnh đã dễ hiểu qua hình ảnh + lời thuyết minh, đặt `onScreenText: []` hoặc chỉ giữ số liệu/nhãn tối thiểu.
2. **Mandatory 18 Storyboard Fields per Scene**:
   - `narrativePurpose`, `visualStorytellingObjective`, `mainSubject`, `environment`, `foreground`, `midground`, `background`, `visualMetaphor`, `cameraShot`, `cameraMovement`, `objectAnimation`, `secondaryAnimation`, `lighting`, `colorPalette`, `onScreenText`, `transition`, `audioTiming`, `requiredAssets`.
3. **Real Audio Duration Sync**: Sau khi chạy `npm run generate:narration`, lấy `startFrame` và `durationInFrames` thực tế từ FFprobe làm nguồn chân lý cho mọi `<Sequence>` và animation trong scene.

## Workflow
1. Phối hợp `visual-storytelling` và `cinematic-composition` để phác thảo từng cảnh với đủ 18 trường.
2. Lưu vào `Episode.storyboard` và `Episode.scenes`.
3. Chạy `npm run generate:narration` để đồng bộ khung hình theo audio thực tế.

## Input Requirements
- Kịch bản phân đoạn từ `script-writing` và ý tưởng thị giác từ `visual-storytelling`.

## Output Requirements
- Mảng `Episode.storyboard` đầy đủ 18 trường và `Episode.scenes` đồng bộ khung hình.

## Best Practices
- Luân phiên cỡ cảnh (`establishing` → `close-up` → `tracking` → `wide`) để giữ nhịp điệu điện ảnh.

## Validation Checklist
- [ ] Đủ 18 trường storyboard cho mỗi cảnh.
- [ ] `onScreenText` tối giản (chỉ số liệu/nhãn/từ khóa ngắn khi cần thiết).
- [ ] `startFrame` và `durationInFrames` đồng bộ với audio FFprobe thực tế.
- [ ] Không lặp lại bố cục tĩnh giữa các cảnh liên tiếp.


## Slow Cinematic Storyboarding & Shot Duration Management (Permanent Rule)
- Structure 90-second documentaries into **7–9 cohesive scenes** (`10–15s` each) composed of **12–18 curated shots** (`5–8s` per shot, with `8–12s+` allowed for iconic landscapes; avoid shots under `4s` or consecutive short cuts).
- Merge closely related topics into unified scenes with clear **Visual Continuity** (wide → medium → detail) instead of fragmenting into 15+ micro-scenes.
- Specify smooth documentary transitions (`cross-dissolve` `0.8–1.2s`, `soft-dissolve` `0.8–1.5s`, `fade` `0.5–1.0s`, or motivated `match-cut`) and account precisely for transition frame overlap so the rendered timeline matches target duration.
- Keep all internal production notes, image descriptions, and AI/asset metadata strictly inside `storyboard.md`, `episode.json`, and `asset-manifest.json` — never render them on screen.


## Hybrid Scene Types & Animation Coverage (Permanent Rule)
- Classify every scene in `Episode JSON` using `sceneType`: `REAL_MEDIA`, `HYBRID`, `ANIMATED_EXPLANATION`, or `IMMERSIVE_3D`, and document `explanatoryAnimation` metadata (category, component, durationSec, description).
- Target a balanced documentary mix (~45% Real Media, ~30% Hybrid, ~25% Animated Explanation, flexible by topic). Simple zoom/pan/fade/dissolve does NOT count as explanatory animation.
- Synchronize animation phases with narration milestones so explanations unfold together with spoken words.
