# Quy Trình Sản Xuất Video 23 Bước (Image-First & Visual-First Workflow)

Khi người dùng chỉ cung cấp **chủ đề**, **thời lượng**, **tỷ lệ khung hình** (và ngôn ngữ nếu khác tiếng Việt), Antigravity sẽ tự động điều phối các Skills theo quy trình chuẩn 23 bước sau:

| Bước | Giai đoạn | Skills kích hoạt | Đầu ra chính |
| :---: | :--- | :--- | :--- |
| 1 | Receive topic | `AGENTS.md` | Xác định chủ đề, thời lượng, aspect ratio (`16:9` / `9:16` / `1:1`), ngôn ngữ. |
| 2 | Content research | `content-research` | Thu thập dữ liệu từ nguồn uy tín (NASA, ESA, IAU, NIST, Britannica...). |
| 3 | Fact-check | `content-research` | Phân biệt `verified_fact` / `hypothesis_or_theory`, lưu `references`. |
| 4 | Script writing | `script-writing` | Kịch bản kể chuyện tiếng Việt tự nhiên, khớp ngân sách thời lượng. |
| 5 | Visual storytelling planning | `visual-storytelling`, `realistic-art-direction` | Lập kế hoạch kể chuyện bằng hình ảnh bán hiện thực (85/10/5). |
| 6 | Storyboard generation | `storyboard`, `cinematic-composition` | Phân cảnh 24 trường chuẩn phim tài liệu (gồm prompt ảnh & accuracy notes). |
| 7 | Image research | `image-research` | Tìm ảnh thật từ NASA Image Library, Wikimedia Commons, Natural Earth. |
| 8 | AI image generation (nếu cần) | `asset-generation` | Tạo minh họa bán hiện thực qua `AntigravityImageProvider` / `buildCinematicImagePrompt` (không chứa chữ). |
| 9 | Asset licensing validation | `asset-licensing` | Kiểm định quyền thương mại & lưu 15 trường metadata vào `public/images/catalog.json`. |
| 10 | Image preparation | `asset-generation` | Chuẩn hóa độ phân giải local (1920×1080 / 1080×1920) trong `public/images/<id>/`. |
| 11 | Scene composition | `CinematicScene25D`, `camera-direction` | Dựng cảnh 2.5D đa lớp, camera có chủ đích và nhãn `DocumentaryLabel`. |
| 12 | Keyframe preview | `remotion-render` | Render keyframe preview từng cảnh + contact sheet vào `output/<id>/previews/`. |
| 13 | Visual quality review | `visual-quality-review` | Xem trực tiếp từng ảnh preview: loại bỏ lỗi slide, hình khối đơn sơ, chữ thừa. |
| 14 | VieNeu-TTS narration | `voice-over` | Tạo giọng nam miền Bắc local/offline bằng `VieNeuTTSProvider` (model reuse, batch). |
| 15 | Audio duration detection | `voice-over` | Đo thời lượng thực tế từng cảnh bằng FFprobe. |
| 16 | Timeline synchronization | `storyboard` | Cập nhật `startFrame`, `durationInFrames` thực tế từ FFprobe. |
| 17 | Subtitle alignment | `subtitle` | Đồng bộ phụ đề mặc định (`minimal`, chữ trắng viền tối, không hộp lớn). |
| 18 | Animation implementation | `motion-design` | Tinh chỉnh chuyển động 2.5D, ánh sáng, bụi khí quyển khớp nhịp thoại. |
| 19 | Audio processing | `audio-design` | Chuẩn hóa `-16 LUFS` / `<= -1 dBTP`, mix BGM/SFX ducking (nếu có). |
| 20 | Video preview | `remotion-studio` | Xem trước trong Remotion Studio. |
| 21 | Final quality review | `video-review` | Chạy `typecheck`, `lint`, `test`, `validate:episodes`, `audio:check`. |
| 22 | Render | `remotion-render` | Render MP4 (H.264 + AAC) bằng `npm run render:episode`. |
| 23 | Export MP4, SRT & JSON | `video-review` | Xuất đầy đủ file `.mp4`, `.srt` (cho YouTube) và `.subtitles.json`. |
