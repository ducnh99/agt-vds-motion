---
name: voice-over
description: >-
  Manage Vietnamese documentary voice-over via TTSProvider abstraction, enforce
  strict Northern accent verification (never fake accent with pitch/rate),
  normalize Vietnamese text, loudness-normalize to -16 LUFS / -1 dBTP, and sync
  scene durations via FFprobe.
---

# Voice Over

## Name
`voice-over`

## Description
Chuẩn bị lời thuyết minh tiếng Việt mang sắc thái kể chuyện phim tài liệu (ưu tiên **giọng nam miền Bắc** trưởng thành, trầm ấm, tự nhiên, có khoảng nghỉ hợp lý), quản lý qua `TTSProvider` (`src/utils/tts.ts`), chuẩn hóa `-16 LUFS / <= -1 dBTP` và đồng bộ timeline theo thời lượng FFprobe thực tế.

## Instructions
1. **Strict Regional Accent Integrity (Bắt buộc)**:
   - **Không bao giờ** giả định một giọng tiếng Việt là giọng miền Bắc chỉ dựa vào tên gọi.
   - **Không bao giờ** dùng `pitch` hoặc `rate` để giả lập chuyển đổi vùng miền.
   - **Sự thật đã xác minh về Edge TTS (`vi-VN`)**: Edge TTS chỉ có 2 giọng là `vi-VN-NamMinhNeural` (nam, **giọng miền Nam**) và `vi-VN-HoaiMyNeural` (nữ, **giọng miền Bắc**). Edge TTS **không có giọng nam miền Bắc**.
2. **Northern Male Vietnamese TTS Options**:
   - **Miễn phí / Local open-source (Apache-2.0)**: `VieNeu-TTS` (`VieNeuTTSProvider` — có giọng nam miền Bắc *Bình*, *Tuyên* và hỗ trợ local API).
   - **Thương mại tiếng Việt chuyên biệt**: `VbeeTTSProvider`, `FptAiTTSProvider`, `ViettelAiTTSProvider`.
   - **Cloud toàn cầu / Voice Cloning**: `ElevenLabsTTSProvider`, `GoogleTTSProvider`, `AzureTTSProvider`, `OpenAITTSProvider`.
   - **Thu âm thủ công**: `ManualAudioProvider`.
   - Tuyệt đối không tự ý đăng ký/gọi API trả phí hay lưu API key trong mã nguồn.
3. **Real Audio Duration & Loudness**: Luôn chạy `npm run generate:narration` để chuẩn hóa `-16 LUFS / <= -1 dBTP` và dùng thời lượng FFprobe thực tế làm nguồn chân lý cho `durationInFrames`.

## Workflow
1. Xác nhận giọng đọc và provider người dùng chọn (không tuyên bố đã giải quyết giọng nam miền Bắc nếu đang tạm dùng Edge TTS).
2. Chuẩn hóa văn bản tiếng Việt (`normalizeVietnameseForTTS`) và tạo audio có cache + retry.
3. Đo thời lượng thực tế bằng FFprobe và cập nhật timeline episode.

## Input Requirements
- Kịch bản tiếng Việt có ngắt câu tự nhiên trong `episodes/<id>.json`.

## Output Requirements
- File audio từng cảnh đã chuẩn hóa `-16 LUFS / -1 dBTP` và timeline episode đã đồng bộ FFprobe.

## Best Practices
- Giữ khoảng nghỉ tự nhiên giữa các câu (0.35s–0.6s giữa các cảnh) để nhịp kể phim tài liệu lắng đọng và dễ tiếp thu.

## Validation Checklist
- [ ] Đã xác minh đúng vùng miền của giọng đọc (không dùng pitch/rate giả lập).
- [ ] Không có API key trong source code và không tự ý gọi dịch vụ trả phí.
- [ ] `durationInFrames` đồng bộ 100% theo FFprobe.
- [ ] Loudness đạt khoảng `-16 LUFS`, true peak `<= -1 dBTP`.
