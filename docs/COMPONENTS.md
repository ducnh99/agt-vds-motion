# Danh Mục 30 Reusable Components

Tất cả component nằm tại `src/components/` và được export tập trung qua `src/components/index.ts`. Mọi component đều viết bằng TypeScript, hoạt động hoàn toàn theo `frame` và tương thích với render deterministic.

## Nhóm Chữ & Số Liệu
1. `AnimatedText` — Hiệu ứng xuất hiện chữ (`fade-up`, `fade-in`, `scale-in`, `typewriter`).
2. `AnimatedCounter` — Đếm số mượt theo định dạng số Việt Nam (`vi-VN`).
3. `AnimatedNumber` — Thẻ KPI kết hợp số đếm, đơn vị và nhãn mô tả.
4. `AnimatedTitle` — Tiêu đề chuẩn gồm kicker, tiêu đề chính, thanh nhấn và phụ đề.

## Nhóm Vector & Hiệu Ứng Nền
5. `AnimatedArrow` — Mũi tên SVG thẳng hoặc cong tự vẽ theo frame.
6. `AnimatedLine` — Đường thẳng SVG tự vẽ theo frame (hỗ trợ nét đứt).
7. `AnimatedIcon` — Biểu tượng SVG tích hợp (`star`, `planet`, `compass`, `atom`, `clock`, `leaf`, `spark`) với hiệu ứng spring/pulse/rotate.
8. `AnimatedBackground` — Nền vũ trụ sao lấp lánh (`cosmos`), lưới động (`grid`), hoặc gradient theo theme.
9. `ParticleEffect` — Hệ hạt trôi nổi dùng seeded RNG deterministic.

## Nhóm Camera & Chuyển Cảnh
10. `CameraZoom` — Phóng to / thu nhỏ khung hình mượt theo easing.
11. `CameraPan` — Lia máy theo trục X/Y.
12. `ParallaxLayer` — Tạo chiều sâu 2.5D giữa hậu cảnh, trung cảnh và tiền cảnh.
13. `SceneTransition` — Hiệu ứng chuyển cảnh (`fade`, `slide-left`, `slide-right`, `slide-up`, `wipe-right`, `zoom`, `cut`).

## Nhóm Địa Lý & Lịch Sử (D3-geo + TopoJSON)
14. `WorldMap` — Bản đồ thế giới dùng `d3-geo` (`geoNaturalEarth1`, `geoEqualEarth`, `geoMercator`) và dữ liệu `world-atlas` (Natural Earth).
15. `CountryHighlight` — Tô sáng và gắn nhãn quốc gia theo mã ISO 3166-1 numeric.
16. `MapRoute` — Vẽ đường di chuyển cong trắc địa (`geoInterpolate`) theo frame.
17. `Timeline` — Dòng thời gian lịch sử với các mốc xuất hiện tuần tự (stagger).

## Nhóm Biểu Đồ & So Sánh Khoa Học
18. `BarChart` — Biểu đồ cột SVG animation bằng spring.
19. `LineChart` — Biểu đồ đường có vùng tô và clip reveal theo frame.
20. `PieChart` — Biểu đồ tròn / donut kèm chú giải phần trăm.
21. `SizeComparison` — So sánh kích thước các thiên thể/vật thể kèm chú thích tỷ lệ.
22. `DistanceComparison` — Minh họa khoảng cách giữa hai đối tượng kèm nhãn đơn vị.

## Nhóm Thiên Văn & Cấu Tạo
23. `SolarSystem` — Mô phỏng Hệ Mặt Trời 8 hành tinh quay ngược chiều kim đồng hồ kèm chú thích tỷ lệ.
24. `Planet` — Vẽ hành tinh vector với gradient ánh sáng, vành đai (như Sao Thổ) và nhãn tiếng Việt.
25. `Orbit` — Đường quỹ đạo elip cho hành tinh.
26. `CrossSection` — Mặt cắt lớp cấu tạo vật thể/hành tinh kèm đường chỉ dẫn.

## Nhóm Phụ Đề, Âm Thanh & Đóng Gói Video
27. `Subtitle` — Phụ đề tiếng Việt tùy chọn (`none` | `minimal` | `standard` | `keyword`), đồng bộ theo frame và safe area.
28. `AudioTrack` — Quản lý track âm thanh với `fadeInFrames`, `fadeOutFrames` và `duckingRanges`.
29. `Intro` — Màn hình mở đầu chuẩn giáo dục.
30. `Outro` — Màn hình kết thúc kèm lời kêu gọi hành động và nguồn trích dẫn.

## Nhóm Phim Tài Liệu Điện Ảnh & Minh Họa Nâng Cao (Documentary V2)
31. `CinematicCamera` — Hệ thống camera 2D điện ảnh (`establishing`, `wide`, `close-up`, `top-down`, `tracking`, `dolly-in`, `dolly-out`, `pan`) có organic drift và focus-pull blur.
32. `SpaceEnvironment` — Môi trường vũ trụ đa lớp (tinh vân nhiều sắc độ, 3 tầng sao parallax, dải Ngân Hà, bụi sáng tiền cảnh, vignette).
33. `EnvironmentBackdrop` — Bối cảnh nhiều tầng tái sử dụng cho `space`, `history`, `geography`, `nature`.
34. `LayeredIllustration` — Kết hợp đa lớp SVG và ảnh PNG/WebP trong suốt với parallax, blend modes và đổ bóng.
35. `DetailedSun` — Mặt Trời vector nhiều lớp với nhật hoa volumetric, tia nắng xoay, tai lửa plasma động và tế bào quang cầu.
36. `DetailedEarth` — Trái Đất vector nhiều lớp với đại dương, lục địa, mây trôi, khí quyển xanh, bóng ngày/đêm động (`sunlightIntensity`) và Mặt Trăng.
37. `LightBeamSequence` — Luồng ánh sáng volumetric kèm sóng điện từ dao động, hạt sáng và đầu photon phát sáng.
38. `DocumentaryLabel` — Nhãn số liệu/đơn vị tối giản theo nguyên tắc Visual-First (đường chỉ dẫn mảnh + số liệu gọn, không hộp card).
