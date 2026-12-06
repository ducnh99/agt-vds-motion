---
name: visual-storytelling
description: >-
  Transform educational narration into visual-first animated documentary
  storytelling (85% visuals/animation, 10% metrics/labels, 5% minimal titles),
  replacing text-heavy presentation slides with expressive visual metaphors.
---

# Visual Storytelling

## Name
`visual-storytelling`

## Description
Chuyển hóa kịch bản giáo dục thành ngôn ngữ kể chuyện bằng hình ảnh theo chuẩn phim tài liệu hoạt hình (Animated Educational Documentary), áp dụng triệt để nguyên tắc **Visual-First (85% hình ảnh & hoạt ảnh / 10% số liệu & nhãn / 5% tiêu đề tối giản)** thay cho kiểu slide thuyết trình nhiều chữ.

## Instructions
1. **Show, Don't Type**: Nếu lời thuyết minh đang nói về Mặt Trời, tia sáng, đại dương, núi lửa hay một thành phố cổ đại, hãy **minh họa trực tiếp vật thể và hiện tượng đó** thay vì viết lại câu nói thành chữ trên màn hình.
2. **Strict Anti-Slide Rules**:
   - Tuyệt đối không hiển thị đoạn văn dài hoặc toàn bộ lời thuyết minh thành văn bản đồ họa.
   - Không dùng danh sách bullet points hoặc lặp lại nhiều card UI giống PowerPoint.
   - Không dùng màn hình chỉ có nền phẳng + tiêu đề lớn cho các cảnh giải thích nội dung.
3. **Visual Metaphor First**: Với khái niệm trừu tượng (tốc độ ánh sáng, thời gian vũ trụ, áp suất, tiến hóa), luôn nghĩ ra một **ẩn dụ thị giác** (visual metaphor) cụ thể: tia photon băng qua không gian, Trái Đất chuyển từ tối sang sáng khi ánh sáng chạm tới, đồng hồ quỹ đạo quét góc 8 phút 20 giây.
4. **Permitted On-Screen Text Only**: Chỉ cho phép văn bản khi thực sự cần neo thông tin: tên nhân vật/địa danh, mốc thời gian, số liệu + đơn vị đo (`149,6 triệu km`, `8 phút 20 giây`), từ khóa ngắn, và chú thích khoa học/tỷ lệ bắt buộc.
5. **Visual Continuity**: Thiết kế mối nối hình ảnh giữa hai cảnh liên tiếp (ví dụ: tia sáng rời bề mặt Mặt Trời ở Cảnh 2 -> camera bay theo chính tia sáng đó ở Cảnh 3 -> tia sáng chiếu lên Trái Đất ở Cảnh 4).

## Workflow
1. Đọc từng câu lời thuyết minh từ `script-writing`.
2. Gạch bỏ ý định đưa câu văn đó lên màn hình; thay vào đó, trả lời câu hỏi: *"Khán giả cần NHÌN THẤY điều gì xảy ra để hiểu ý này ngay cả khi tắt tiếng?"*
3. Xác định `narrativePurpose`, `visualStorytellingObjective` và `visualMetaphor` cho từng cảnh.
4. Kiểm tra mật độ chữ: chỉ giữ lại số liệu/nhãn tối thiểu.

## Input Requirements
- Kịch bản tiếng Việt từ `script-writing` và dữ liệu kiểm chứng từ `content-research`.

## Output Requirements
- Bản thiết kế kể chuyện thị giác cho từng cảnh (narrative purpose, visual objective, visual metaphor, minimal on-screen text).

## Best Practices
- Để hình ảnh "thở": không nhồi nhét mọi thông số cùng lúc; hé lộ từng lớp hình ảnh đúng nhịp lời kể.
- Tham khảo nhịp kể chuyện giàu cảm xúc của các phim tài liệu hoạt hình hiện đại (không sao chép nhân vật hay nhận diện thương hiệu).

## Validation Checklist
- [ ] Có thể hiểu nội dung chính của cảnh chỉ qua hình ảnh và hoạt ảnh.
- [ ] Không có đoạn văn dài, không có bullet points, không mang cảm giác slide PowerPoint.
- [ ] Tỷ lệ chú ý thị giác bám sát định hướng 85% hình ảnh / 10% số liệu-nhãn / 5% tiêu đề.
- [ ] Có mạch nối thị giác (visual continuity) giữa các cảnh liên tiếp.


## Slow Cinematic Pacing, Visual Continuity & Clean Documentary Frame (Permanent Rule)
- **Slow Cinematic Pacing & Viewer Comfort**: Default to `pacing.mode = "slow"` for nature & geography documentaries. Give viewers unhurried time to absorb real landscapes: aim for **5–8 seconds per shot** (and **8–12s+** for extraordinary vistas), avoiding shots shorter than 4 seconds and never cutting on an artificial fixed fast timer.
- **Visual Continuity & Story-Driven Editing**: Group related visuals into cohesive **7–9 scenes** (`10–15s` each) that progress naturally (e.g., wide establishing vista → medium angle → close-up detail) with harmonious lighting and color rather than jumping abruptly between unrelated subjects.
- **No AI Notes or Production Metadata On-Screen**: NEVER render `AI Generated`, `AI Illustration`, `Minh họa AI`, `Scene 01`, prompts, file names, or JSON/Storyboard metadata onto video frames. Permitted on-screen text is strictly limited to Vietnamese subtitles, essential place/species names, key verified metrics, and license-mandated attributions.


## Hybrid Animated Documentary & No Episode Number (Permanent Rule)
- **Intelligent Visual Planning**: For every narration segment, decide whether `REAL_MEDIA`, `HYBRID` (real photo + explanatory overlay), `ANIMATED_EXPLANATION` (geographic/geological/biological/environmental), or `IMMERSIVE_3D` communicates the concept best. Never default to static photo slideshows when an animation explains a mechanism, geography, or timeline better.
- **No Episode Numbers On-Screen**: NEVER display `Episode 01`, `EP.02`, `Tập 1`, `Tập 2`, or `Phần 2` in opening titles or frames. Start directly with captivating visuals and hook narration.
