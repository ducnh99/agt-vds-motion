---
name: motion-design
description: >-
  Design expressive, deterministic 2D documentary animation with secondary
  motion, anticipation, overshoot, organic movement, environmental motion,
  particle systems, light rays, and visual continuity in Remotion.
---

# Motion Design

## Name
`motion-design`

## Description
Thiết kế chuyển động hoạt hình 2D giàu sức sống cho phim tài liệu giáo dục: chuyển động thứ cấp (secondary motion), dự báo (anticipation), quá đà có kiểm soát (overshoot), chuyển động hữu cơ (organic movement), hoạt ảnh môi trường, ánh sáng, bóng đổ, đường path và chuyển cảnh liền mạch — vượt xa fade/scale đơn giản.

> **Phân tách trách nhiệm**: Chuyển động camera thuộc `camera-direction`; quy chuẩn API Remotion thuộc Official Remotion Skills.

## Instructions
1. **Beyond Basic Fade & Scale**: Không chỉ làm fade-in/fade-out hay scale đơn điệu. Mỗi cảnh phải có:
   - **Primary animation**: Chuyển động chính minh họa trực tiếp nội dung (tia sáng bay, Trái Đất chuyển từ tối sang sáng, đồng hồ quỹ đạo quét).
   - **Secondary & Environmental motion**: Tai lửa plasma dao động, mây trôi, bụi vũ trụ, ánh sáng nhấp nháy, đổ bóng động.
2. **Use Advanced Motion Utilities**: Sử dụng `src/animations/presets.ts` và `src/animations/advanced.ts` (`organicFloat`, `organicPulse`, `anticipateAndMove`, `pathDrawProgress`, `lightSweepIntensity`).
3. **Strict Determinism**: 100% tính theo `frame` và `fps`; không dùng CSS `@keyframes`, `transition`, timer hay `Math.random()` không seed.
4. **Visual Continuity**: Chuyển động phải giải thích được nội dung và dẫn dắt mắt người xem mượt mà sang cảnh tiếp theo.

## Workflow
1. Đọc `objectAnimation` và `secondaryAnimation` từ storyboard.
2. Lập trình chuyển động chính bám theo nhịp audio thực tế (`useVideoConfig().durationInFrames`).
3. Bổ sung chuyển động phụ/môi trường với biên độ tinh tế để khung hình luôn sống động.

## Input Requirements
- Storyboard đã đồng bộ thời lượng và các illustration/environment components.

## Output Requirements
- Scene components có animation giàu sức biểu đạt, mượt mà và hoàn toàn deterministic.

## Best Practices
- Giữ chuyển động phụ ở tần số chậm và biên độ nhỏ hơn chuyển động chính để không gây rối mắt.

## Validation Checklist
- [ ] Có cả primary animation (giải thích nội dung) và secondary/environmental motion.
- [ ] 100% deterministic theo `frame`.
- [ ] Không dùng CSS animation hoặc `Math.random()` không seed.
- [ ] Chuyển cảnh mượt và giữ mạch liên kết thị giác giữa các cảnh.


## Slow Cinematic Camera & Smooth Transitions (Permanent Rule)
- **Continuous Gentle Camera Movement**: Keep camera motion inside each 5–8s shot smooth, subtle, and continuous (`4–6%` max gentle push-in/pull-out or slow lateral/vertical drift with smooth easing — never abrupt acceleration, sudden stops, or repetitive identical zooms). Match movement direction and tonal brightness across adjacent shots.
- **Smooth Documentary Transitions**: Use `@remotion/transitions` `TransitionSeries` with **Cross Dissolve (`0.8–1.2s`)**, **Soft Dissolve (`0.8–1.5s`)**, **Fade (`0.5–1.0s`)**, or motivated **Match Cut / Motion-matched Transition**. Never use flash, glitch, spin, whip-pan, or rapid hard-cut montages.
- **Exact Overlap Math**: Account for every `TransitionSeries.Transition` overlap duration so the final composition length matches the exact synced timeline.
- Support natural audio continuity (J-cut / L-cut overlap across dissolves) so viewers experience an unhurried documentary flow.


## Deterministic Explanatory Animations (Permanent Rule)
- Build reusable, frame-deterministic explanatory animation components in `src/components/hybrid/` (3D Orthographic Globe zoom, tectonic rifting, biological fog-harvesting/water-storage overlays, geological karst cross-sections, environmental wind/sand/current streamlines).
- Never count simple photo zoom/pan/dissolve as explanatory animation; every explanatory overlay must align accurately to the underlying real photograph or geographic data.
