# Design System & Motion Language

Toàn bộ chuẩn hình ảnh và chuyển động được quản lý tập trung tại `src/config/design-system.ts` và `src/animations/presets.ts`.

## 1. Phong Cách Chủ Đạo (Animated Educational Documentary)
- **Visual-First (85 / 10 / 5)**: 85% hình ảnh & hoạt ảnh kể chuyện, 10% số liệu/ký hiệu/nhãn gọn (`DocumentaryLabel`), 5% tiêu đề tối giản *(không tính phụ đề tùy chọn)*.
- **Rich 2D Documentary**: Đồ họa vector nhiều lớp, ánh sáng, bóng đổ, khí quyển, môi trường đa tầng và chuyển động camera điện ảnh; loại bỏ bố cục slide thuyết trình / card UI.
- Không sao chép bản sắc riêng hay nhân vật có bản quyền của bất kỳ kênh YouTube cụ thể nào.

## 2. Bảng Màu Theo Chủ Đề (`COLOR_PALETTES`)
- `default`: Modern Educational (xanh dương sáng & vàng hổ phách trên nền navy sâu).
- `space`: Deep Cosmos (tím/xanh vũ trụ & vàng Mặt Trời trên nền đêm sâu `#060918`).
- `science`: Clean Laboratory (xanh ngọc teal `#2DD4BF` & hồng san hô).
- `history`: Archival Chronicle (vàng đồng `#EAB308`, nâu trầm ấm).
- `geography`: Cartographic Atlas (xanh ngọc lục bảo `#34D399` & cam định tuyến).
- `nature`: Living Biosphere (xanh lá tự nhiên `#4ADE80` & vàng nắng).

## 3. Typography & Tiếng Việt (`TYPOGRAPHY`)
- Font ưu tiên: `"Be Vietnam Pro", "Inter", "Segoe UI", system-ui, sans-serif` — hiển thị rõ nét toàn bộ dấu tiếng Việt.
- Monospace cho số liệu/niên đại: `"JetBrains Mono", "Cascadia Code", monospace` kết hợp `fontVariantNumeric: "tabular-nums"`.

## 4. Vùng An Toàn (`SAFE_AREAS`)
- **Landscape (`1920×1080`)**: top `72px`, bottom `84px`, left/right `96px`, subtitle bottom `56px`.
- **Portrait (`1080×1920`)**: top `220px`, bottom `320px`, left/right `64px`, subtitle bottom `240px` (tránh UI của Shorts/Reels/TikTok).
- **Square (`1080×1080`)**: top `64px`, bottom `96px`, left/right `64px`, subtitle bottom `56px`.

## 5. Motion Presets (`src/animations/presets.ts`)
- **Springs**: `snappy`, `smooth`, `gentle`, `pop`.
- **Easings**: `standard`, `decelerate`, `accelerate`, `dramatic`, `linear`.
- **Seeded RNG**: `createSeededRandom(seed)` đảm bảo mọi hiệu ứng hạt/sao hoàn toàn deterministic.
