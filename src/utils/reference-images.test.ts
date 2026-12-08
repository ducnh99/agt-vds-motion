import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { expect, it } from 'vitest';
import { validateReferenceUploads, persistReferenceImages } from '../../studio/server/reference-images';
import { referenceImageGuidance } from '../../studio/shared/reference-images';
import { readAgentPreference } from '../../studio/web/agent-preference';

it('remembers valid agent choices and recovers from invalid or unavailable local storage', () => {
  expect(readAgentPreference({ getItem: () => 'codex' })).toBe('codex');
  expect(readAgentPreference({ getItem: () => 'invalid' })).toBe('antigravity');
  expect(readAgentPreference({ getItem: () => { throw new Error('Storage disabled'); } })).toBe('antigravity');
});

it('validates actual PNG headers and persists ordered references with server-generated paths', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vds-reference-'));
  try {
    const source = path.join(root, 'upload');
    fs.writeFileSync(source, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9foAAAAASUVORK5CYII=', 'base64'));
    const file = { path: source, originalname: '../unsafe-name.png', size: fs.statSync(source).size } as Express.Multer.File;
    const validated = await validateReferenceUploads([file, file]);
    const saved = persistReferenceImages(path.join(root, 'project'), 'studio-projects/topic/video', validated);
    expect(saved).toHaveLength(2);
    expect(saved[0].name).toBe('unsafe-name.png');
    expect(saved[0].width).toBe(1);
    expect(saved[0].path).not.toBe(saved[1].path);
    expect(saved[0].mimeType).toBe('image/png');
    const instructions = referenceImageGuidance(saved, 'vi').join('\n');
    expect(instructions).toContain(saved[0].path);
    expect(instructions).toContain(saved[1].path);
    fs.writeFileSync(source, '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>');
    await expect(validateReferenceUploads([file])).rejects.toThrow();
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
