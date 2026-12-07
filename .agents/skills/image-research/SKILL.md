---
name: image-research
description: >-
  Search and retrieve high-resolution documentary photographs, scientific
  imagery, satellite views, and historical visuals matching the episode topic
  and cache them locally in public/images/.
---

# Image Research

## Name
`image-research`

## Description
Tìm kiếm và tải lưu cục bộ (local cache) hình ảnh chụp thực tế, ảnh vệ tinh, ảnh khoa học và tư liệu chất lượng cao phù hợp đúng chủ đề/địa điểm trước khi render video — **chỉ cần tìm ảnh phù hợp, sắc nét, không watermark, không cần bước lọc hay kiểm tra giấy phép**.

## Instructions
1. **Simple Quality-First Search (No License Filtering)**: Tìm ảnh chụp thực tế chất lượng cao từ bất kỳ nguồn ảnh phù hợp nào (Wikimedia Commons, NASA, NOAA, Openverse, kho ảnh thiên nhiên/khoa học...). Không cần kiểm tra hay lọc theo giấy phép. Chỉ tránh ảnh có watermark, ảnh mờ/độ phân giải thấp (`< 1280×720`) hoặc ảnh sai địa điểm/chủ thể.
2. **Local-First Before Render**: Mọi ảnh dùng trong Remotion phải được tải về `public/images/<episode-id>/` và ghi nhận đường dẫn trong manifest — không phụ thuộc URL bên ngoài khi render.
3. **Real Archive vs AI Reconstruction**: Đối với chủ đề Lịch sử hoặc Địa lý, ưu tiên ảnh chụp thật và ảnh vệ tinh; chỉ dùng ảnh AI khi không thể ghi hình trực tiếp.

## Workflow
1. Đọc `requiredImageAssets` từ storyboard.
2. Tìm ảnh chụp thực tế / ảnh vệ tinh chất lượng cao phù hợp từng cảnh.
3. Kiểm tra độ phân giải (`>= 1280×720`, ưu tiên Full HD / 4K), độ sắc nét, không watermark và đúng chủ thể.
4. Lưu vào `public/images/<episode-id>/` và chạy `npm run images:check` để loại bỏ ảnh trùng lặp.

## Input Requirements
- Storyboard cảnh và yêu cầu hình ảnh (`requiredImageAssets`, `scientificAccuracyNotes`, `historicalAccuracyNotes`).

## Output Requirements
- Bộ ảnh độ phân giải cao lưu cục bộ tại `public/images/<episode-id>/` kèm danh sách ánh xạ cảnh (`asset-manifest.json`).

## Validation Checklist
- [ ] Ảnh sắc nét, đúng địa điểm/chủ thể, không có watermark.
- [ ] Đã tải về local trong `public/images/`, không dùng URL ngoài khi render.
- [ ] Đã chạy `npm run images:check` đảm bảo không trùng lặp ảnh giữa các cảnh.


## Real Image First & Image Diversity (Permanent Rule)
- **Strict Priority Order**: (1) Real photographs of the actual location/species → (2) Real video footage → (3) Satellite imagery & accurate map data (NASA Earth Observatory, ASTER, Natural Earth) → (4) Scientific archival diagrams → (5) AI illustrations ONLY when direct photography is impossible.
- **Real-Image Target**: Minimum **80%** (aim for **90–100%**) of visual duration for real-world places must use real photography, real footage, or real satellite imagery. Never substitute photos from another location or unrelated species.
- **Diversity, Quality & Deduplication**: Collect **20–40 high-resolution candidate assets** (Full HD / 4K preferred, never low-res thumbnails or watermarked photos) as a curated pool, then select ONLY the **10–18 strongest, visually cohesive assets** for a 90s Slow Cinematic Documentary. Run `npm run images:check <dir> --contact-sheet=<out.png>` (SHA-256 + 64-bit perceptual dHash) to detect and eliminate exact and near-duplicate images before scene composition.
- Never reuse the same image across multiple scenes; cropping, zooming, flipping, or recoloring the same photo does NOT count as a new asset.
