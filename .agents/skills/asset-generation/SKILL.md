---
name: asset-generation
description: >-
  Plan, produce, and organize multi-layer SVG, transparent PNG, and WebP visual
  assets for animated documentaries, including safe integration with authorized
  AI image generation tools while avoiding paid APIs and copyrighted media.
---

# Asset Generation

## Name
`asset-generation`

## Description
Lập kế hoạch, tạo mới và quản lý tài nguyên hình ảnh chất lượng cao (multi-layer SVG, PNG trong suốt, WebP) cho phim tài liệu hoạt hình 2D, hỗ trợ tích hợp công cụ tạo ảnh được cấp quyền trong môi trường Antigravity (`image-generator` subagent) mà không dùng API trả phí hay tải ảnh bản quyền không rõ nguồn gốc.

## Instructions
1. **Asset Priority Hierarchy**:
   - **Ưu tiên 1 (Vector SVG tham số hóa)**: Dùng React + SVG (`src/components/`) cho các đối tượng cần hoạt ảnh chi tiết từng bộ phận (Mặt Trời, Trái Đất, tia sáng, cơ chế vật lý, bản đồ, biểu đồ).
   - **Ưu tiên 2 (Raster PNG/WebP minh họa chi tiết)**: Dùng cho bối cảnh phức tạp, kết cấu (textures), nhân vật lịch sử/sinh vật cần độ chi tiết cao. Lưu trong `public/images/<episode-id>/` và hiển thị qua component `LayeredIllustration` (`staticFile`).
2. **Authorized AI Image Generation**:
   - Nếu môi trường Antigravity cung cấp subagent `image-generator` được cấp quyền, có thể gọi để tạo minh họa phong cách flat 2D editorial documentary nhất quán với bảng màu `src/config/design-system.ts`.
   - **Tuyệt đối không** tự gọi API tạo ảnh trả phí bên ngoài và **không** tải hình ảnh có bản quyền không rõ nguồn gốc từ Internet.
3. **Asset Metadata & Licensing**: Mọi tài nguyên tĩnh đưa vào `public/images/` hoặc `public/svg/` phải được khai báo trong `episode.assets[]` với `id`, `type`, `path`, `license` rõ ràng.

## Workflow
1. Đọc danh sách `requiredAssets` từ `storyboard`.
2. Phân loại tài nguyên nào dựng bằng multi-layer SVG component, tài nguyên nào tạo bằng ảnh PNG/WebP.
3. Tạo và lưu đúng thư mục (`src/components/` cho SVG động, `public/images/<episode-id>/` cho PNG/WebP).
4. Tích hợp vào scene bằng `LayeredIllustration` có hỗ trợ parallax, mask và ánh sáng.

## Input Requirements
- Danh sách `requiredAssets` từ `storyboard` và bảng màu từ `src/config/design-system.ts`.

## Output Requirements
- Bộ tài nguyên SVG/PNG/WebP sạch, nhất quán phong cách và có khai báo `license` trong episode JSON.

## Best Practices
- Khi tạo ảnh minh họa bằng `image-generator`, luôn chỉ rõ phong cách `"modern 2D flat vector educational documentary illustration, clean shapes, rich lighting, no text, no watermark"` để hòa hợp tuyệt đối với đồ họa SVG của dự án.

## Validation Checklist
- [ ] Không có tài nguyên vi phạm bản quyền hoặc gọi API trả phí chưa được phép.
- [ ] Tất cả asset có độ phân giải đủ nét cho `1920x1080` (hoặc `1080x1920`).
- [ ] Ảnh/SVG hòa hợp bảng màu với Design System.
- [ ] Đã khai báo đầy đủ trong `episode.assets[]`.
