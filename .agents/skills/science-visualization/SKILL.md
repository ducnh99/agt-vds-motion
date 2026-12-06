---
name: science-visualization
description: >-
  Visualize scientific phenomena, solar system and planetary orbits, cross-sections,
  physics concepts, and size/distance comparisons accurately with explicit scale
  disclaimers when not drawn to true scale.
---

# Science Visualization

## Name
`science-visualization`

## Description
Mô phỏng và trực quan hóa các hiện tượng khoa học, hệ Mặt Trời, quỹ đạo hành tinh, cấu tạo mặt cắt vật thể, hiện tượng vật lý và so sánh kích thước/khoảng cách bằng đồ họa vector 2D chuẩn xác, luôn ghi rõ khi hình minh họa không đúng tỷ lệ thực tế.

## Instructions
1. **Scale Transparency (Bắt buộc)**: Trong thiên văn và vật lý (ví dụ Hệ Mặt Trời hoặc cấu tạo nguyên tử), tỷ lệ thật thường không thể hiển thị đồng thời trên một khung hình. Bất cứ khi nào sử dụng tỷ lệ nén/logarit hoặc minh họa ước lệ, **bắt buộc** hiển thị chú thích rõ ràng trên khung hình (ví dụ: `"*Minh họa không theo tỷ lệ thực tế"`).
2. **Accurate Geometry & Direction**:
   - Quỹ đạo hành tinh trong Hệ Mặt Trời chuyển động ngược chiều kim đồng hồ khi nhìn từ cực Bắc hoàng đạo.
   - Tốc độ góc tương đối của hành tinh trong gần Mặt Trời nhanh hơn hành tinh ngoài (phản ánh định luật Kepler III ở mức trực quan).
3. **Documentary Visual-First Science**: Ưu tiên mô phỏng giàu chi tiết với ánh sáng, khí quyển, hiệu ứng plasma/hạt và môi trường không gian (`DetailedSun`, `DetailedEarth`, `LightBeamSequence`, `SpaceEnvironment`, `DocumentaryLabel`, `SolarSystem`, `CrossSection`) thay vì sơ đồ hình học đơn sơ hay thẻ chữ dài.
4. **Minimal Crisp Annotations**: Chỉ hiển thị số liệu, đơn vị (`km`, `AU`, `km/s`, `°C`) và đường chỉ dẫn gọn (`DocumentaryLabel`); không dùng đoạn văn giải thích dài trên khung hình.
5. **Step-by-Step Mechanism**: Khi giải thích hiện tượng vật lý/tự nhiên (như hiệu ứng nhà kính, động đất, quang hợp), tách thành các bước nhân quả tuần tự thay vì hiển thị mọi mũi tên cùng một lúc.

## Workflow
1. **Verify Scientific Parameters**: Lấy thông số đã kiểm chứng từ `content-research` (bán kính, khoảng cách, chu kỳ, thành phần cấu tạo).
2. **Choose Visual Model**: Chọn mô hình phù hợp (mặt cắt `CrossSection`, mô phỏng quỹ đạo `SolarSystem`, so sánh `SizeComparison`/`DistanceComparison`, hoặc sơ đồ lực/năng lượng).
3. **Decide Scale Mode**: Xác định `trueScale` hay `illustrativeScale`. Nếu là `illustrativeScale`, bật cờ hiển thị disclaimer.
4. **Build & Label**: Triển khai bằng SVG/D3 kết hợp animation theo frame.
5. **Scientific Sanity Check**: Kiểm tra hướng quay, thứ tự lớp cấu tạo, đơn vị và nhãn tiếng Việt.

## Input Requirements
- Dữ liệu khoa học đã kiểm chứng từ `content-research`.
- Storyboard của cảnh khoa học.

## Output Requirements
- Scene hoặc component trực quan hóa khoa học có tham số rõ ràng, nhãn đơn vị chuẩn xác và chú thích tỷ lệ (nếu cần).

## Best Practices
- Dùng bảng màu phân biệt rõ các lớp trong `CrossSection` (ví dụ lõi trong, lõi ngoài, lớp phủ, vỏ Trái Đất).
- Với so sánh kích thước cực lớn, sử dụng kỹ thuật camera zoom liên tục hoặc so sánh bắc cầu từng cặp.

## Validation Checklist
- [ ] Thứ tự vật thể/lớp cấu tạo và chiều chuyển động đúng khoa học.
- [ ] Đơn vị đo lường chính xác và nhất quán.
- [ ] Có nhãn `"Minh họa không theo tỷ lệ thực tế"` (hoặc tương đương) khi không vẽ đúng tỷ lệ thật.
- [ ] Không có nhãn bị chồng lấn nhau trên khung hình.
- [ ] Sử dụng lại các component khoa học hiện có khi phù hợp.


## Hybrid Scientific, Geological, Biological & Environmental Overlays (Permanent Rule)
- Combine authentic photography with synchronized deterministic scientific overlays (fog harvesting, water storage, karst cross-sections, monsoon wind/sand transport, tectonic isolation timelines) grounded strictly in verified peer-reviewed science.
- Clearly distinguish simulated geological time-lapses (e.g., `20 triệu năm trước → Hiện tại`) from real-time phenomena without fabricating unverified dates.

### Reusable Responsive (16:9 & 9:16) Scientific Animation Components (`src/components/hybrid/`)
- **`EvaporationMineralBasin`**: Cross-section geological/hydrological model of volcanic mineral runoff into a closed endorheic rift basin, animated heat evaporation vapor, sodium carbonate salt precipitation, and pH concentration meter (supports native Landscape 16:9 and Portrait 9:16 layouts via `useResponsiveLayout()`).
- **`MicroscopicPigmentOverlay`**: Macro-to-micro illustrative optical lens expanding smoothly over an authentic wide photograph to visualize extremophile microorganisms (*Haloarchaea*, cyanobacteria *Arthrospira*) and carotenoid pigment emission, then zooming cleanly back out.
- **`MineralCrystallizationOverlay`**: Respectful, material-level 3-stage crystallization overlay demonstrating natural alkaline salt crusting and dehydration/preservation (used to debunk sensational "instant petrification" myths with verified geochemistry rather than graphic imagery).
- **`FlamingoEcosystemOverlay`**: Dual-mode ecological adaptation overlay (`feeding` mode for *Arthrospira* filter-feeding currents; `sanctuary` mode for alkaline predator-barrier moat rings and population share indicators).
- **Remotion `TransitionSeries` Timing Rule**: Always pass an explicit `durationInFrames` prop from the parent composition into every hybrid scientific animation component rendered inside `<TransitionSeries.Sequence>`, because `useVideoConfig().durationInFrames` returns the total composition duration rather than the sequence duration.
