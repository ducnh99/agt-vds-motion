# Hướng Dẫn Tạo Episode & Scene Mới

## 1. Tạo File Dữ Liệu Episode JSON
Tạo file mới trong thư mục `episodes/`, ví dụ `episodes/black-holes.json`, tuân theo cấu trúc `EpisodeSchema` (`src/types/episode.ts`).

Bạn có thể sao chép `episodes/solar-system-demo.json` làm mẫu và cập nhật:
- Metadata: `id`, `title`, `description`, `category`, `aspectRatio`, `fps`, `durationInFrames`.
- Nội dung: `research`, `references`, `script`, `storyboard`, `scenes`, `narration`, `subtitles`.
- Cấu hình render: `renderConfig.compositionId`, `renderConfig.outputFile`, `renderConfig.theme`.

Kiểm tra tính hợp lệ ngay lập tức bằng lệnh:
```bash
npm run validate:episodes
```

## 2. Tạo Scene Components
Tạo file mới trong `src/scenes/`, ví dụ `src/scenes/BlackHoleScenes.tsx`, kết hợp các reusable components trong `src/components/`:

```tsx
import React from "react";
import { AbsoluteFill } from "remotion";
import { AnimatedTitle, CameraZoom, SceneTransition } from "../components";

export const BlackHoleIntroScene: React.FC = () => (
  <SceneTransition type="fade" durationInFrames={90}>
    <CameraZoom fromScale={1} toScale={1.08} durationInFrames={90}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <AnimatedTitle kicker="KHÁM PHÁ VŨ TRỤ" title="HỐ ĐEN VŨ TRỤ" />
      </AbsoluteFill>
    </CameraZoom>
  </SceneTransition>
);
```

## 3. Tạo Composition & Đăng Ký Trong `src/Root.tsx`
Tạo `src/compositions/BlackHoleVideo.tsx` dùng `EducationalVideoTemplate` và `<Sequence>` cho từng cảnh, sau đó đăng ký `<Composition>` trong `src/Root.tsx`.

## 4. Render Episode
```bash
npm run render:episode -- episodes/black-holes.json
```
