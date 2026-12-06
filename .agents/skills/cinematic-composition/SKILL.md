---
name: cinematic-composition
description: >-
  Compose layered 2D documentary frames with strong visual hierarchy, focal
  points, depth separation (far background, midground, subject, foreground),
  lighting contrast, and uncluttered negative space.
---

# Cinematic Composition

## Name
`cinematic-composition`

## Description
Xây dựng bố cục khung hình điện ảnh cho phim tài liệu hoạt hình 2D với chiều sâu nhiều lớp, điểm nhấn thị giác rõ ràng (focal point), tương phản ánh sáng chủ đích và khoảng không âm (negative space) cân đối.

## Instructions
1. **Multi-Layer Depth**: Mọi khung hình nên tổ chức rõ các lớp chiều sâu: `Far Background` → `Background` → `Midground` → `Main Subject` → `Foreground` → `Atmospheric & Lighting`.
2. **Rule of Thirds & Golden Focal Points**: Không đặt mọi thứ căn giữa đơn điệu ở tất cả các cảnh. Luân phiên bố cục: lệch trái/phải (1/3), đường chéo dẫn mắt (leading lines), góc nhìn cận cảnh mép khung hình (edge framing) và góc nhìn rộng toàn cảnh.
3. **Value & Lighting Hierarchy**: Chủ thể chính phải nổi bật nhờ độ tương phản sáng-tối (rim lighting, glow, shadow) so với nền trầm hơn; tránh nền và chủ thể cùng độ sáng gây phẳng hình.
4. **Scene Variety**: Không lặp lại cùng một bố cục khung hình ở hai cảnh liên tiếp (ví dụ: sau cảnh toàn cảnh rộng hãy cắt sang cận cảnh hoặc tracking shot).
5. **Subtitle-Safe Framing**: Giữ vùng dưới cùng thoáng đãng cho phụ đề tối giản (nếu bật) mà không cắt vào điểm nhấn chính.

## Workflow
1. Xác định điểm nhấn chính (`mainSubject`) và hướng mắt người xem trong từng cảnh.
2. Phân bổ các lớp tiền cảnh, trung cảnh, hậu cảnh để tạo chiều sâu.
3. Chọn nguồn sáng chính (key light) và hướng đổ bóng nhất quán trong cảnh.
4. Kiểm tra đa dạng bố cục giữa các cảnh liền kề.

## Input Requirements
- Mục tiêu kể chuyện thị giác từ `visual-storytelling`.
- Aspect ratio (`1920x1080`, `1080x1920`, `1080x1080`).

## Output Requirements
- Đặc tả bố cục lớp (`foreground`, `midground`, `background`, `lighting`, `colorPalette`) cho từng cảnh trong storyboard.

## Best Practices
- Sử dụng vật thể tiền cảnh mờ nhẹ hoặc hạt bụi ánh sáng trôi nhanh hơn trung cảnh để tăng cảm giác không gian 3 chiều trong đồ họa 2D.

## Validation Checklist
- [ ] Khung hình có ít nhất 3 lớp chiều sâu rõ rệt.
- [ ] Điểm nhấn chính rõ ràng ngay trong 0.5 giây đầu nhìn vào khung hình.
- [ ] Bố cục biến hóa giữa các cảnh, không đơn điệu.
- [ ] Không có yếu tố quan trọng bị cắt mép hoặc đè lên vùng phụ đề.


## Natural Realism & Zero Clutter (Permanent Rule)
- Preserve natural colors, textures, and geological authenticity of real locations — apply subtle, consistent color grading without over-processing real nature photography into artificial fantasy visuals.
- Never stretch aspect ratios or crop off primary subjects.
- Keep frames completely free of technical labels, AI badges, scene numbers, or internal metadata.


## Visual Continuity Across Adjacent Shots (Permanent Rule)
- Match tonal brightness, color harmony, and horizon/focal-point placement across adjacent shots so dissolves feel organic and calm.
- Progress intentionally from wide establishing vistas to medium framing and close-up details within each scene.


## Native Portrait 9:16 & Social Media Safe Area (Permanent Rule)
- Never crop a rendered 16:9 MP4 to create 9:16 vertical videos; always re-render natively from responsive Remotion compositions (`useResponsiveLayout()`) with per-scene `objectPosition` focal points, portrait-adapted explanatory animations, and TikTok/Shorts/Reels safe area (`top: 180px, bottom: 420px, left: 90px, right: 180px`).
- Verify safe-area compliance via `<SocialSafeAreaGuide />` during preview QA, and ensure the guide is strictly disabled (`showSafeAreaGuide: false`) in final MP4 renders.
