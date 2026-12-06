# VDS Motion Studio

Hệ thống sản xuất video hoạt hình giáo dục 2D chuyên nghiệp, hướng tới tự động hóa bằng AI và khả năng tái sử dụng tài nguyên lâu dài. Dự án được xây dựng trên **Remotion**, **React**, **TypeScript**, **SVG**, **D3.js / d3-geo**, **TopoJSON**, **Zod**, và **FFmpeg**.

## Chủ Đề Phục Vụ
- Khám phá khoa học & giải thích hiện tượng tự nhiên.
- Khám phá vũ trụ & thiên văn học.
- Lịch sử thế giới & các nền văn minh.
- Địa lý, bản đồ & dữ liệu không gian.
- Thiên nhiên, động vật & kiến thức phổ thông.

## Khởi Động Nhanh

### 1. Cài đặt dependencies
```bash
npm install
npx remotion browser ensure
```

### 2. Mở Remotion Studio (Preview tương tác)
```bash
npm run studio
```
Hoặc `npm run dev` / `npm run preview`.

### 3. Kiểm tra chất lượng mã nguồn & dữ liệu Episode
```bash
npm run typecheck
npm run lint
npm run test
npm run validate:episodes
```

### 4. Tạo Giọng Đọc Nam Miền Bắc Local (VieNeu-TTS) & Kiểm Tra Mẫu Giọng
```bash
npm run vieneu:voices
npm run vieneu:samples
```

### 5. Tạo 6 Keyframe Preview & Contact Sheet (Demo V3 — Cinematic Semi-Realistic)
```bash
npm run preview:v3
```

### 6. Render Video Demo hoặc Episode Cụ Thể
```bash
npm run render
npm run render:episode -- episodes/sunlight-to-earth-v2.json
npm run render:still -- SunlightToEarthV3 93 output/demo-v3/previews/scene-1-sun.png
npm run audio:check -- output/sunlight-to-earth-v2.mp4
```

## Tài Liệu Dự Án
- [Kiến trúc hệ thống](docs/ARCHITECTURE.md)
- [Agent Skills (Official & Custom)](docs/SKILLS.md)
- [Danh mục 30 Reusable Components](docs/COMPONENTS.md)
- [Quy trình sản xuất video 14 bước](docs/VIDEO_WORKFLOW.md)
- [Hướng dẫn tạo Episode & Scene mới](docs/CREATE_EPISODE.md)
- [Design System & Motion Presets](docs/DESIGN_SYSTEM.md)
- [Hướng dẫn Preview, Render & Tích hợp TTS](docs/RENDERING.md)
