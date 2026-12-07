import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { isCodePath, sha256, verifyRelease, RELEASE_ORIGIN } from './release-core.mjs';

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 2));
  fs.renameSync(file + '.tmp', file);
}
export function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
export function updateState(root, phase, message, extra = {}) {
  const file = path.join(root, '.updates/state.json');
  writeJson(file, { ...readJson(file, {}), phase, message, updatedAt: new Date().toISOString(), ...extra });
}

// Every ancestor is checked: a local junction/symlink must never redirect writes outside the installation.
export function safePath(root, rel) {
  if (!isCodePath(rel)) throw new Error(`Unsafe code path: ${rel}`);
  let current = root;
  for (const part of rel.split('/')) {
    current = path.join(current, part);
    if (fs.existsSync(current) && fs.lstatSync(current).isSymbolicLink()) throw new Error(`Symlink is not an update target: ${rel}`);
  }
  return current;
}

export function extractSource(zip, files, stage, expectedVersion) {
  const expected = new Set(files);
  const seen = new Set();
  let expanded = 0;
  for (const entry of zip.getEntries()) {
    const name = entry.entryName;
    if (entry.isDirectory || !expected.has(name) || !isCodePath(name) || seen.has(name.toLowerCase())) throw new Error(`Unexpected ZIP entry: ${name}`);
    const type = (entry.header.attr >>> 16) & 0o170000;
    if (type && type !== 0o100000) throw new Error(`Non-file ZIP entry: ${name}`);
    expanded += entry.header.size;
    if (expanded > 1024 * 1024 * 1024 || entry.header.size > 64 * 1024 * 1024) throw new Error('Expanded ZIP size limit exceeded');
    const dest = safePath(stage, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, entry.getData(), { mode: name.endsWith('.sh') || name.endsWith('.command') ? 0o755 : 0o644 });
    seen.add(name.toLowerCase());
  }
  if (seen.size !== expected.size) throw new Error('ZIP file list does not match signed manifest');
  for (const rel of ['package.json', 'studio/package.json']) {
    if (readJson(path.join(stage, rel))?.version !== expectedVersion) throw new Error('Package version does not match release');
  }
}

export async function prepareUpdate(root, request) {
  const release = verifyRelease(request.envelope, fs.readFileSync(path.join(root, 'config/release-public.pem')));
  if (Number(process.versions.node.split('.')[0]) < (release.nodeMajorMin ?? 22)) throw new Error('This release requires a newer Node.js. Update Node.js first.');
  const runDir = path.join(root, '.updates', 'runs', request.id);
  fs.mkdirSync(runDir, { recursive: true });
  updateState(root, 'downloading', 'Đang tải phiên bản mới…', { version: release.version, progress: 0, error: null });
  const response = await fetch(release.url, { redirect: 'error', signal: AbortSignal.timeout(10 * 60_000) });
  if (!response.ok || !response.body || new URL(response.url).origin !== RELEASE_ORIGIN) throw new Error(`Download failed: HTTP ${response.status}`);
  const zipPath = path.join(runDir, 'source.zip');
  const fd = fs.openSync(zipPath, 'w');
  let total = 0, lastProgress = -1;
  try {
    for await (const chunk of response.body) {
      total += chunk.length;
      if (total > release.size) throw new Error('Download exceeds signed size');
      fs.writeSync(fd, chunk);
      const progress = Math.floor(total / release.size * 100);
      if (progress !== lastProgress) { updateState(root, 'downloading', 'Đang tải phiên bản mới…', { progress }); lastProgress = progress; }
    }
  } finally { fs.closeSync(fd); }
  updateState(root, 'verifying', 'Đang kiểm tra chữ ký và gói cài đặt…', { progress: 100 });
  const bytes = fs.readFileSync(zipPath);
  if (total !== release.size || sha256(bytes) !== release.sha256) throw new Error('ZIP checksum or size mismatch');
  const require = createRequire(path.join(root, 'package.json'));
  const AdmZip = require('adm-zip');
  const stage = path.join(runDir, 'source');
  fs.mkdirSync(stage, { recursive: true });
  extractSource(new AdmZip(bytes), release.files, stage, release.version);
  // Python/model changes require an explicit reviewed migration rather than mutating the user's TTS environment.
  for (const name of release.files.filter(p => /(^|\/)(requirements[^/]*\.txt|pyproject\.toml|uv\.lock)$/.test(p))) {
    const old = path.join(root, name);
    if (!fs.existsSync(old) || sha256(fs.readFileSync(old)) !== sha256(fs.readFileSync(path.join(stage, name)))) throw new Error(`Python environment change requires manual setup: ${name}`);
  }
  return { release, runDir, stage };
}

