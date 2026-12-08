export const REFERENCE_LIMITS = { count: 8, fileBytes: 10 * 1024 * 1024, totalBytes: 40 * 1024 * 1024 };
export interface ReferenceImage {
  id: string;
  name: string;
  path: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
}

export function referenceImageGuidance(images: ReferenceImage[] | undefined, locale: 'vi' | 'en'): string[] {
  if (!images?.length) return [];
  return [
    locale === 'vi'
      ? '- Ảnh tham chiếu do người dùng cung cấp: mở và xem trực tiếp các ảnh bên dưới trước khi viết storyboard. Dùng để hiểu chủ thể, nhân vật, bố cục hoặc phong cách theo prompt; không tự suy ra thông tin chưa được xác minh. Nếu không xem được ảnh, ghi rõ giới hạn trong handover.json. Không tự upload ảnh lên dịch vụ bên ngoài.'
      : '- User reference images: open and inspect these local files before storyboarding. Follow the prompt when using subject, character, composition or style references; do not invent unverified facts. Report missing visual capabilities in handover.json. Do not upload the images to external services automatically.',
    ...images.map((image, index) => `  ${index + 1}. ${JSON.stringify(image.path)} (${image.width}×${image.height}; ${JSON.stringify(image.name)})`),
  ];
}
