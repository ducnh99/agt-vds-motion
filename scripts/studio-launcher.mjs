import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, execFileSync } from 'node:child_process';
import { prepareUpdate, installUpdate, rollbackUpdate, updateState, readJson, writeJson } from './update-worker.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stateDir = path.join(root, '.updates');
fs.mkdirSync(stateDir, { recursive: true });
const marker = path.join(stateDir, 'supervisor.json');
const launcherLock = path.join(stateDir, 'launcher.lock');
if (fs.existsSync(launcherLock)) {
  const previousPid = readJson(launcherLock)?.pid;
  if (Number.isInteger(previousPid) && previousPid > 0) {
    try { process.kill(previousPid, 0); throw new Error('VDS Motion launcher is already running'); }
    catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  fs.unlinkSync(launcherLock);
}
const lockFd = fs.openSync(launcherLock, 'wx');
fs.writeFileSync(lockFd, JSON.stringify({ pid: process.pid })); fs.closeSync(lockFd);
if (!fs.existsSync(path.join(stateDir, 'installed-files.json'))) {
  const sourceFiles = readJson(path.join(root, 'config/source-files.json'));
  if (sourceFiles) writeJson(path.join(stateDir, 'installed-files.json'), sourceFiles);
}
let child, stopping = false, updating = false;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const heartbeat = setInterval(() => writeJson(marker, { pid: process.pid, heartbeat: Date.now() }), 2000);
writeJson(marker, { pid: process.pid, heartbeat: Date.now() });

function launch() {
  child = spawn(process.platform === 'win32' ? 'cmd.exe' : 'npm', process.platform === 'win32' ? ['/d', '/s', '/c', 'npm --prefix studio run dev'] : ['--prefix', 'studio', 'run', 'dev'], { cwd: root, env: { ...process.env, VDS_SUPERVISOR_PID: String(process.pid) }, stdio: 'inherit', windowsHide: true, detached: process.platform !== 'win32' });
  child.on('exit', () => { if (!stopping && !updating) shutdown(); });
  child.on('error', error => { console.error(error.message); shutdown(); });
}
async function stopChild() {
  if (!child || child.exitCode !== null) return;
  const exited = new Promise(resolve => child.once('exit', resolve));
  if (process.platform === 'win32') {
    try { execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); } catch { /* Already exited. */ }
  } else {
    try { process.kill(-child.pid, 'SIGTERM'); } catch { /* Already exited. */ }
    await Promise.race([exited, sleep(3000)]);
    try { process.kill(-child.pid, 'SIGKILL'); } catch { /* Already exited. */ }
  }
  await Promise.race([exited, sleep(5000)]);
}
async function shutdown() {
  if (stopping) return;
  stopping = true;
  clearInterval(heartbeat); clearInterval(poll);
  await stopChild();
  try { if (readJson(marker)?.pid === process.pid) fs.unlinkSync(marker); } catch { /* Best-effort marker cleanup. */ }
  try { if (readJson(launcherLock)?.pid === process.pid) fs.unlinkSync(launcherLock); } catch { /* Best-effort lease cleanup. */ }
  process.exit(0);
}
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);

async function healthy(version) {
  for (let n = 0; n < 90; n++) {
    try {
      const api = await fetch(`http://127.0.0.1:${process.env.STUDIO_PORT || 3002}/api/health`, { signal: AbortSignal.timeout(1500) });
      const data = await api.json();
      const web = await fetch(`http://127.0.0.1:${process.env.STUDIO_WEB_PORT || 3001}/`, { signal: AbortSignal.timeout(1500) });
      if (data.ok && data.version === version && data.supervisorPid === process.pid && web.ok) return true;
    } catch { /* Wait for both servers to become ready. */ }
    await sleep(1000);
  }
  return false;
}
async function processUpdate() {
  const pending = path.join(stateDir, 'pending.json');
  if (updating || !fs.existsSync(pending)) return;
  updating = true;
  const oldVersion = readJson(path.join(root, 'package.json')).version;
  let didStop = false;
  try {
    const request = readJson(pending);
    if (!request || !/^[a-f0-9-]{36}$/.test(request.id)) throw new Error('Invalid update request');
    const prepared = await prepareUpdate(root, request);
    // Check locks again after downloading: another agent may have started during the download.
    const walk = dir => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) continue;
        const abs = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(abs);
        else if (entry.name === 'lock.json' && readJson(abs)?.lockState === 'locked') throw new Error('A production project is locked. Finish its active session before updating.');
      }
    };
    walk(path.join(root, 'studio-projects'));
    updateState(root, 'installing', 'Đang dừng Studio để cài đặt…');
    await stopChild(); didStop = true;
    await installUpdate(root, prepared);
    updateState(root, 'restarting', 'Đang khởi động lại Studio…');
    launch();
    if (!await healthy(prepared.release.version)) throw new Error('New version failed its startup health check');
    fs.unlinkSync(path.join(stateDir, 'transaction.json'));
    updateState(root, 'completed', 'Cập nhật hoàn tất.', { progress: 100, error: null });
  } catch (error) {
    console.error('[updater]', error.message);
    try {
      if (didStop) {
        await stopChild(); rollbackUpdate(root); launch();
        if (!await healthy(oldVersion)) throw new Error('Previous version also failed to start; see terminal and .updates/install.log', { cause: error });
      }
      updateState(root, 'failed', didStop ? 'Cập nhật thất bại. Đã khôi phục phiên bản trước.' : 'Không thể cập nhật.', { error: error.message });
    } catch (rollbackError) {
      updateState(root, 'failed', 'Cần khôi phục thủ công từ thư mục .updates/runs.', { error: `${error.message}; ${rollbackError.message}` });
    }
  } finally {
    fs.rmSync(pending, { force: true }); updating = false;
  }
}

// Interrupted transactions are restored before any app code is launched.
if (fs.existsSync(path.join(stateDir, 'transaction.json'))) {
  rollbackUpdate(root);
  fs.rmSync(path.join(stateDir, 'pending.json'), { force: true });
  updateState(root, 'failed', 'Lần cập nhật trước bị gián đoạn. Đã khôi phục code cũ.');
}
if (!fs.existsSync(path.join(stateDir, 'pending.json')) && ['queued', 'downloading', 'verifying', 'installing', 'restarting'].includes(readJson(path.join(stateDir, 'state.json'))?.phase)) {
  updateState(root, 'failed', 'Lần cập nhật trước bị gián đoạn. Bạn có thể thử lại.');
}
launch();
const poll = setInterval(() => void processUpdate(), 1000);