function runNpm(root, cwd) {
  return new Promise((resolve, reject) => {
    const log = fs.openSync(path.join(root, '.updates/install.log'), 'a');
    const child = spawn(process.platform === 'win32' ? 'cmd.exe' : 'npm', process.platform === 'win32' ? ['/d', '/s', '/c', 'npm ci --no-audit --no-fund'] : ['ci', '--no-audit', '--no-fund'], { cwd, windowsHide: true, detached: process.platform !== 'win32', stdio: ['ignore', log, log] });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
        else process.kill(-child.pid, 'SIGKILL');
      } catch { /* Process may already have exited. */ }
    }, 15 * 60_000);
    child.once('error', err => { clearTimeout(timer); fs.closeSync(log); reject(err); });
    child.once('exit', code => {
      clearTimeout(timer);
      try { fs.closeSync(log); } catch { /* Closed by error handler. */ }
      if (code === 0 && !timedOut) resolve();
      else reject(new Error(timedOut ? 'npm ci timed out after 15 minutes' : `npm ci failed (${code}). See .updates/install.log`));
    });
  });
}

export async function installUpdate(root, prepared, installDependencies = runNpm) {
  const { release, runDir, stage } = prepared;
  const backup = path.join(runDir, 'backup');
  fs.mkdirSync(backup, { recursive: true });
  const previous = readJson(path.join(root, '.updates/installed-files.json'), []);
  const files = [...new Set([...previous, ...release.files])];
  const existing = [];
  for (const name of files) {
    const source = safePath(root, name);
    if (!fs.existsSync(source)) continue;
    if (!fs.statSync(source).isFile()) throw new Error(`Update target is not a file: ${name}`);
    const dest = safePath(backup, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(source, dest);
    existing.push(name);
  }
  const deps = ['', 'studio'].filter(dir => {
    const rel = dir ? dir + '/' : '';
    return !fs.existsSync(path.join(root, dir, 'node_modules')) || ['package.json', 'package-lock.json'].some(name => {
      const current = path.join(root, rel + name), next = path.join(stage, rel + name);
      return !fs.existsSync(current) || sha256(fs.readFileSync(current)) !== sha256(fs.readFileSync(next));
    });
  }).map(dir => ({ dir, hadModules: fs.existsSync(path.join(root, dir, 'node_modules')) }));
  const journal = { runDir, files, existing, previous, deps, version: release.version };
  writeJson(path.join(root, '.updates/transaction.json'), journal);
  updateState(root, 'installing', 'Đang sao lưu và cài đặt phiên bản mới…');
  for (const { dir } of deps) {
    const modules = path.join(root, dir, 'node_modules');
    if (fs.existsSync(modules)) fs.renameSync(modules, path.join(runDir, dir ? 'studio-node_modules' : 'root-node_modules'));
  }
  for (const name of files) {
    const dest = safePath(root, name);
    if (release.files.includes(name)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(stage, name), dest);
    } else if (fs.existsSync(dest)) fs.unlinkSync(dest);
  }
  for (const { dir } of deps) await installDependencies(root, path.join(root, dir));
  writeJson(path.join(root, '.updates/installed-files.json'), release.files);
  return journal;
}

export function rollbackUpdate(root) {
  const journal = readJson(path.join(root, '.updates/transaction.json'));
  if (!journal) return;
  updateState(root, 'rolling-back', 'Đang khôi phục phiên bản trước…');
  for (const name of journal.files) {
    const dest = safePath(root, name);
    if (journal.existing.includes(name)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(safePath(path.join(journal.runDir, 'backup'), name), dest);
    } else if (fs.existsSync(dest)) fs.unlinkSync(dest);
  }
  for (const { dir, hadModules } of journal.deps) {
    const backup = path.join(journal.runDir, dir ? 'studio-node_modules' : 'root-node_modules');
    // No backup means rename never happened OR modules were absent originally; do not delete existing modules in the first case.
    if (fs.existsSync(backup)) {
      fs.rmSync(path.join(root, dir, 'node_modules'), { recursive: true, force: true });
      fs.renameSync(backup, path.join(root, dir, 'node_modules'));
    } else if (!hadModules) {
      fs.rmSync(path.join(root, dir, 'node_modules'), { recursive: true, force: true });
    }
  }
  writeJson(path.join(root, '.updates/installed-files.json'), journal.previous);
  fs.unlinkSync(path.join(root, '.updates/transaction.json'));
}
