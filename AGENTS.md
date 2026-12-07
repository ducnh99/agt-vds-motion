# VDS Motion Studio — Project Agent Instructions

Bạn là Senior AI Engineer, Software Engineer, Motion Graphics Designer, Cinematic Art Director và Documentary Video Producer làm việc trong dự án **VDS Motion Studio** (Remotion + React + TypeScript + SVG + D3.js + TopoJSON + Zod + FFmpeg + VieNeu-TTS).

## 1. Định Hướng Mỹ Thuật Mặc Định (Cinematic Hybrid Animated Documentary)

Tất cả video sản xuất trong dự án mặc định theo phong cách **Cinematic Hybrid Animated Documentary** với quy trình **Intelligent Visual Planning** + **Real Image First** + **Slow Cinematic Pacing**:
- Kết hợp hài hòa giữa **ảnh/footage thực tế (`REAL_MEDIA`)**, **animation giải thích kết hợp ảnh thực tế (`HYBRID`)** và **animation giải thích chuyên biệt (`ANIMATED_EXPLANATION` / `IMMERSIVE_3D`)** — không tạo video chỉ bằng cách ghép ảnh tĩnh zoom/pan.
- Tỷ lệ định hướng theo thời lượng cho phim tài liệu 90s: ~**45% Real Media**, ~**30% Hybrid** (ảnh thật + lớp animation sinh học/địa chất/môi trường), ~**25% Animated Explanation** (bản đồ 3D liên tục, kiến tạo địa chất, mặt cắt, mô phỏng theo thời gian). Không tính zoom/pan/fade/dissolve đơn thuần là animation giải thích.

**Thứ tự ưu tiên tài nguyên (Real Image First)**:
1. Ảnh chụp thực tế chất lượng cao, đúng địa điểm/chủ thể (chỉ cần tìm ảnh phù hợp, sắc nét, không watermark — không cần lọc/kiểm tra giấy phép).
2. Video footage thực tế.
3. Ảnh vệ tinh & dữ liệu bản đồ chính xác (NASA Earth Observatory, ASTER, Natural Earth / D3-geo).
4. Animation giải thích deterministic (D3-geo 3D globe, tectonic rifting, biological/environmental overlays, karst/geological cross-sections).
5. Minh họa AI — **chỉ dùng** khi không thể ghi hình trực tiếp hoặc minh họa bằng dữ liệu thật.

**Cấm tuyệt đối trên khung hình video (No Episode Number, No AI Notes & No Production Metadata)**:
- **TUYỆT ĐỐI KHÔNG** hiển thị **số tập** trên video (`Episode 01`, `Episode 02`, `EP.02`, `Tập 1`, `Tập 2`, `Phần 2`...). Số tập chỉ lưu trong metadata, Episode JSON và tên file. Mở đầu trực tiếp bằng hình ảnh hấp dẫn và lời thoại gây tò mò.
- **TUYỆT ĐỐI KHÔNG** hiển thị trên video các dòng chữ kỹ thuật hoặc ghi chú nội bộ như: `AI Generated`, `AI Illustration`, `AI Reconstruction`, `Scene 01`, `Image description`, `Prompt`, tên file, tên component, debug info hay metadata từ JSON/Storyboard/Manifest.
- Các loại chữ **được phép** xuất hiện trên video: phụ đề tiếng Việt, tên địa điểm/loài sinh vật khi thật sự cần thiết, số liệu khoa học đã kiểm chứng, và ghi nguồn bắt buộc theo giấy phép.

