---
name: history-visualization
description: >-
  Visualize historical events, chronological timelines, civilizations,
  historical figures, and territorial changes over time with historical
  accuracy and cultural sensitivity.
---

# History Visualization

## Name
`history-visualization`

## Description
Minh họa các sự kiện lịch sử, xây dựng dòng thời gian (timeline), tái hiện các nền văn minh, nhân vật lịch sử và sự thay đổi lãnh thổ theo thời gian với bối cảnh chính xác và cách thể hiện trung lập, giàu tính giáo dục.

## Instructions
1. **Chronological Rigor**: Ghi rõ hệ thống niên đại (`TCN` / `CN`, hoặc `BCE` / `CE`). Khi niên đại chỉ mang tính ước lượng khảo cổ, ghi rõ tiền tố `"khoảng"` / `"~"`.
2. **Historical Context Accuracy**: Trang phục, kiến trúc, công cụ, bản đồ và chữ viết minh họa phải phù hợp đúng thời kỳ và nền văn minh (tránh lỗi anachronism — đưa vật thể hiện đại hoặc sai thời kỳ vào cảnh lịch sử).
3. **Documentary Historical Immersion**: Kết hợp `EnvironmentBackdrop` (bối cảnh thành cổ, đền đài, lâu đài, thuyền buồm, địa hình) với `Timeline`, `WorldMap`, `CountryHighlight`, `MapRoute` và `DocumentaryLabel` thay vì chỉ hiển thị chữ và niên đại trên nền trống.
4. **Territorial Changes**: Khi thể hiện ranh giới cổ đại, sử dụng vùng ảnh hưởng mờ hoặc đường nét đứt cho các biên giới không xác định tuyệt đối trong lịch sử cổ đại.
5. **Respectful Representation**: Minh họa nhân vật lịch sử theo phong cách vector 2D trang trọng, tránh biếm họa hóa các nhân vật/biểu tượng văn hóa nhạy cảm.

## Workflow
1. **Extract Chronology**: Sắp xếp các mốc thời gian và sự kiện đã kiểm chứng từ `content-research`.
2. **Select Visual Palette**: Chọn bảng màu chủ đề lịch sử (`history` theme trong `src/config/design-system.ts`: giấy da ấm, vàng đồng, đỏ son, xanh lam cổ điển).
3. **Structure Timeline & Maps**: Xây dựng cấu trúc `Timeline` kết hợp `WorldMap` hoặc thẻ sự kiện để khán giả luôn nắm được "khi nào" và "ở đâu".
4. **Animate Progression**: Tạo chuyển động tịnh tiến theo trục thời gian, highlight mốc hiện tại và làm mờ các mốc đã qua.
5. **Historical Review**: Rà soát tên riêng, niên đại, bản đồ và chi tiết văn hóa.

## Input Requirements
- Dữ liệu lịch sử đã kiểm chứng (mốc thời gian, địa điểm, nhân vật, nguồn).
- Storyboard của cảnh lịch sử.

## Output Requirements
- Scene lịch sử sử dụng `Timeline`, biểu tượng văn minh, hoặc hoạt ảnh lãnh thổ với niên đại chuẩn xác.

## Best Practices
- Đặt một thanh tiến độ niên đại nhỏ ở góc trên hoặc dưới khi video trải dài qua nhiều thế kỷ để khán giả không bị mất phương hướng.
- Kết hợp hình ảnh nguyên nhân -> kết quả để người xem hiểu mạch lịch sử thay vì chỉ liệt kê năm tháng.

## Validation Checklist
- [ ] Mọi niên đại đều ghi rõ `TCN`/`CN` (khi cần) và khớp nguồn nghiên cứu.
- [ ] Không có lỗi sai thời kỳ (anachronism) trong đồ họa minh họa.
- [ ] Ranh giới lãnh thổ cổ đại phản ánh đúng giai đoạn được nhắc đến.
- [ ] Font chữ và bảng màu nhất quán với chủ đề lịch sử trong Design System.
- [ ] Chuyển động timeline mượt mà, đủ thời gian đọc mốc sự kiện.
