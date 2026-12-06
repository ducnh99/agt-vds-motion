---
name: image-research
description: >-
  Search and retrieve high-resolution documentary photographs, scientific
  imagery, and historical archives from authorized open sources (NASA Image
  Library, Wikimedia Commons, Natural Earth, open museums) and cache locally.
---

# Image Research

## Name
`image-research`

## Description
Tìm kiếm, kiểm chứng và tải lưu cục bộ (local cache) hình ảnh khoa học, tư liệu lịch sử và ảnh địa lý chất lượng cao từ các nguồn mở chính thức (`NASA Image and Video Library`, `Wikimedia Commons`, `Natural Earth`, kho bảo tàng mở) trước khi render video.

## Instructions
1. **Authorized Sources Only**: Sử dụng `searchNasaImageLibrary()` và `searchWikimediaCommons()` trong `src/utils/image-assets.ts` hoặc nguồn công cộng có giấy phép rõ ràng (Public Domain, CC0, CC-BY). Tuyệt đối không lấy ảnh ngẫu nhiên từ Google Images hoặc ảnh có watermark.
2. **Local-First Before Render**: Mọi ảnh dùng trong Remotion phải được tải về `public/images/<episode-id>/` và đăng ký đầy đủ 15 trường metadata trong `public/images/catalog.json` — không phụ thuộc URL bên ngoài khi render.
3. **Real Archive vs AI Reconstruction**: Đối với chủ đề Lịch sử, luôn phân biệt rõ ảnh tư liệu thật (`historical-archive`) với ảnh tái dựng bằng AI (`ai-illustration`). Đối với Địa lý, không dùng AI thay thế dữ liệu bản đồ chính xác.

## Workflow
1. Đọc `requiredImageAssets` từ storyboard.
2. Tìm ảnh thật từ NASA / Wikimedia trước khi cân nhắc tạo ảnh AI.
3. Kiểm tra độ phân giải (>= 1920x1080 cho nền 16:9), tính chính xác khoa học và giấy phép.
4. Lưu vào `public/images/<episode-id>/` và cập nhật `public/images/catalog.json`.

## Input Requirements
- Storyboard cảnh và yêu cầu hình ảnh (`requiredImageAssets`, `scientificAccuracyNotes`, `historicalAccuracyNotes`).

## Output Requirements
- File ảnh độ phân giải cao lưu cục bộ kèm metadata 15 trường hợp lệ trong `public/images/catalog.json`.

## Validation Checklist
- [ ] Ảnh không có watermark và có nguồn gốc rõ ràng.
- [ ] Đã tải về local trong `public/images/`, không dùng URL ngoài khi render.
- [ ] Đã lưu đủ 15 trường metadata trong `public/images/catalog.json`.


## Real Image First & Image Diversity (Permanent Rule)
- **Strict Priority Order**: (1) Verified real photographs of the actual location/species → (2) Verified real video footage → (3) Satellite imagery & accurate map data (NASA Earth Observatory, ASTER, Natural Earth) → (4) Scientific archival diagrams → (5) AI illustrations ONLY when direct photography is impossible.
- **Real-Image Target**: Minimum **80%** (aim for **90–100%**) of visual duration for real-world places must use verified real photography, real footage, or real satellite imagery. Never substitute photos from another location or unrelated species.
- **Diversity, Quality & Deduplication**: Collect **30–40 high-resolution candidate assets** (Full HD / 4K preferred, never low-res thumbnails or watermarked photos) as a curated pool, then select ONLY the **12–18 strongest, visually cohesive assets** for a 90s Slow Cinematic Documentary (prioritizing visual quality & viewer comfort over raw image count). Run `npm run images:check <dir> --contact-sheet=<out.png>` (SHA-256 + 64-bit perceptual dHash) to detect and eliminate exact and near-duplicate images before scene composition.
- Never reuse the same image across multiple scenes; cropping, zooming, flipping, or recoloring the same photo does NOT count as a new asset.
