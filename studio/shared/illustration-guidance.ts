export function isIllustratedStyle(style?: string): boolean {
  return style === '2D Frame-by-Frame Cel Animation (12fps)' || style === '2D Illustrated Storybook / Motion Comic';
}

/** One shared instruction block for UI copy prompts and backend-generated handoffs. */
export function illustrationGuidance(style: string | undefined, locale: 'vi' | 'en'): string[] {
  if (!isIllustratedStyle(style)) return [];
  return locale === 'vi' ? [
    '- Mỹ thuật 2D: đọc docs/production/ILLUSTRATION_WORKFLOW.md và skill .agents/skills/illustrated-animation/SKILL.md trước khi dựng cảnh; không cài thêm model hoặc gọi API trả phí.',
    '- Trước sản xuất toàn phim: lưu art-direction.json và character-library.json trong thư mục dự án; tạo character-sheet và một cảnh mẫu 10–15 giây, xem trực tiếp frame đầu/giữa/cuối ở tỷ lệ đầu ra trước khi mở rộng.',
    '- Tái sử dụng src/components/illustration/StorybookCharacter.tsx, StorybookEnvironment.tsx và src/animations/character-motion.ts khi phù hợp; xem src/compositions/IllustrationShowcase.tsx làm mẫu. Thiết kế nhân vật mới phải có silhouette và chi tiết riêng, không dùng lại nhà thám hiểm cho mọi chủ đề.',
    '- Giữ cùng character ID, tỷ lệ, màu, trang phục và khớp giữa các cảnh; dùng tư thế có chủ đích, khẩu hình theo audio thực tế hoặc để miệng nghỉ. Không vẽ lại mỗi frame độc lập, không dùng rung nét làm thay chất lượng minh họa.',
    '- Dùng SVG/ảnh minh họa người dùng cung cấp; giới hạn bộ nhớ bằng preview concurrency=1, scale=0.5, tránh filter toàn khung và ảnh raster quá lớn. Ghi nhận giới hạn chất lượng trung thực trong handover.json.',
  ] : [
    '- 2D art: read docs/production/ILLUSTRATION_WORKFLOW.md and .agents/skills/illustrated-animation/SKILL.md before composing; do not install additional models or call paid APIs.',
    '- Before full production: save art-direction.json and character-library.json in the project; create a character sheet and one 10–15 second acting study, visually inspect start/middle/end frames in the requested formats before scaling up.',
    '- Reuse src/components/illustration/StorybookCharacter.tsx, StorybookEnvironment.tsx and src/animations/character-motion.ts where appropriate; see src/compositions/IllustrationShowcase.tsx. Design distinct characters for other subjects; do not put the sample explorer into every episode.',
    '- Preserve character IDs, proportions, palette, costume and joints between scenes. Author motivated poses; sync mouth shapes to actual audio or leave the mouth at rest. Do not redraw each frame independently or use line wobble as a substitute for illustration quality.',
    '- Use authored SVG or user-provided illustrations. Preview with concurrency=1 and scale=0.5, avoid full-frame filters and oversized raster images. Record quality limitations honestly in handover.json.',
  ];
}
