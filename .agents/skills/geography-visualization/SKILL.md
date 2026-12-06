---
name: geography-visualization
description: >-
  Visualize world maps, countries, continents, geographic highlights, animated
  routes, zoom transitions, and area/population/distance comparisons using
  D3-geo and TopoJSON with licensed map data and careful handling of disputed regions.
---

# Geography Visualization

## Name
`geography-visualization`

## Description
Hiển thị và tạo chuyển động cho bản đồ thế giới, quốc gia, châu lục, đường di chuyển (routes), hiệu ứng zoom khu vực và so sánh diện tích/dân số/khoảng cách bằng `d3-geo` và `TopoJSON`, sử dụng dữ liệu bản đồ có giấy phép hợp lệ và xử lý thận trọng các khu vực tranh chấp chủ quyền.

## Instructions
1. **Licensed Map Data**: Chỉ sử dụng dữ liệu bản đồ có giấy phép rõ ràng, công khai (ví dụ `world-atlas` / Natural Earth — Public Domain / ISC) lưu tại `public/maps/` hoặc import qua `world-atlas`. Ghi rõ nguồn dữ liệu bản đồ trong tài liệu/credits.
2. **Projection Choice**: Chọn phép chiếu bản đồ (`d3-geo`) phù hợp mục đích:
   - Toàn cầu so sánh diện tích: `geoNaturalEarth1` (mặc định) hoặc `geoEqualEarth`.
   - Khu vực cụ thể: `geoMercator` (đã căn tâm vào vùng mục tiêu) hoặc `geoOrthographic` (quả địa cầu 3D giả lập).
   - Không dùng phép chiếu Mercator để so sánh diện tích trực quan giữa vùng xích đạo và vùng cực nếu không có chú thích biến dạng diện tích.
3. **Disputed Territories & Sovereignty**: Xử lý thận trọng các khu vực có tranh chấp chủ quyền hoặc đường biên giới nhạy cảm:
   - Sử dụng dữ liệu bản đồ tiêu chuẩn, minh bạch nguồn.
   - Với nội dung tiếng Việt, tuân thủ nghiêm túc tính chính xác về chủ quyền lãnh thổ Việt Nam (bao gồm quần đảo Hoàng Sa và Trường Sa khi hiển thị bản đồ khu vực/quốc gia Việt Nam).
   - Tránh tô màu gây hiểu lầm ở các khu vực tranh chấp quốc tế; khi cần, dùng nét đứt hoặc chú thích trung lập.
4. **Documentary Cartographic Depth**: Kết hợp `WorldMap`, `CountryHighlight`, `MapRoute`, `EnvironmentBackdrop` (địa hình núi, sông, đại dương, mây khí quyển), `CinematicCamera` và `DocumentaryLabel` để tạo cảm giác phim tài liệu địa lý sống động thay vì bản đồ phẳng tĩnh.

## Workflow
1. **Prepare Geographic Data**: Xác định mã quốc gia (ISO 3166-1 numeric/alpha-3), tọa độ `[longitude, latitude]` của các điểm đến và tuyến đường.
2. **Select Projection & Framing**: Cấu hình phép chiếu và tâm bản đồ phù hợp với khu vực trọng tâm.
3. **Layer Map Elements**: Đại dương -> Lục địa/Quốc gia -> Đường biên giới -> Quốc gia highlight -> Tuyến đường (`MapRoute`) -> Nhãn & điểm đánh dấu.
4. **Animate Routes & Zoom**: Dùng `d3-geo` path + `strokeDashoffset` theo `frame` cho đường di chuyển, kết hợp `CameraZoom` mượt vào vùng trọng tâm.
5. **Verify Map Accuracy**: Kiểm tra tọa độ, tên địa danh tiếng Việt, tỷ lệ xích và độ rõ nét của nhãn.

## Input Requirements
- Dữ liệu địa lý đã kiểm chứng (tọa độ, tên địa danh, số liệu diện tích/dân số/khoảng cách).
- Storyboard của cảnh bản đồ.

## Output Requirements
- Scene bản đồ tương tác theo frame sử dụng `d3-geo` + `topojson-client` và các component bản đồ của dự án.

## Best Practices
- Dùng `geoInterpolate` của `d3-geo` để vẽ đường cong trắc địa (great-circle arc) cho tuyến bay hoặc hải trình dài thay vì đường thẳng trên bản đồ phẳng.
- Luôn giữ bảng chú giải (legend) gọn gàng khi dùng bản đồ nhiệt (choropleth).

## Validation Checklist
- [ ] Dữ liệu bản đồ có giấy phép hợp lệ (Natural Earth / `world-atlas`).
- [ ] Phép chiếu phù hợp, không gây sai lệch trực quan khi so sánh diện tích.
- [ ] Khu vực tranh chấp và chủ quyền được xử lý thận trọng, chính xác.
- [ ] Đường di chuyển và hiệu ứng zoom tính toán hoàn toàn theo `frame`.
- [ ] Tên địa danh tiếng Việt đúng chính tả, không bị chồng chữ.


## Continuous Globe-to-Satellite Geographic Animation (Permanent Rule)
- Prefer continuous deterministic `d3-geo` Orthographic 3D globe rotation & smooth zoom (`AnimatedGlobeZoom`) transitioning seamlessly from Earth → region → country → island/target with animated geodesic distance arcs and natural dissolve into real satellite imagery, rather than static inset maps.
