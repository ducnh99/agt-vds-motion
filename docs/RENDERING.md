# Hướng Dẫn Preview, Render, TTS & Xử Lý Âm Thanh

## 1. Preview Với Remotion Studio
```bash
npm run studio
```

## 2. Tạo Giọng Đọc Nam Miền Bắc Local (VieNeu-TTS — Phương Án A)
Dự án tích hợp **VieNeu-TTS** chạy offline/local trong môi trường ảo riêng `.venv-vieneu` (không ảnh hưởng Python global, không cần API key, mã nguồn và model v3 Turbo cấp phép **Apache-2.0**):
```bash
npm run vieneu:voices
npm run vieneu:samples
```
- File mẫu giọng nam miền Bắc (*Bình*, *Tuyên*... ở các mức tốc độ `0.90x`, `0.95x`, `1.00x`) được lưu tại `output/voice-samples/`.
- `VieNeuTTSProvider` hỗ trợ tái sử dụng 1 lần nạp model (`synthesizeBatch`) cho toàn bộ các cảnh.
- Chạy pipeline narration với VieNeu-TTS:
  ```bash
  npx tsx scripts/generate-narration.ts episodes/<ten-tap>.json --provider=vieneu-tts --voice=Binh
  ```

### Phụ Đề Bật Mặc Định
- Cấu hình mặc định: `subtitleMode: "minimal"`, `burnInSubtitles: true`, `exportSRT: true`, `exportSubtitleJSON: true`.
- Chữ trắng có viền tối & bóng đổ nhẹ, không dùng hộp nền lớn, tự động căn safe area cho `1920x1080`, `1080x1920`, `1080x1080`.
- Lưu ý đồng bộ: `EdgeTTSProvider` trả về `wordBoundaries` (`precision: "word"`), còn `VieNeuTTSProvider` chưa trả về word-level timestamp trực tiếp nên đánh dấu `precision: "estimated"` theo thời lượng FFprobe thực tế (có thể bổ sung forced alignment cục bộ như Whisper/faster-whisper sau khi xác nhận phần cứng).

## 3. Tạo Giọng Đọc Thử Nghiệm Bằng Edge TTS (Dự phòng online)
Chạy lệnh sau sau khi đã có file episode JSON trong `episodes/`:
```bash
npm run generate:narration -- episodes/sunlight-to-earth.json
```

Tùy chọn giọng đọc & định dạng:
```bash
npm run generate:narration -- episodes/sunlight-to-earth.json --voice=vi-VN-HoaiMyNeural --rate=-5% --pitch=+0Hz --volume=+0% --format=mp3
```

Giọng đọc tiếng Việt hỗ trợ sẵn trên `EdgeTTSProvider`:
- `vi-VN-NamMinhNeural` (mặc định, giọng nam, rate mặc định `-5%`)
- `vi-VN-HoaiMyNeural` (giọng nữ)

> **Lưu ý quan trọng về Edge TTS**: `EdgeTTSProvider` là giải pháp thử nghiệm không cần API key và không tốn chi phí, phụ thuộc vào dịch vụ trực tuyến của Microsoft Edge Read Aloud và **không có cam kết ổn định (SLA) như các API thương mại chính thức**. Hệ thống có cơ chế cache theo nội dung và tự retry khi lỗi mạng, nhưng không bao giờ tự động fallback sang API trả phí.

Pipeline sẽ tự động:
1. Chuẩn hóa văn bản tiếng Việt (số, ngày tháng, đơn vị đo, từ viết tắt, tên riêng).
2. Gọi `EdgeTTSProvider` (hoặc `ManualAudioProvider`) có cache & retry.
3. Chuẩn hóa âm lượng từng cảnh về **-16 LUFS** và true peak **<= -1 dBTP** bằng FFmpeg.
4. Đo thời lượng thực tế bằng **FFprobe** và cập nhật lại `startFrame`, `durationInFrames` cho từng cảnh và toàn episode (không dùng thời lượng ước tính).
5. Sinh phụ đề đồng bộ từ word/sentence boundaries (hoặc alignment theo audio thực tế) và xuất ra cả `.srt` và `.subtitles.json` trong `public/audio/<episode-id>/`.

## 3. Kiểm Tra Âm Lượng & Render Video MP4
- Render episode theo file JSON:
  ```bash
  npm run render:episode -- episodes/sunlight-to-earth.json
  ```
- Kiểm tra âm lượng (LUFS / True Peak) & thời lượng file MP4 hoặc audio:
  ```bash
  npm run audio:check -- output/sunlight-to-earth.mp4
  ```
- Render ảnh still frame kiểm định:
  ```bash
  npm run render:still -- SunlightToEarth 150 output/stills/frame-150.png
  ```

## 4. Quản Lý Nhạc Nền & Hiệu Ứng Âm Thanh (BGM / SFX)
- Danh mục tài nguyên được quản lý tại `public/audio/catalog.json` (kiểm chứng bởi `src/utils/audio-assets.ts`).
- Hỗ trợ 11 nhóm: `Ambient`, `Documentary`, `Science`, `Space`, `History`, `Geography`, `Nature`, `Mystery`, `Transition`, `Impact`, `Whoosh`.
- Video vẫn hoạt động hoàn toàn bình thường khi chưa có BGM hoặc SFX.

## 5. Mở Rộng Sang Nhà Cung Cấp TTS Thương Mại Sau Này
Kiến trúc `TTSProvider` (`src/utils/tts.ts`) đã định nghĩa sẵn các cấu hình mở rộng cho:
- `GoogleTTSProvider`
- `AzureTTSProvider`
- `ElevenLabsTTSProvider`
- `OpenAITTSProvider`

Khi cần tích hợp thương mại: cấu hình API key qua biến môi trường `.env` (không lưu trong source code) và triển khai hàm `synthesize()` trong class tương ứng.
