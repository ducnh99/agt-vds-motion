---
name: audio-design
description: >-
  Manage music and SFX asset catalogs, configure FFmpeg audio processing
  (normalization, -16 LUFS / -1 dBTP loudness, fade-in/out, ducking, silence
  detection), and ensure background music never overpowers narration.
---

# Audio Design

## Name
`audio-design`

## Description
Quản lý tài nguyên nhạc nền & SFX theo danh mục chuẩn kèm metadata bản quyền (`public/audio/catalog.json`, `src/utils/audio-assets.ts`), kết hợp tiện ích xử lý âm thanh bằng FFmpeg (`src/utils/audio-processing.ts`) để chuẩn hóa `-16 LUFS / -1 dBTP`, fade-in/out và audio ducking.

## Instructions
1. **Asset Catalog & Licensing**:
   - Phân loại chuẩn (11 nhóm): `Ambient`, `Documentary`, `Science`, `Space`, `History`, `Geography`, `Nature`, `Mystery`, `Transition`, `Impact`, `Whoosh`.
   - Mọi asset khai báo trong `public/audio/catalog.json` bắt buộc đủ metadata: `id`, `name`, `category`, `filePath`, `sourceUrl`, `license`, `attribution`, `durationSec`.
   - **Không** tự động tải hoặc sử dụng nhạc có bản quyền. Video phải hoạt động bình thường khi không có nhạc nền hoặc SFX.
2. **Loudness Target (Bắt buộc)**:
   - Video hoàn chỉnh hướng đến integrated loudness khoảng `-16 LUFS` và true peak không vượt quá `-1 dBTP`.
   - Kiểm tra bằng `npm run audio:check -- <file>`.
3. **Mixing & Ducking**:
   - Khi có BGM, sử dụng `mixBackgroundMusic()` (FFmpeg `sidechaincompress`) hoặc `AudioTrack` (`duckingRanges`, `fadeInFrames`, `fadeOutFrames`) để nhạc nền không bao giờ lấn át lời thuyết minh.
   - Không cắt mất khoảng nghỉ tự nhiên giữa các câu.

## Workflow
1. Kiểm tra danh mục asset hiện có qua `loadAudioCatalog()`.
2. Nếu có BGM/SFX hợp lệ, cấu hình trong `episode.audio` hoặc mix bằng `src/utils/audio-processing.ts`.
3. Kiểm tra âm lượng thành phẩm sau render bằng `npm run audio:check -- output/<video>.mp4`.

## Input Requirements
- File voice-over từng cảnh đã tạo từ `voice-over`.
- Asset nhạc nền / SFX hợp lệ (tùy chọn) trong `public/audio/catalog.json`.

## Output Requirements
- Cấu hình audio sạch trong `episode.audio` và file MP4 thành phẩm đạt chuẩn `-16 LUFS / -1 dBTP`.

## Best Practices
- Giữ nhạc nền ở mức nhẹ (`volume ~ 0.12–0.22` trước ducking) đối với video giáo dục.
- Dùng `detectSilence()` để kiểm tra khoảng lặng trước khi cân chỉnh nhịp cắt cảnh.

## Validation Checklist
- [ ] Video hoạt động ổn định ngay cả khi không có BGM/SFX.
- [ ] Mọi BGM/SFX (nếu dùng) đều có đầy đủ `license` và `attribution` trong `catalog.json`.
- [ ] Integrated loudness khoảng `-16 LUFS`, true peak `<= -1 dBTP`.
- [ ] Nhạc nền không lấn át lời thuyết minh và không cắt khoảng nghỉ tự nhiên.


## Audio Continuity & Documentary Breathing Room (Permanent Rule)
- Keep background music and ambient soundscapes continuous across all scene transitions — never restart or abruptly cut music at scene boundaries.
- Use J-cut and L-cut audio overlap across visual dissolves where appropriate, and preserve natural `0.8–1.5s` breathing pauses between narration blocks so viewers can absorb landscapes without nonstop talking.
