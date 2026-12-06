---
name: environment-design
description: >-
  Design immersive multi-layer 2D environments (Space, History, Geography,
  Nature) with far background, midground, foreground framing, atmospheric depth,
  and lighting effects for animated educational documentaries.
---

# Environment Design

## Name
`environment-design`

## Description
Thiết kế bối cảnh môi trường giàu chiều sâu cho từng chủ đề video (`Space`, `History`, `Geography`, `Nature`) theo cấu trúc đa lớp (far background, background, midground, foreground, atmospheric & lighting effects) để mọi cảnh đều sống động và có không gian thực thụ.

## Instructions
1. **No Empty Flat Backgrounds**: Không đặt chủ thể trên nền một màu đơn điệu hoặc vài chấm trắng thưa thớt. Mỗi cảnh phải có môi trường đúng chủ đề.
2. **Domain Environment Libraries**:
   - **Space**: Tinh vân sâu (nebula clouds), dải sao đa tầng với parallax, dải bụi vũ trụ, thiên hà xa, tiểu hành tinh/hành tinh bóng mờ ở trung cảnh, quầng sáng (lens/corona glow) và hạt bụi sáng tiền cảnh (`SpaceEnvironment`).
   - **History**: Bầu trời cổ điển, dãy núi/đường chân trời xa, hình bóng thành cổ/đền đài/lâu đài/thuyền buồm ở trung cảnh, sương mù khí quyển và ánh sáng hoàng hôn/bình minh.
   - **Geography**: Địa hình núi non, sông ngòi, đại dương có độ sâu, đường đồng mức tinh tế, mây trôi và lớp bản đồ địa hình.
   - **Nature**: Hệ sinh thái nhiều tầng (bầu trời/đại dương, tán cây/rạn san hô, thực vật tiền cảnh, tia nắng xuyên tầng và hạt phấn/bọt khí).
3. **Atmospheric Perspective**: Vật thể càng ở xa càng giảm độ tương phản, sắc độ ngả dần về màu bầu trời/tinh vân nền; vật thể ở tiền cảnh đậm nét hơn và di chuyển nhanh hơn khi camera pan/dolly.
4. **Reuse Environment Components**: Ưu tiên tái sử dụng và mở rộng `SpaceEnvironment` và `EnvironmentBackdrop` trong `src/components/`.

## Workflow
1. Chọn loại môi trường phù hợp chủ đề tập phim.
2. Xây dựng tối thiểu 4 lớp: Far Background → Midground → Atmospheric/Lighting → Foreground particles.
3. Gắn chuyển động tinh tế cho môi trường (sao nhấp nháy, tinh vân trôi chậm, mây bay, bụi ánh sáng) để cảnh luôn có sức sống.

## Input Requirements
- Chủ đề cảnh, bảng màu theme và hướng camera từ `storyboard`.

## Output Requirements
- Môi trường đa lớp hoàn chỉnh tích hợp trong scene thông qua `SpaceEnvironment` hoặc `EnvironmentBackdrop`.

## Best Practices
- Giữ độ tương phản của hậu cảnh thấp hơn chủ thể chính ít nhất 30–40% để chủ thể luôn nổi bật ngay lập tức.

## Validation Checklist
- [ ] Môi trường có đủ chiều sâu đa lớp (far background, midground, foreground, lighting).
- [ ] Phù hợp bối cảnh khoa học/lịch sử/địa lý/thiên nhiên của cảnh.
- [ ] Không tranh chấp sự chú ý với chủ thể chính.
- [ ] Có chuyển động môi trường nhẹ nhàng, deterministic.
