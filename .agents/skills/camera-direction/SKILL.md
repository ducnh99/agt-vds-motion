---
name: camera-direction
description: >-
  Direct purposeful 2D documentary camera choreography including establishing
  shots, close-ups, wide shots, tracking shots, dolly moves, parallax depth,
  and focus transitions using CinematicCamera.
---

# Camera Direction

## Name
`camera-direction`

## Description
Chỉ đạo chuyển động camera 2D mang tính điện ảnh và có mục đích kể chuyện rõ ràng (establishing shot, close-up, wide shot, tracking shot, dolly-in/out, top-down, parallax, focus transition) thông qua hệ thống `CinematicCamera` trong `src/components/CinematicCamera.tsx`.

## Instructions
1. **Purposeful Movement Only**: Tuyệt đối không đặt chuyển động camera ngẫu nhiên. Mỗi cú máy phải phục vụ một mục tiêu kể chuyện cụ thể:
   - `establishing` / `wide`: Mở ra không gian rộng lớn, đặt bối cảnh.
   - `dolly-in` / `close-up`: Thu hẹp sự chú ý vào chi tiết quan trọng (ví dụ: bề mặt Mặt Trời bùng phát tia sáng).
   - `tracking` / `pan`: Di chuyển song hành cùng vật thể chuyển động (ví dụ: bám theo tia sáng băng qua không gian tới Trái Đất).
   - `dolly-out`: Lùi máy để hé lộ quy mô toàn cảnh gây choáng ngợp.
   - `focus-transition`: Làm mờ nhẹ chuyển tiêu cự khi cắt cảnh hoặc đổi chủ thể.
2. **Avoid Static Frames**: Tránh giữ bố cục hoàn toàn bất động quá 2–3 giây; ngay cả cảnh ổn định cũng nên có chuyển động dolly rất êm (`1.0 → 1.04`) hoặc parallax đa lớp.
3. **Smooth Easing**: Dùng `MOTION_EASINGS.dramatic` hoặc `MOTION_EASINGS.standard` để khởi đầu và kết thúc cú máy mượt mà, không giật cục.

## Workflow
1. Xác định cỡ cảnh (`cameraShot`) và chuyển động (`cameraMovement`) cho từng cảnh trong storyboard.
2. Kết hợp `CinematicCamera` với các lớp `ParallaxLayer` / `SpaceEnvironment` để tạo cảm giác chiều sâu không gian.
3. Đảm bảo hướng chuyển động giữa hai cảnh liên tiếp hỗ trợ mạch kể chuyện (match-motion).

## Input Requirements
- Storyboard với mục tiêu kể chuyện và danh sách chủ thể từng cảnh.

## Output Requirements
- Cấu hình `CinematicCamera` rõ ràng, mượt mà và có chủ đích trong từng scene component.

## Best Practices
- Khi làm cảnh `tracking` (bám theo vật thể bay từ trái sang phải), cho hậu cảnh sao/hành tinh trôi ngược từ phải sang trái với tốc độ khác nhau theo từng lớp độ sâu để tạo cảm giác tốc độ mạnh mẽ.

## Validation Checklist
- [ ] Mỗi cảnh có cỡ cảnh và hướng chuyển động camera mang ý nghĩa kể chuyện.
- [ ] Không có cảnh tĩnh hoàn toàn kéo dài gây nhàm chán.
- [ ] Tốc độ pan/zoom mượt, không gây chóng mặt và không cắt lẹm chủ thể.
- [ ] Sử dụng `CinematicCamera` thống nhất với easing chuẩn của dự án.


## Slow Documentary Camera Motion (Permanent Rule)
- Use gentle, continuous camera motion (`4–6%` max zoom or slow lateral/vertical drift across `5–8s` shots) with smooth easing so motion starts and ends naturally without jerky speed changes.
- Match movement direction across dissolved shots when transitioning within the same environment; never repeat identical camera moves on every shot.
