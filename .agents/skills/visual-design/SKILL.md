---
name: visual-design
description: >-
  Establish cohesive animated educational documentary art direction, color
  harmony, lighting, minimal typography tokens, and visual hierarchy aligned
  with the project Design System (Visual-First 85/10/5).
---

# Visual Design

## Name
`visual-design`

## Description
Định hướng mỹ thuật tổng thể cho phim tài liệu hoạt hình giáo dục 2D (Animated Educational Documentary): phối hợp bảng màu, ánh sáng, phân cấp thị giác và typography tối giản từ `src/config/design-system.ts`.

> **Phân tách trách nhiệm**: Chi tiết dựng SVG nhiều lớp thuộc `vector-illustration`, bố cục điện ảnh thuộc `cinematic-composition`, bối cảnh nhiều lớp thuộc `environment-design`, nhân vật thuộc `character-design`.

## Instructions
1. **Documentary Art Direction**: Ưu tiên hình minh họa giàu chi tiết, chiều sâu ánh sáng và khí quyển; loại bỏ hoàn toàn thẩm mỹ slide thuyết trình, card UI dày đặc và màn hình chỉ có tiêu đề.
2. **Visual-First Hierarchy (85 / 10 / 5)**:
   - 85% sự chú ý dành cho hình ảnh & hoạt ảnh kể chuyện.
   - 10% dành cho số liệu, ký hiệu, đường chỉ dẫn (`DocumentaryLabel`).
   - 5% dành cho tiêu đề tối giản khi thật sự cần thiết.
3. **Color & Lighting Harmony**: Sử dụng bảng màu chủ đề + preset ánh sáng trong `src/config/design-system.ts`; đảm bảo độ tương phản giữa chủ thể chính và hậu cảnh.
4. **Original Identity**: Tham khảo tiêu chuẩn thẩm mỹ của phim tài liệu hoạt hình chuyên nghiệp nhưng không sao chép nhận diện thương hiệu hay nhân vật có bản quyền.

## Workflow
1. Chọn bảng màu và preset ánh sáng phù hợp chủ đề (`space`, `science`, `history`, `geography`, `nature`).
2. Định nghĩa ngôn ngữ màu sắc nhất quán cho các đối tượng xuyên suốt tập phim.
3. Kiểm tra độ hài hòa màu sắc và mật độ chữ tối thiểu.

## Input Requirements
- Storyboard và danh mục chủ đề tập phim.

## Output Requirements
- Đặc tả bảng màu, ánh sáng và quy tắc typography tối giản cho tập phim.

## Best Practices
- Dùng `DocumentaryLabel` thay cho các hộp card UI lớn khi cần gắn số liệu hoặc tên vật thể.

## Validation Checklist
- [ ] Tuân thủ định hướng Animated Educational Documentary và tỷ lệ 85/10/5.
- [ ] Không sao chép bản sắc của bất kỳ kênh YouTube cụ thể nào.
- [ ] Ánh sáng, độ tương phản và màu sắc hài hòa giữa các cảnh.
