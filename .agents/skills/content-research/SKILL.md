---
name: content-research
description: >-
  Research educational video topics (science, space, world history, geography,
  nature, natural phenomena, general knowledge), verify facts from authoritative
  sources, distinguish facts from hypotheses, and record structured references.
  Use at the start of any new episode before script-writing.
---

# Content Research

## Name
`content-research`

## Description
Nghiên cứu chủ đề video giáo dục từ nguồn đáng tin cậy, kiểm chứng dữ liệu khoa học, lịch sử và địa lý, phân biệt rõ sự thật khoa học với giả thuyết hoặc thông tin chưa được xác minh, đồng thời lưu trữ danh sách nguồn tham khảo có cấu trúc. Tuyệt đối không tự bịa đặt số liệu hoặc sự kiện.

## Instructions
1. Xác định rõ phạm vi chủ đề, đối tượng khán giả mục tiêu (kiến thức phổ thông, dễ tiếp cận nhưng chính xác) và góc tiếp cận chính của video.
2. Ưu tiên các nguồn sơ cấp và tổ chức uy tín: NASA, ESA, USGS, NOAA, National Geographic, Britannica, Nature, Science, peer-reviewed journals, bảo tàng và viện nghiên cứu quốc gia.
3. Đối chiếu chéo ít nhất 2 nguồn độc lập cho mọi con số quan trọng (kích thước, khoảng cách, niên đại, dân số, tỷ lệ phần trăm).
4. Phân loại từng luận điểm thành 3 nhãn rõ ràng:
   - `verified_fact`: Đã được cộng đồng khoa học/lịch sử công nhận rộng rãi.
   - `hypothesis_or_theory`: Giả thuyết đang được nghiên cứu hoặc tranh luận học thuật.
   - `unverified_or_disputed`: Thông tin chưa có đồng thuận hoặc có tranh chấp.
5. Ghi nhận đầy đủ đơn vị đo lường (hệ SI làm chuẩn, kèm quy đổi trực quan nếu cần) và năm cập nhật dữ liệu.
6. Không bao giờ suy diễn hoặc bịa đặt số liệu khi thiếu nguồn; đánh dấu rõ điểm cần xác minh thêm.

## Workflow
1. **Receive Topic**: Phân tích chủ đề, phân loại danh mục (`science`, `space`, `history`, `geography`, `nature`, `phenomena`, `general`).
2. **Core Questions**: Liệt kê 5–8 câu hỏi trọng tâm mà video cần trả lời.
3. **Source Gathering**: Thu thập dữ liệu từ nguồn uy tín, ghi lại URL, tác giả/tổ chức, ngày xuất bản.
4. **Fact Verification**: Kiểm chứng chéo các số liệu, mốc thời gian, tên riêng và thuật ngữ khoa học.
5. **Claim Classification**: Gắn nhãn `verified_fact`, `hypothesis_or_theory`, hoặc `unverified_or_disputed`.
6. **Structure Output**: Xuất dữ liệu nghiên cứu theo đúng schema `research` và `references` của `EpisodeSchema`.

## Input Requirements
- Chủ đề video (topic) và mô tả ngắn.
- Danh mục nội dung (category).
- Thời lượng dự kiến (để xác định độ sâu thông tin).
- Ngôn ngữ mục tiêu (mặc định: `vi`).

## Output Requirements
- Bản tóm tắt nghiên cứu có cấu trúc JSON/Markdown tương thích với `Episode.research` và `Episode.references`:
  - `summary`: Tóm tắt tổng quan chủ đề.
  - `keyFacts`: Danh sách sự kiện/số liệu đã kiểm chứng kèm đơn vị và nguồn.
  - `hypotheses`: Danh sách giả thuyết hoặc nội dung còn tranh luận (nếu có).
  - `misconceptions`: Các hiểu lầm phổ biến cần làm rõ (nếu có).
  - `references`: Danh sách nguồn tham khảo (`title`, `source`, `url`, `accessedAt`, `reliability`).

## Best Practices
- Ghi chú rõ khi một số liệu là giá trị xấp xỉ (ví dụ: "~149,6 triệu km") thay vì số tuyệt đối.
- Chú thích rõ thuật ngữ tiếng Anh chuyên ngành cạnh bản dịch tiếng Việt khi cần thiết để đảm bảo độ chuẩn xác.
- Đối với chủ đề lịch sử hoặc địa lý nhạy cảm, trình bày trung lập dựa trên học thuật quốc tế và ghi chú bối cảnh.

## Validation Checklist
- [ ] Mọi số liệu, niên đại, khoảng cách đều có nguồn đáng tin cậy đi kèm.
- [ ] Không có thông tin bịa đặt hoặc suy diễn thiếu căn cứ.
- [ ] Đã phân biệt rõ `verified_fact`, `hypothesis_or_theory` và `unverified_or_disputed`.
- [ ] Đơn vị đo lường nhất quán (ưu tiên hệ mét/SI).
- [ ] Danh sách `references` đầy đủ và khớp với schema trong `src/types/episode.ts`.


## Documentary Authenticity & Geographic Accuracy (Permanent Rule)
- Prioritize authoritative primary sources (UNESCO World Heritage, IUCN, peer-reviewed journals, NASA/NOAA) for real-world locations and ecosystems.
- Verify exact coordinates, administrative jurisdiction, geological age/origin, and endemicity percentages before writing scripts; never invent statistics or exaggerate unverified claims.
- Cross-check whether visual subjects can be authentically documented via real photography/satellite imagery before finalizing the episode outline.
