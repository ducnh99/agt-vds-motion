import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import AdmZip from 'adm-zip';
import { compareVersions, isCodePath, verifyRelease } from './release-core.mjs';
import { extractSource, installUpdate, rollbackUpdate, safePath, readJson } from './update-worker.mjs';

const required = ['package.json', 'package-lock.json', 'studio/package.json', 'studio/package-lock.json', 'scripts/studio-launcher.mjs', 'scripts/update-worker.mjs', 'config/release-public.pem'];
test('compares version components numerically and rejects malformed versions', () => {
  assert.equal(compareVersions('0.0.10', '0.0.2'), 1);
  assert.equal(compareVersions('1.0.0', '0.99.99'), 1);
  assert.equal(compareVersions('0.0.1', '0.0.1'), 0);
  assert.throws(() => compareVersions('0.1-beta', '0.0.1'));
});
test('protects user data, secrets, dependency directories and path traversal', () => {
  for (const name of ['../file', 'src/../../a', '/etc/passwd', 'C:/a', 'src\\a', '.git/config', '.env', 'nested/.env.local', '.updates/signing-private.pem', 'studio-projects/a/request.json', 'public/images/a.jpg', 'public/audio/a.mp3', 'node_modules/a', 'studio/node_modules/a', '.venv-vieneu/x', 'output/a.txt', 'studio/dist/index.html']) assert.equal(isCodePath(name), false, name);
  assert.equal(isCodePath('src/scenes/Hello.tsx'), true);
  assert.equal(isCodePath('config/release-public.pem'), true);
  assert.equal(isCodePath('config/signing-private.pem'), false);
});
test('accepts only signed releases from the configured origin', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  const data = { version: '0.0.2', url: 'https://vds-motion.eiracore.com/builds/v002.zip', sha256: 'a'.repeat(64), size: 100, files: required, notes: '', publishedAt: new Date().toISOString() };
  const sign = value => { const payload = JSON.stringify(value); return { payload, signature: crypto.sign(null, Buffer.from(payload), privateKey).toString('base64') }; };
  assert.equal(verifyRelease(sign(data), publicKey).version, '0.0.2');
  assert.throws(() => verifyRelease({ ...sign(data), payload: JSON.stringify({ ...data, version: '9.0.0' }) }, publicKey));
  assert.throws(() => verifyRelease(sign({ ...data, url: 'https://example.org/builds/v002.zip' }), publicKey));
  assert.throws(() => verifyRelease(sign({ ...data, files: [...required, '../secret'] }), publicKey));
});
test('rejects archive entries outside the signed file list and version mismatch', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'vds-zip-test-'));
  try {
    const zip = new AdmZip(); zip.addFile('package.json', Buffer.from('{"version":"0.0.2"}')); zip.addFile('extra.txt', Buffer.from('x'));
    assert.throws(() => extractSource(zip, ['package.json'], temp, '0.0.2'));
    const clean = new AdmZip(); clean.addFile('package.json', Buffer.from('{"version":"0.0.2"}')); clean.addFile('studio/package.json', Buffer.from('{"version":"0.0.2"}'));
    assert.throws(() => extractSource(clean, ['package.json', 'studio/package.json'], temp, '0.0.3'));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});
test('restores changed/deleted files and keeps user media through rollback', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vds-rollback-test-'));
  const write = (name, value) => { const p = path.join(root, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, value); };
  try {
    const runDir = path.join(root, '.updates/runs/test'), stage = path.join(runDir, 'source');
    for (const dir of ['', 'studio']) {
      write(path.join(dir, 'package.json'), '{"version":"0.0.1"}'); write(path.join(dir, 'package-lock.json'), '{}'); write(path.join(dir, 'node_modules/keep'), 'dependency');
      write(path.join('.updates/runs/test/source', dir, 'package.json'), '{"version":"0.0.1"}'); write(path.join('.updates/runs/test/source', dir, 'package-lock.json'), '{}');
    }
    write('src/a.ts', 'old'); write('src/removed.ts', 'removed'); write('studio-projects/user/request.json', 'precious project'); write('public/images/user.jpg', 'precious image');
    write('.updates/installed-files.json', JSON.stringify(['src/a.ts', 'src/removed.ts']));
    write('.updates/runs/test/source/src/a.ts', 'new'); write('.updates/runs/test/source/src/added.ts', 'added');
    const files = ['package.json', 'package-lock.json', 'studio/package.json', 'studio/package-lock.json', 'src/a.ts', 'src/added.ts'];
    await installUpdate(root, { release: { files, version: '0.0.2' }, runDir, stage });
    assert.equal(fs.readFileSync(path.join(root, 'src/a.ts'), 'utf8'), 'new');
    assert.equal(fs.existsSync(path.join(root, 'src/removed.ts')), false);
    rollbackUpdate(root);
    assert.equal(fs.readFileSync(path.join(root, 'src/a.ts'), 'utf8'), 'old');
    assert.equal(fs.readFileSync(path.join(root, 'src/removed.ts'), 'utf8'), 'removed');
    assert.equal(fs.existsSync(path.join(root, 'src/added.ts')), false);
    assert.equal(fs.readFileSync(path.join(root, 'studio-projects/user/request.json'), 'utf8'), 'precious project');
    assert.equal(fs.readFileSync(path.join(root, 'public/images/user.jpg'), 'utf8'), 'precious image');
    assert.equal(readJson(path.join(root, '.updates/transaction.json')), null);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test('refuses to write through a symbolic link', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vds-link-test-'));
  try {
    fs.mkdirSync(path.join(root, 'outside')); fs.symlinkSync(path.join(root, 'outside'), path.join(root, 'src'), process.platform === 'win32' ? 'junction' : 'dir');
    assert.throws(() => safePath(root, 'src/file.ts'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test('failed dependency install rolls back both dependency trees', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vds-deps-test-'));
  const put = (base, name, value) => { const p = path.join(base, name); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, value); };
  try {
    const runDir = path.join(root, '.updates/runs/test'), stage = path.join(runDir, 'source');
    const files = ['package.json', 'package-lock.json', 'studio/package.json', 'studio/package-lock.json'];
    for (const dir of ['', 'studio']) {
      put(root, path.join(dir, 'package.json'), '{"version":"0.0.1"}');
      put(root, path.join(dir, 'package-lock.json'), '{}');
      put(root, path.join(dir, 'node_modules/original'), 'original dependency');
      put(stage, path.join(dir, 'package.json'), '{"version":"0.0.2"}');
      put(stage, path.join(dir, 'package-lock.json'), '{}');
    }
    await assert.rejects(installUpdate(root, { release: { files, version: '0.0.2' }, runDir, stage }, async (_root, cwd) => {
      put(cwd, 'node_modules/partial', 'incomplete dependency');
      throw new Error('Simulated npm/network failure');
    }));
    rollbackUpdate(root);
    for (const dir of ['', 'studio']) {
      assert.equal(readJson(path.join(root, dir, 'package.json')).version, '0.0.1');
      assert.equal(fs.readFileSync(path.join(root, dir, 'node_modules/original'), 'utf8'), 'original dependency');
      assert.equal(fs.existsSync(path.join(root, dir, 'node_modules/partial')), false);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
