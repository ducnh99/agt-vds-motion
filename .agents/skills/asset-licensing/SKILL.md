---
name: asset-licensing
description: >-
  Validate commercial usage rights, attributions, and 15-field metadata for all
  image, audio, map, and TTS assets before production rendering.
---

# Asset Licensing

## Name
`asset-licensing`

## Description
Kiểm tra và quản lý quyền sử dụng thương mại, nguồn gốc, điều khoản ghi công (attribution) và metadata chuẩn cho toàn bộ tài nguyên hình ảnh (`public/images/catalog.json`), âm thanh (`public/audio/catalog.json`), bản đồ và model TTS.

## Instructions
1. **Zero Unverified Assets**: Không đưa bất kỳ hình ảnh, bản nhạc hay SFX nào vào video nếu chưa xác minh được giấy phép.
2. **Separate Code vs Model vs Voice Licenses**: Với mô hình AI chạy local (như VieNeu-TTS), luôn kiểm tra tách biệt 3 lớp giấy phép: mã nguồn repository, trọng số model (weights) và giọng đọc mẫu (preset voices).
3. **Mandatory 15-Field Image Metadata**: Mọi ảnh trong `public/images/catalog.json` phải hợp lệ theo `ImageAssetMetadataSchema` (`src/utils/image-assets.ts`).

## Workflow
1. Kiểm tra `public/images/catalog.json` và `public/audio/catalog.json`.
2. Xác nhận `license`, `attribution`, `usageRestrictions` và `isAiGenerated` chính xác.
3. Ghi nhận attribution cần thiết ở phần cuối video hoặc mô tả YouTube.

## Input Requirements
- Danh sách asset sử dụng trong tập phim.

## Output Requirements
- Catalog JSON hợp lệ theo Zod schema và danh sách ghi công chính xác.

## Validation Checklist
- [ ] Không có tài nguyên thiếu giấy phép hoặc chứa watermark.
- [ ] Phân biệt rõ `isAiGenerated: true` với ảnh tư liệu/khoa học thật.
- [ ] Mọi ghi công bắt buộc (CC-BY, NASA, IAU, NIST) được ghi đầy đủ.


## Mandatory Asset Manifest Fields & Commercial Compliance (Permanent Rule)
- Every asset must be downloaded locally before rendering (never depend on remote URLs during Remotion render) and recorded in `asset-manifest.json` with: `assetId`, `filePath`, `assetType`, `sourceUrl`, `author`, `license`, `attributionRequirements`, `mediaCategory` (`real_photograph | real_footage | satellite_map | illustration`), `location`, `subject`, `sceneId`, `resolution`, and `duplicateCheckResult`.
- Reject any watermarked image or unverified source (never strip watermarks, never assume Google Images results are usable).
