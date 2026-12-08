import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { imageSizeFromFile } from 'image-size/fromFile';
import { REFERENCE_LIMITS, type ReferenceImage } from '../shared/reference-images.js';

export interface ValidatedReference {
  temporaryPath: string; name: string; mimeType: string; extension: string;
  sizeBytes: number; width: number; height: number;
}

export function referenceUpload(root: string) {
  const destination = path.join(root, '.updates/uploads');
  fs.mkdirSync(destination, { recursive: true });
  return multer({
    storage: multer.diskStorage({ destination, filename: (_req, _file, done) => done(null, crypto.randomUUID()) }),
    limits: { files: REFERENCE_LIMITS.count, fileSize: REFERENCE_LIMITS.fileBytes, fields: 1, fieldSize: 1024 * 1024, parts: REFERENCE_LIMITS.count + 1 },
  }).array('referenceImages', REFERENCE_LIMITS.count);
}

export function uploadedFiles(files: Express.Request['files']): Express.Multer.File[] {
  return Array.isArray(files) ? files : [];
}
export function cleanupReferenceUploads(files: Express.Multer.File[]) {
  for (const file of files) fs.rmSync(file.path, { force: true });
}

export async function validateReferenceUploads(files: Express.Multer.File[]): Promise<ValidatedReference[]> {
  if (files.reduce((sum, file) => sum + file.size, 0) > REFERENCE_LIMITS.totalBytes) throw new Error('Ảnh tham chiếu: tổng dung lượng tối đa 40 MB.');
  const result: ValidatedReference[] = [];
  for (const file of files) {
    // Detect actual file format from headers, never trust the browser's extension/MIME.
    const dimensions = await imageSizeFromFile(file.path);
    const type = dimensions.type;
    if (!type || !['png', 'jpg', 'webp'].includes(type)) throw new Error('Ảnh tham chiếu chỉ hỗ trợ PNG, JPEG và WebP.');
    if (!dimensions.width || !dimensions.height || dimensions.width > 12000 || dimensions.height > 12000 || dimensions.width * dimensions.height > 40_000_000) throw new Error('Ảnh tham chiếu vượt giới hạn 40 megapixel hoặc kích thước không hợp lệ.');
    const name = path.basename(file.originalname.replace(/\\/g, '/')).replace(/[\x00-\x1f]/g, '').slice(0, 160) || `reference.${type}`;
    result.push({ temporaryPath: file.path, name, mimeType: type === 'jpg' ? 'image/jpeg' : `image/${type}`, extension: type, sizeBytes: file.size, width: dimensions.width, height: dimensions.height });
  }
  return result;
}

export function persistReferenceImages(projectDir: string, relativeDir: string, files: ValidatedReference[]): ReferenceImage[] {
  if (!files.length) return [];
  const dir = path.join(projectDir, 'reference-images');
  fs.mkdirSync(dir, { recursive: true });
  return files.map(file => {
    const id = crypto.randomUUID();
    const filename = `${id}.${file.extension}`;
    fs.copyFileSync(file.temporaryPath, path.join(dir, filename));
    return { id, name: file.name, path: `${relativeDir}/reference-images/${filename}`, mimeType: file.mimeType, sizeBytes: file.sizeBytes, width: file.width, height: file.height };
  });
}
