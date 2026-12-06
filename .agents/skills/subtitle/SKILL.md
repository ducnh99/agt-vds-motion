---
name: subtitle
description: >-
  Generate optional Vietnamese subtitles (none, minimal, standard, keyword)
  from TTS word/sentence boundaries or aligned fallback, always exporting a
  standalone SRT file for YouTube while keeping visuals unobstructed.
---

# Subtitle

## Name
`subtitle`

## Description
Tạo và đồng bộ phụ đề tiếng Việt tùy chọn cho Remotion (`none`, `minimal`, `standard`, `keyword` — mặc định `minimal` hoặc tắt để ưu tiên hình ảnh Visual-First), đồng thời luôn xuất file `.srt` rời để người dùng tải lên YouTube.

## Instructions
1. **Optional Display Modes (`renderConfig.subtitleMode`)**:
   - `none`: Tắt hoàn toàn phụ đề burn-in trên video (vẫn xuất `.srt` rời cho YouTube).
   - `minimal` (**mặc định**): Phụ đề gọn, cỡ chữ vừa phải, nền mờ nhẹ sát đáy safe area, không che hình minh họa.
   - `standard`: Phụ đề tiêu chuẩn dễ đọc.
   - `keyword`: Phụ đề kèm highlight từ khóa nổi bật.
2. **Boundary Precision**: Ưu tiên `wordBoundaries` (`precision: "word"`), tiếp theo `sentenceBoundaries` (`precision: "sentence"`), cuối cùng là alignment theo thời lượng FFprobe (`precision: "estimated"`).
3. **Standalone YouTube SRT**: Luôn xuất `public/audio/<episode-id>/<episode-id>.srt` và `.subtitles.json` ngay cả khi `subtitleMode: "none"`.

## Workflow
1. Chạy `npm run generate:narration -- episodes/<id>.json` để sinh phụ đề đồng bộ và xuất `.srt` + `.subtitles.json`.
2. Chọn `renderConfig.subtitleMode` phù hợp (`minimal` hoặc `none` cho phim tài liệu ưu tiên hình ảnh).
3. Kiểm tra vị trí phụ đề không che khuất chủ thể hay chú thích tỷ lệ.

## Input Requirements
- Audio & word/sentence boundaries từ `voice-over`, cùng `aspectRatio` của tập phim.

## Output Requirements
- `Episode.subtitles`, file `.srt` rời cho YouTube và file `.subtitles.json`.

## Best Practices
- Không tính phụ đề tùy chọn vào tỷ lệ phân bổ thị giác 85/10/5, nhưng vẫn phải giữ phụ đề tinh gọn để không làm video có cảm giác nặng chữ.

## Validation Checklist
- [ ] Hỗ trợ đủ 4 chế độ `none`, `minimal`, `standard`, `keyword`.
- [ ] Luôn xuất file `.srt` hợp lệ không chồng lấn thời gian.
- [ ] Phụ đề không che khuất hình ảnh quan trọng trên cả video ngang và dọc.


## Complete Documentary Subtitle Integrity (Permanent Rule)
- Always preserve the complete Vietnamese narration in subtitles — never drop important clauses or sentences.
- Keep `subtitleMode: "minimal"` (`burnInSubtitles: true`, `exportSRT: true`, `exportSubtitleJSON: true`), crisp white text with subtle dark shadow/outline, maximum 2 lines (prefer 1 line when natural), natural clause breaks, zero karaoke effects, and zero oversized opaque boxes blocking visual subjects.


## Global Uninterrupted Subtitle Layer (Permanent Rule)
- Manage subtitles at the top-level timeline layer OUTSIDE scene `TransitionSeries` so scene dissolves/fades NEVER cause subtitles to blink, dim, or cut off mid-sentence.
- Keep subtitles stable and legible across scene transitions.


## Vertical 9:16 Mobile Subtitle Layout (Permanent Rule)
- On 1080×1920 portrait compositions (TikTok, YouTube Shorts, Facebook Reels), render subtitles at `46–52px` with crisp dark outline/shadow, strictly inside the social-media safe zone (`bottom >= 430px`, `right >= 175px`, `left >= 72px`) so platform captions and right-side action buttons never obscure text.
