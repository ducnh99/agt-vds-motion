---
name: video-review
description: >-
  Perform comprehensive QA on educational videos before and after render:
  verify factual accuracy, layout, animation, subtitles, real audio sync,
  loudness (-16 LUFS / -1 dBTP), blank frames, and final MP4 stream quality.
---

# Video Review

## Name
`video-review`

## Description
Kiểm tra chất lượng toàn diện (QA) trước và sau khi render video: kiểm chứng nội dung, bố cục thị giác, chuyển động, phụ đề, đồng bộ giọng đọc thực tế, âm lượng (`-16 LUFS`, true peak `<= -1 dBTP`), phát hiện frame trống/tràn khung và xác minh thông số file MP4 đầu ra.

## Instructions
1. **Static & Schema Checks**: Chạy `npm run typecheck`, `npm run lint`, `npm run test` và `npm run validate:episodes`.
2. **Audio & Loudness Verification**:
   - Chạy `npm run audio:check -- output/<video>.mp4` để kiểm tra:
     - Có stream audio (`aac`, `48000 Hz`).
     - Thời lượng video khớp với tổng thời lượng timeline đã đồng bộ từ audio thực tế.
     - Integrated loudness khoảng `-16 LUFS` (±2 LU) và true peak `<= -1 dBTP`.
3. **Visual Quality Gate (`visual-quality-review`)**: Phối hợp chặt chẽ với skill `visual-quality-review` — trích xuất ít nhất 1 frame đại diện cho **mỗi cảnh** vào `output/review/` và kiểm tra trực tiếp: không giống slide PowerPoint, mật độ chữ tối thiểu (85/10/5), minh họa giàu chi tiết, có chiều sâu môi trường và không có frame trống/tràn khung.
4. **Scientific & Subtitle Audit**: Đối chiếu chú thích tỷ lệ, nguồn tham khảo và độ khớp của phụ đề tùy chọn (`subtitleMode`) cũng như file `.srt` rời.

## Workflow
1. Chạy bộ kiểm tra tĩnh & schema.
2. Render MP4 bằng `npm run render:episode -- episodes/<file>.json`.
3. Kiểm tra video stream (`ffprobe`) và audio loudness (`npm run audio:check`).
4. Trích xuất và xem trực tiếp các frame đại diện trong `output/review/`.
5. Nếu phát hiện lỗi, sửa trực tiếp và kiểm tra lại trước khi báo hoàn thành.

## Input Requirements
- File `episodes/<id>.json` và file MP4 đã render trong `output/`.

## Output Requirements
- Báo cáo kiểm định gồm kết quả typecheck/lint/test/validate, thông số video/audio/loudness và kết quả kiểm tra hình ảnh trực quan.

## Best Practices
- Luôn kiểm tra âm lượng trên file MP4 thành phẩm cuối cùng chứ không chỉ trên từng clip lẻ.

## Validation Checklist
- [ ] `typecheck`, `lint`, `test`, `validate:episodes` đều pass.
- [ ] Video MP4 đúng độ phân giải, FPS, codec H.264 + AAC và đúng thời lượng thực tế.
- [ ] Âm lượng đạt chuẩn khoảng `-16 LUFS`, true peak `<= -1 dBTP`.
- [ ] Không có frame trống, không có phần tử vượt khung hình hoặc che phụ đề.
- [ ] Giọng đọc, phụ đề và animation khớp nhịp với nhau.


## Final Documentary Audit Checklist (Permanent Rule)
- Verify actual FFprobe duration, stream codecs (`h264`, `aac 48 kHz`), loudness (`~ -16 LUFS`, true peak `<= -1 dBTP`), and zero blank/corrupted frames.
- Run `npm run pacing:check` to verify **Slow Cinematic Pacing** (7–9 scenes, 12–18 curated shots, average shot duration `5–8s`, minimum shot duration `>= 4s`, smooth transition durations `0.8–1.5s`, zero rapid-cut clusters).
- Inspect transition-midpoint frames and a low-resolution pacing preview before final Full HD render to confirm smooth dissolves, natural camera motion, uninterrupted subtitles across scene boundaries, continuous audio without abrupt cuts, and zero unwanted AI/production text anywhere in the rendered MP4.


## Animation Coverage & Hybrid Documentary Verification (Permanent Rule)
- Run `npm run pacing:check <episode.json> --animation-report=<out.md>` to audit `REAL_MEDIA`, `HYBRID`, and `ANIMATED_EXPLANATION` coverage, verifying that simple zoom/pan/dissolve is NOT counted as explanatory animation, and confirm zero episode numbers or forbidden metadata appear anywhere in the rendered MP4.
