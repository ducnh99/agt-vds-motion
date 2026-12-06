---
name: realistic-art-direction
description: >-
  Direct Cinematic Semi-Realistic Documentary visuals using detailed imagery,
  realistic textures, natural lighting, atmospheric depth, and 2.5D multi-layer
  compositing instead of simple geometric shapes or flat vector cartoons.
---

# Realistic Art Direction

## Name
`realistic-art-direction`

## Description
Định hướng mỹ thuật mặc định cho toàn dự án theo chuẩn **Cinematic Educational Documentary & Semi-Realistic Illustration**: hình ảnh chân thực, giàu chi tiết bề mặt, ánh sáng tự nhiên, chiều sâu khí quyển và hoạt ảnh 2.5D điện ảnh.

## Instructions
1. **No Simple Geometric Shapes as Primary Subjects**:
   - Không dùng hình tròn màu xanh thay Trái Đất, hình tròn vàng thay Mặt Trời, hình tam giác thay núi, hình chữ nhật thay công trình lịch sử hay stick figure/icon thay con người & động vật.
   - Không chỉ thêm gradient/glow lên hình khối cũ rồi coi đó là nâng cấp hình ảnh.
2. **Image-First + Cinematic 2.5D**:
   - Ưu tiên dùng hình ảnh thực tế (NASA/Wikimedia) hoặc minh họa AI bán hiện thực (`AntigravityImageProvider` / `buildCinematicImagePrompt`) làm nền & chủ thể chính.
   - Kết hợp với lớp ánh sáng động, bụi khí quyển, đường dẫn khoa học mảnh và `CinematicCamera` để tạo chiều sâu 2.5D sống động — không biến video thành slideshow ảnh tĩnh zoom đơn điệu.
3. **Permitted Vector Overlays**: SVG/hình khối mảnh chỉ dùng cho sơ đồ khoa học, quỹ đạo, đường chỉ dẫn (`DocumentaryLabel`), biểu đồ và ký hiệu giải thích kiến thức.

## Workflow
1. Chọn nguồn ảnh thật hoặc sinh prompt 20 trường qua `buildCinematicImagePrompt()`.
2. Tạo/tải ảnh độ phân giải cao không chứa chữ (`no text, no watermark`).
3. Dựng scene 2.5D với `CinematicScene25D` kết hợp ánh sáng, hạt khí quyển và camera có chủ đích.

## Input Requirements
- Storyboard 24 trường của tập phim.

## Output Requirements
- Keyframe preview đạt chuẩn phim tài liệu bán hiện thực, vượt qua `visual-quality-review`.

## Validation Checklist
- [ ] Không dùng hình khối đơn giản làm chủ thể chính khi đã có ảnh chân thực/AI chi tiết hơn.
- [ ] Bề mặt có chất liệu (texture), ánh sáng tự nhiên và chiều sâu khí quyển.
- [ ] Giữ nhất quán tông màu và ánh sáng giữa các cảnh liên tiếp.