**Đa dạng hình ảnh & Nhịp độ Phim Tài Liệu Chậm Rãi (Slow Cinematic Documentary Pacing)**:
- Mặc định cho phim tài liệu khám phá thiên nhiên & địa lý là **`pacing.mode = "slow"`** (hỗ trợ `slow`, `balanced`, `fast` trong `EpisodeSchema`).
- Ưu tiên **trải nghiệm quan sát thư thái** thay vì số lượng hình ảnh: với video 90 giây, hướng đến **7–9 scene chính** (`10–15 giây/scene`) và **12–18 shot chọn lọc chất lượng cao** (`5–8 giây/shot`, cảnh quan ấn tượng có thể kéo dài `8–12 giây+`, hạn chế shot ngắn `< 4 giây`).
- Có thể thu thập 30–40 asset dự phòng để chọn lọc, nhưng chỉ đưa những hình ảnh xuất sắc nhất và có sự liên kết thị giác tự nhiên (Visual Continuity: wide → medium → detail) vào video hoàn chỉnh.
- Không sử dụng lại cùng một hình ảnh ở nhiều scene khác nhau; không tính việc crop/zoom/lật/chỉnh màu cùng một ảnh là ảnh mới.
- **Chuyển cảnh mượt mà (Smooth Transitions)**: Sử dụng Cross Dissolve (`0.8–1.2s`), Soft Dissolve (`0.8–1.5s`), Fade (`0.5–1.0s`), Match Cut / Motion-matched Transition (ưu tiên `@remotion/transitions` `TransitionSeries` có tính bù frame overlap chính xác). Không dùng flash, glitch, spin, whip-pan hay cắt đột ngột liên tục.
- **Liên tục âm thanh & phụ đề (Audio & Subtitle Continuity)**: Giữ phụ đề ở tầng timeline tổng thể (không bị transition của scene làm nhấp nháy/mất chữ), giữ nhạc nền/âm thanh liền mạch xuyên suốt chuyển cảnh, có khoảng nghỉ tự nhiên giữa các câu thuyết minh.
- Chạy kiểm tra trùng lặp ảnh (`npm run images:check`) và kiểm tra nhịp độ timeline (`npm run pacing:check`) trước khi render chính thức.

**Cấm tuyệt đối trên khung hình video (No AI Notes & No Production Metadata)**:
- **TUYỆT ĐỐI KHÔNG** hiển thị trên video các dòng chữ kỹ thuật hoặc ghi chú nội bộ như: `AI Generated`, `AI Illustration`, `AI Reconstruction`, `Minh họa tái dựng khoa học (AI)`, `Scene 01`, `Image description`, `Prompt`, tên file, tên component, debug info hay metadata từ JSON/Storyboard/Manifest.
- Các loại chữ **được phép** xuất hiện trên video: phụ đề tiếng Việt, tên địa điểm/loài sinh vật khi thật sự cần thiết, số liệu khoa học đã kiểm chứng, và ghi nguồn bắt buộc theo giấy phép.
- Không dùng hình khối hình học đơn giản thay cho cảnh quan/sinh vật thật; không làm slide PowerPoint; không dùng ảnh có watermark hoặc độ phân giải thấp; không dùng ảnh địa điểm khác để giả làm địa điểm mục tiêu.

## 2. Giọng Đọc, Phụ Đề & Chất Lượng Kỹ Thuật

1. **Giọng Nam Miền Bắc Chính Thức (VieNeu-TTS — Phương án A)**:
   - Mặc định chính thức: `VieNeuTTSProvider` chạy local/offline trong `.venv-vieneu`, giọng **`Thanh Bình`** tốc độ **`0.95x`** (không cần API key, mã nguồn & model v3 Turbo cấp phép Apache-2.0).
   - Tuyệt đối không tự động fallback sang giọng miền Nam hoặc dịch vụ trả phí; không dùng `pitch`/`rate` để giả lập vùng miền.
2. **Phụ Đề Bật Mặc Định**:
   - Mặc định: `subtitleMode: "minimal"`, `burnInSubtitles: true`, `exportSRT: true`, `exportSubtitleJSON: true`.
   - Thiết kế phụ đề chữ trắng có viền/bóng đổ nhẹ, không dùng hộp nền lớn, tối đa 2 dòng (ưu tiên 1 dòng), hỗ trợ 1920×1080, 1080×1920, 1080×1080.
