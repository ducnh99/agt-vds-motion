# Agent Skills (Official & Custom)

Tất cả Agent Skills của dự án được lưu tại `.agents/skills/` — vị trí chuẩn cấp dự án được **Google Antigravity** tự động phát hiện và nạp theo cơ chế progressive disclosure.

## 1. Bộ Official Remotion Agent Skills
Nguồn chính thức: `https://github.com/remotion-dev/skills` (đồng bộ phiên bản `4.0.548`).

Bao gồm 14 skills chính thức:
- `remotion-best-practices` (skill định tuyến trung tâm)
- `remotion-create`
- `remotion-markup`
- `remotion-studio`
- `remotion-render`
- `remotion-maps`
- `remotion-captions`
- `remotion-elements`
- `remotion-multimedia`
- `remotion-interactivity`
- `remotion-docs`
- `remotion-saas`
- `remotion-license`
- `remotion-upgrade`

## 2. Bộ Custom Agent Skills

### Hoạt hình minh họa không thêm model

`illustrated-animation` phối hợp thiết kế nhân vật nhất quán, bối cảnh SVG nhiều lớp, chuyển động theo tư thế và duyệt cảnh mẫu. Áp dụng cho Motion Comic / Cel; xem `docs/production/ILLUSTRATION_WORKFLOW.md` và thư viện `src/components/illustration/`.

### Nhóm Nội Dung, Kịch Bản & Kể Chuyện Thị Giác
| Skill | Vai trò chính |
| :--- | :--- |
| `content-research` | Nghiên cứu nguồn uy tín, kiểm chứng sự thật, phân biệt giả thuyết, lưu `references`. |
| `script-writing` | Viết kịch bản tiếng Việt tự nhiên, tạo hook, canh thời lượng đọc. |
| `visual-storytelling` | Chuyển hóa kịch bản sang kể chuyện bằng hình ảnh (Visual-First 85/10/5), loại bỏ kiểu slide. |
| `cinematic-composition` | Bố cục khung hình điện ảnh nhiều lớp, focal point, ánh sáng và chiều sâu. |
| `storyboard` | Phân cảnh 18 trường chuẩn phim tài liệu, đồng bộ `durationInFrames` theo FFprobe thực tế. |

### Nhóm Mỹ Thuật, Minh Họa, Môi Trường & Chuyển Động
| Skill | Vai trò chính |
| :--- | :--- |
| `visual-design` | Định hướng mỹ thuật Animated Educational Documentary, bảng màu và typography tối giản. |
| `vector-illustration` | Dựng minh họa SVG nhiều lớp (gradients, masks, glow filters, ánh sáng, bóng đổ). |
| `environment-design` | Thiết kế bối cảnh nhiều tầng cho Space, History, Geography, Nature. |
| `asset-generation` | Quản lý SVG/PNG/WebP trong suốt và tích hợp công cụ tạo ảnh được cấp quyền (`image-generator`). |
| `character-design` | Thiết kế nhân vật 2D vector phân nhóm bộ phận để hoạt ảnh, không sao chép kênh khác. |
| `motion-design` | Hoạt ảnh nâng cao: secondary motion, anticipation, overshoot, chuyển động hữu cơ & môi trường. |
| `camera-direction` | Chỉ đạo camera 2D điện ảnh (establishing, close-up, tracking, dolly, focus pull). |
| `science-visualization` | Mô phỏng khoa học/vũ trụ chi tiết kèm chú thích tỷ lệ bắt buộc. |
| `history-visualization` | Timeline niên đại TCN/CN, nền văn minh, lãnh thổ phù hợp bối cảnh lịch sử. |
| `geography-visualization` | Bản đồ D3-geo + TopoJSON có giấy phép, xử lý thận trọng vùng tranh chấp. |

### Nhóm Giọng Đọc, Âm Thanh, Phụ Đề & Kiểm Định
| Skill | Vai trò chính |
| :--- | :--- |
| `voice-over` | Quản lý `TTSProvider`, xác minh vùng miền giọng đọc, chuẩn hóa `-16 LUFS / <= -1 dBTP`, đo FFprobe. |
| `subtitle` | Phụ đề tùy chọn (`none`, `minimal`, `standard`, `keyword`) + luôn xuất file `.srt` cho YouTube. |
| `audio-design` | Nhạc nền, SFX (11 danh mục), fade-in/out, audio ducking và kiểm tra giấy phép âm thanh. |
| `visual-quality-review` | Kiểm định mỹ thuật trực quan từng cảnh chống lỗi slide PowerPoint và thừa chữ. |
| `video-review` | QA kỹ thuật toàn diện trước & sau render (typecheck, lint, audio loudness, MP4 streams). |

## 3. Cách Antigravity Sử Dụng Skills
File `AGENTS.md` ở thư mục gốc quy định quy tắc điều phối: khi người dùng chỉ cung cấp một chủ đề video, Agent sẽ lần lượt kích hoạt đúng skill tương ứng với từng bước trong quy trình 14 bước.
