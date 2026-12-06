---
name: script-writing
description: >-
  Write engaging, accurate Vietnamese educational video scripts with a strong
  hook, clear narrative arc, natural spoken narration, and duration-matched
  pacing. Use after content-research is complete.
---

# Script Writing

## Name
`script-writing`

## Description
Viết kịch bản video giáo dục bằng tiếng Việt tự nhiên, giàu sức gợi, có mở đầu (hook) thu hút, cấu trúc kể chuyện chặt chẽ và độ dài khớp với thời lượng video mục tiêu mà vẫn giữ trọn tính chính xác khoa học.

## Instructions
1. Chỉ sử dụng dữ liệu đã kiểm chứng từ bước `content-research`. Nếu nhắc đến giả thuyết, dùng ngôn ngữ chuẩn xác ("các nhà khoa học giả thuyết rằng...", "theo mô hình hiện tại...").
2. Áp dụng cấu trúc kể chuyện 4 phần:
   - **Hook (0–10%)**: Câu hỏi gây tò mò, sự thật bất ngờ hoặc hình ảnh tương phản mạnh.
   - **Setup / Context (10–25%)**: Đặt bối cảnh, định nghĩa khái niệm cốt lõi.
   - **Exploration / Explanation (25–85%)**: Triển khai từng ý chính theo mạch logic (từ tổng quan đến chi tiết, hoặc theo dòng thời gian/không gian).
   - **Takeaway / Outro (85–100%)**: Đúc kết thông điệp đọng lại và câu hỏi mở.
3. Viết văn phong nói (spoken Vietnamese), câu ngắn vừa phải (12–22 từ/câu), tránh câu ghép rườm rà khó đọc khi lồng tiếng.
4. Tính toán số từ theo tốc độ đọc chuẩn tiếng Việt:
   - Nhịp chậm / chiêm nghiệm: ~130–145 từ/phút.
   - Nhịp tiêu chuẩn giáo dục: ~150–165 từ/phút (~2.5–2.75 từ/giây).
   - Nhịp nhanh (Shorts/Reels): ~170–185 từ/phút.
5. Đánh dấu nhịp nghỉ `[pause 0.5s]` và từ khóa cần nhấn mạnh bằng `**từ khóa**` để hỗ trợ `voice-over` và `subtitle`.

## Workflow
1. **Review Research**: Đọc kỹ `keyFacts`, `hypotheses` và `misconceptions` từ bước `content-research`.
2. **Calculate Word Budget**: Nhân thời lượng mục tiêu (giây) với tốc độ đọc (~2.6 từ/giây) và trừ 10–15% cho khoảng lặng chuyển cảnh/hiệu ứng hình ảnh.
3. **Draft Hook & Outline**: Viết 2–3 phương án hook, chọn phương án sắc nét nhất và phác thảo dàn ý từng phân đoạn.
4. **Write Full Narration**: Viết lời thuyết minh hoàn chỉnh cho từng đoạn, kèm gợi ý hình ảnh ngắn gọn (`visualCue`).
5. **Read-Aloud Polish**: Kiểm tra nhịp điệu, lặp từ, dấu câu và cách phát âm thuật ngữ nước ngoài.
6. **Export Script**: Lưu theo cấu trúc `Episode.script` và `Episode.narration`.

## Input Requirements
- Kết quả nghiên cứu đã kiểm chứng từ `content-research`.
- Thời lượng mục tiêu (ví dụ: 15s, 60s, 300s).
- Định dạng video (`landscape`, `portrait`, `square`).
- Phong cách giọng điệu (ví dụ: truyền cảm hứng, khám phá, trang trọng, trẻ trung).

## Output Requirements
- Kịch bản phân đoạn tương thích `Episode.script`:
  - `hook`: Câu mở đầu.
  - `segments`: Mảng các phân đoạn gồm `id`, `title`, `narration`, `estimatedDurationSec`, `keywords`, `visualCue`.
  - `fullNarration`: Toàn văn lời thuyết minh.
  - `wordCount`: Tổng số từ.

## Best Practices
- Tránh mở đầu sáo rỗng ("Xin chào các bạn đã quay trở lại..."). Vào thẳng câu chuyện ở giây đầu tiên.
- Sử dụng phép so sánh trực quan cho các con số lớn (ví dụ: "đường kính lớn gấp 109 lần Trái Đất").
- Mỗi phân đoạn chỉ nên truyền tải 1 ý tưởng trọng tâm để hình ảnh 2D dễ minh họa.

## Validation Checklist
- [ ] Tổng số từ khớp với thời lượng video mục tiêu (sai số ±10%).
- [ ] Mọi thông tin khoa học/lịch sử khớp 100% với tài liệu `content-research`.
- [ ] Hook rõ ràng, xuất hiện trong 3–5 giây đầu.
- [ ] Câu văn tự nhiên khi đọc thành tiếng bằng tiếng Việt.
- [ ] Từ khóa quan trọng đã được đánh dấu cho bước tạo phụ đề và đồ họa.