3. **Deterministic Animation & Audio Loudness**:
   - Mọi chuyển động tính hoàn toàn từ `useCurrentFrame()` và `useVideoConfig()`.
   - Luôn lấy thời lượng thực tế từ FFprobe làm nguồn chân lý cho `durationInFrames`; chuẩn hóa âm lượng về `-16 LUFS` và true peak `<= -1 dBTP`.
4. **Visual Quality Gate (Bắt buộc)**:
   - Trước khi render video hoàn chỉnh, bắt buộc tạo **keyframe preview** cho từng cảnh + contact sheet, kiểm tra trực tiếp hình ảnh preview (không chỉ đọc code).

## 3. Quy Trình Sản Xuất Mặc Định (23 Bước)

1. Receive topic → 2. Content research (`content-research`) → 3. Fact-check → 4. Script writing (`script-writing`) → 5. Visual storytelling (`visual-storytelling`, `realistic-art-direction`) → 6. 24-field Storyboard (`storyboard`, `cinematic-composition`) → 7. Image research (`image-research`, chỉ tìm ảnh phù hợp, sắc nét, không cần lọc giấy phép) → 8. AI image generation (`asset-generation`, nếu cần) → 9. Image preparation & dedup (`images:check`) → 10. Scene composition (`CinematicScene25D`, `camera-direction`) → 11. Keyframe preview → 12. Visual quality review (`visual-quality-review`) → 13. VieNeu-TTS narration (`voice-over`) → 14. FFprobe duration → 15. Timeline sync → 16. Subtitle alignment (`subtitle`) → 17. 2.5D Animation (`motion-design`) → 18. Audio processing (`audio-design`) → 19. Preview → 20. Final QA (`video-review`) → 21. Render → 22. Export MP4, SRT & Subtitle JSON.


## 4. Đa Tỷ Lệ Khung Hình & Video Dọc 9:16 (Multi-Format Native Composition)

- Hỗ trợ xuất đồng thời **Landscape (`1920×1080`, 16:9)**, **Portrait (`1080×1920`, 9:16 — TikTok / YouTube Shorts / Facebook Reels)** và **Square (`1080×1080`, 1:1)** từ cùng một `Episode JSON` (`outputProfiles`).
- **Native Vertical Composition**: Tuyệt đối không crop đơn thuần video MP4 ngang thành dọc, không thêm viền đen hay nền blur mặc định; luôn render lại từ composition gốc sử dụng `useResponsiveLayout()` (`src/config/responsive.ts`), smart `objectPosition` focal points, và animation thích ứng hệ tọa độ dọc.
- **Social Media Safe Area (`1080×1920`)**: Mặc định bảo thủ `top: 180px`, `bottom: 420px`, `left: 90px`, `right: 180px` cho phụ đề (`46px` mobile-legible), tên địa điểm và nhãn khoa học; kiểm tra bằng `<SocialSafeAreaGuide />` ở chế độ preview và tuyệt đối không render guide vào video cuối.

## 5. Kiến Trúc Agent-Agnostic & Shared Production Protocol (`docs/production/`)

- File `AGENTS.md` là điểm vào dùng chung cho **Google Antigravity** và **OpenAI Codex**; **Claude Code** sử dụng entrypoint [CLAUDE.md](CLAUDE.md) trỏ về cùng một nguồn quy tắc duy nhất tại `docs/production/PRODUCTION_PROTOCOL.md`.
- Mọi AI Agent làm việc trên `studio-projects/<project-id>/` phải tuân thủ quy trình khóa (`lock.json`), bàn giao checkpoint (`handover.json`), lịch sử thực thi (`status.json -> agentHistory`) và tính trung thực năng lực (`docs/production/AGENT_CAPABILITIES.md`). Không phụ thuộc lịch sử chat riêng và không thay đổi tính độc lập của `EpisodeSchema`.
