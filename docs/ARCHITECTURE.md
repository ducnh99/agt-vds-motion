# Kiến Trúc Hệ Thống (Architecture)

VDS Motion Studio được thiết kế theo kiến trúc **modular, deterministic, data-driven** nhằm tái sử dụng tối đa đồ họa vector, chuyển động và cấu trúc tập phim.

## Cấu Trúc Thư Mục

```text
d:\VDS\
├── .agents/
│   ├── skills/               # 14 Official Remotion Skills + 12 Custom Skills
│   └── rules/                # Project rules (nếu mở rộng)
├── AGENTS.md                 # Hướng dẫn điều phối Agent cấp dự án
├── episodes/                 # Dữ liệu từng video dạng JSON (validated bằng Zod)
├── public/
│   ├── assets/               # Tài nguyên dùng chung
│   ├── audio/                # Voice-over, BGM, SFX (kèm giấy phép rõ ràng)
│   ├── fonts/                # Font chữ địa phương (nếu cần self-host)
│   ├── images/               # Hình ảnh raster (khi cần)
│   ├── maps/                 # Dữ liệu bản đồ bổ sung (GeoJSON / TopoJSON)
│   └── svg/                  # Tài nguyên SVG tĩnh
├── src/
│   ├── animations/           # Presets easing, spring, seeded RNG
│   ├── components/           # 30 reusable 2D motion & visualization components
│   ├── compositions/         # Remotion compositions lắp ghép từ scenes
│   ├── config/               # Cấu hình video (resolution/fps) & Design System
│   ├── scenes/               # Các scene chuyên biệt theo từng episode
│   ├── templates/            # EducationalVideoTemplate (nền, hạt, phụ đề, audio)
│   ├── types/                # TypeScript types & Zod schemas (Episode, Scene)
│   ├── utils/                # TTS abstraction, SRT/JSON subtitles, tests
│   ├── Root.tsx              # Đăng ký toàn bộ compositions
│   └── index.ts              # Remotion entry point
├── scripts/                  # Scripts tự động hóa (validate, render episode/still)
├── docs/                     # Tài liệu kỹ thuật & vận hành
└── output/                   # Video MP4 và ảnh still sau khi render
```

## Nguyên Tắc Kỹ Thuật Cốt Lõi
1. **Deterministic Rendering**: 100% chuyển động dựa trên `useCurrentFrame()` và `useVideoConfig()`, kết hợp `createSeededRandom()` cho các hiệu ứng ngẫu nhiên có kiểm soát.
2. **Schema-First Data**: Mọi dữ liệu episode được kiểm chứng bằng `EpisodeSchema` (`src/types/episode.ts`) trước khi render, giúp dễ dàng kết nối backend hoặc pipeline tự động trong tương lai.
3. **Separation of Concerns**:
   - `episodes/*.json`: Nội dung, nghiên cứu, kịch bản, storyboard, phụ đề, cấu hình render.
   - `src/components/`: Thành phần đồ họa & chuyển động tái sử dụng cho mọi video.
   - `src/scenes/` & `src/compositions/`: Dàn dựng cụ thể từng tập phim.
   - `src/utils/tts.ts`: Lớp trừu tượng TTS độc lập với nhà cung cấp trả phí.
