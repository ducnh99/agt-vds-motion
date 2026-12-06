---
name: visual-quality-review
description: >-
  Audit representative frames of every scene before final render against
  animated educational documentary standards (Visual-First 85/10/5, illustration
  richness, composition, lighting, camera, and zero PowerPoint-slide look).
---

# Visual Quality Review

## Name
`visual-quality-review`

## Description
Đánh giá khắt khe chất lượng mỹ thuật và kể chuyện thị giác trên các frame đại diện của từng cảnh **trước khi chấp nhận bản render cuối cùng**, đảm bảo video đạt chuẩn phim tài liệu hoạt hình giáo dục chuyên nghiệp thay vì slide thuyết trình.

## Instructions
1. **Inspect Every Scene Visually**: Render hoặc trích xuất ít nhất 1 frame đại diện cho **mỗi cảnh** (cộng thêm frame cao trào chuyển động) và trực tiếp xem từng ảnh.
2. **Mandatory Critical Questions (Bắt buộc tự chất vấn cho từng cảnh)**:
   - Cảnh này có giống slide thuyết trình PowerPoint không?
   - Có quá nhiều chữ hoặc hộp UI card che mất hình minh họa không?
   - Hình minh họa đã đủ chi tiết (nhiều lớp, ánh sáng, bóng đổ, bề mặt, môi trường) chưa?
   - Có đoạn chữ nào có thể thay thế bằng hình minh họa hoặc hoạt ảnh không?
   - Bố cục có quá đơn sơ, trống trải hoặc lặp lại cảnh trước không?
   - Animation và chuyển động camera có thực sự giúp người xem hiểu nội dung không?
   - Cảnh này đã đạt chất lượng của một video giáo dục hoạt hình chuyên nghiệp chưa?
3. **14-Point Visual Audit Criteria**:
   - Illustration quality, Visual richness, Composition, Color harmony, Visual hierarchy, Environmental detail, Animation quality, Camera movement, Text density (85/10/5), Scene variety, Visual continuity, Scientific accuracy, Historical accuracy, Geographic accuracy.
4. **Fix Before Finalizing**: Nếu bất kỳ cảnh nào chưa đạt, chủ động nâng cấp đồ họa, lược bỏ chữ dư thừa, tăng chiều sâu môi trường và kiểm tra lại ảnh frame trước khi bàn giao.

## Workflow
1. Xuất ảnh đại diện của tất cả các cảnh vào `output/review/`.
2. Xem trực tiếp từng ảnh và chấm điểm theo 7 câu hỏi bắt buộc + 14 tiêu chí.
3. Lập danh sách điểm yếu cần khắc phục (nếu có), chỉnh sửa mã nguồn scene và kiểm tra lại.
4. Chỉ phê duyệt bản render cuối khi 100% các cảnh đều vượt qua kiểm định hình ảnh.

## Input Requirements
- Composition đã hoàn thiện và các ảnh frame đại diện của từng scene.

## Output Requirements
- Đánh giá trực quan từng cảnh và xác nhận đã khắc phục toàn bộ lỗi bố cục/thẩm mỹ.

## Best Practices
- Thử nhìn ảnh frame trong 2 giây mà không đọc lời thuyết minh: nếu bạn vẫn hiểu câu chuyện và thấy ấn tượng thị giác, cảnh đó đã đạt chuẩn Visual-First.

## Validation Checklist
- [ ] Đã xem trực tiếp frame đại diện của tất cả các cảnh.
- [ ] Không có cảnh nào mang cảm giác slide PowerPoint hay lạm dụng văn bản.
- [ ] Hình minh họa có chiều sâu, ánh sáng, bóng đổ và môi trường phù hợp.
- [ ] Chú thích tỷ lệ khoa học và phụ đề (nếu bật) rõ ràng, không đè lên hình chính.


## Diversity, Deduplication & Unwanted-Text Audit (Permanent Rule)
- Before final render, inspect BOTH the **Asset Contact Sheet** (`npm run images:check`) and **Scene Keyframe Contact Sheet** (start/mid/end frames).
- **Mandatory Rejection Criteria**:
  1. Any duplicate or near-duplicate image (`dHash` Hamming distance `<= 8`) or reused image across scenes.
  2. Any consecutive shots with nearly identical subject, framing, and camera angle.
  3. Any unwanted on-screen text (`AI Generated`, `Minh họa AI`, `Scene 01`, prompts, file names, debug metadata).
  4. Any low-resolution, blurry, stretched, or watermarked photo.
  5. Real-image ratio below 80% for real-world locations (unless explicitly justified and approved).


## Pacing & Transition-Midpoint Verification (Permanent Rule)
- In addition to static keyframes, inspect **transition-midpoint frames** between adjacent scenes and run `npm run pacing:check` to verify average shot duration (`5–8s`), zero rapid-cut bursts, and smooth dissolve blending before final Full HD render.


## Hybrid Animation & Zero Episode Number Check (Permanent Rule)
- Verify ZERO episode numbers (`Episode 01`, `EP.02`, `Tập 1`, `Tập 2`, `Phần 2`) appear in opening titles or frames.
- Inspect animation midpoints and low-res motion previews to confirm explanatory animations are genuinely informative, synchronized with narration, and visually cohesive with real photography.


## Portrait 9:16 Quality Gate (Permanent Rule)
- Always render a portrait contact sheet (`1080×1920` keyframes) and a QA-only TikTok/Shorts/Reels safe-area simulation preview (`showSafeAreaGuide: true`) before final vertical render.
- Reject any vertical frame with black bars, blurred sidebars, cropped primary subjects, clipped animation labels, or subtitles overlapping the bottom 420px / right 180px platform UI zones.
