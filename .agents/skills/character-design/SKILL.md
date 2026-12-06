---
name: character-design
description: >-
  Design expressive, reusable 2D flat vector characters (scientists, historical
  figures, explorers, animals) with modular riggable SVG parts for animated
  educational documentaries without copying any copyrighted channel style.
---

# Character Design

## Name
`character-design`

## Description
Thiết kế nhân vật 2D vector (nhà khoa học, nhân vật lịch sử, nhà thám hiểm, động vật) theo phong cách phim tài liệu giáo dục hiện đại, có cấu trúc SVG phân tách bộ phận để dễ hoạt ảnh (đầu, tay, mắt, trang phục) và không sao chép phong cách đặc trưng của bất kỳ kênh YouTube nào.

## Instructions
1. **Original Documentary Style**: Thiết kế hình khối cân đối, tỷ lệ rõ ràng, đường nét tinh gọn, bảng màu hài hòa theo `src/config/design-system.ts`. Không sao chép hình tượng hay phong cách nhận diện độc quyền của kênh khác.
2. **Modular Riggable SVG Parts**: Chia nhân vật thành các nhóm `<g>` có điểm xoay (`transformOrigin`) hợp lý: `head`, `torso`, `leftArm`, `rightArm`, `eyes`, `accessories` để dễ thêm chuyển động thứ cấp (thở nhẹ, chớp mắt, chỉ tay, quay đầu) theo `frame`.
3. **Contextual Accuracy**: Trang phục, đạo cụ và đặc điểm ngoại hình phải phù hợp bối cảnh lịch sử, văn hóa hoặc sinh học của chủ đề.
4. **Silhouette Readability**: Nhân vật phải dễ nhận diện ngay cả khi thu nhỏ hoặc đặt trên nền phức tạp nhờ đường viền sáng (rim light) hoặc tương phản sắc độ với hậu cảnh.

## Workflow
1. Xác định vai trò nhân vật trong câu chuyện (nhân vật chính, nhân vật lịch sử, động vật minh họa).
2. Chọn bảng màu trang phục hài hòa với bảng màu cảnh nhưng vẫn nổi bật chủ thể.
3. Xây dựng SVG phân lớp có tham số biểu cảm / tư thế.
4. Kiểm tra tính dễ đọc ở cả góc rộng (`wide shot`) và cận cảnh (`close-up`).

## Input Requirements
- Bối cảnh chủ đề từ `content-research` và yêu cầu nhân vật từ `storyboard`.

## Output Requirements
- Component nhân vật SVG phân lớp tái sử dụng hoặc file minh họa nhân vật trong `public/svg/` / `public/images/`.

## Best Practices
- Giữ chuyển động nhân vật tinh tế, có chủ đích (nhịp thở chậm, cử chỉ minh họa ý tưởng) thay vì chuyển động lắc lư liên tục gây mất tập trung.

## Validation Checklist
- [ ] Thiết kế nguyên bản, không sao chép nhân vật hay bản sắc kênh khác.
- [ ] Phù hợp bối cảnh lịch sử/khoa học/tự nhiên.
- [ ] Các bộ phận SVG phân nhóm sạch, sẵn sàng cho animation theo `frame`.
- [ ] Nổi bật rõ trên nền môi trường của cảnh.
