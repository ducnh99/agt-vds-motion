import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ACTIVE_PHASES, compareVersions, RELEASE_ORIGIN, verifyRelease } from '../../scripts/release-core.mjs';
import { WORKSPACE_ROOT, listAllProjects } from './projects.js';
import type { StudioJobQueue } from './job-queue.js';

const dir = path.join(WORKSPACE_ROOT, '.updates');
const read = (file: string): Record<string, unknown> | null => {
  try { return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')); } catch { return null; }
};
const APP_VERSION = JSON.parse(fs.readFileSync(path.join(WORKSPACE_ROOT, 'package.json'), 'utf8')).version as string;
const currentVersion = () => APP_VERSION;
const save = (file: string, data: unknown) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file + '.tmp'), JSON.stringify(data, null, 2));
  fs.renameSync(path.join(dir, file + '.tmp'), path.join(dir, file));
};
let cached: { at: number; envelope: unknown; release: ReturnType<typeof verifyRelease> } | null = null;

export function updateInProgress(): boolean {
  return fs.existsSync(path.join(dir, 'pending.json')) || ACTIVE_PHASES.includes(String(read('state.json')?.phase));
}

export function updaterState() {
  const supervisor = read('supervisor.json');
  return {
    currentVersion: currentVersion(),
    launcherReady: Boolean(supervisor && Number(process.env.VDS_SUPERVISOR_PID) === supervisor.pid && Date.now() - Number(supervisor.heartbeat) < 10_000),
    state: read('state.json') ?? { phase: 'idle', message: '', progress: 0 },
  };
}

export async function checkRelease(force = false) {
  if (!cached || force || Date.now() - cached.at > 5 * 60_000) {
    const response = await fetch(`${RELEASE_ORIGIN}/api/releases/latest.json`, { signal: AbortSignal.timeout(10_000), redirect: 'error', headers: { 'Cache-Control': 'no-cache' } });
    if (!response.ok) throw new Error(`Release server returned HTTP ${response.status}`);
    const body = await response.text();
    if (body.length > 2 * 1024 * 1024) throw new Error('Release manifest is too large');
    const envelope: unknown = JSON.parse(body);
    const release = verifyRelease(envelope, fs.readFileSync(path.join(WORKSPACE_ROOT, 'config/release-public.pem')));
    cached = { at: Date.now(), envelope, release };
  }
  const { files: _files, ...release } = cached.release;
  return { ...updaterState(), release, available: compareVersions(release.version, currentVersion()) > 0 };
}

export async function beginUpdate(queue: StudioJobQueue) {
  if (updateInProgress()) throw new Error('An update is already in progress');
  // Reserve before the network request so duplicate clicks cannot schedule multiple updates.
  save('state.json', { phase: 'queued', message: 'Đang chuẩn bị cập nhật…', updatedAt: new Date().toISOString() });
  try {
    const check = await checkRelease(true);
    if (!check.available || !cached) throw new Error('You already have the latest version');
    if (!check.launcherReady) throw new Error('Close the app and reopen it using START.bat or npm start before updating');
    if (queue.listJobs().some(job => job.status === 'running' || job.status === 'queued')) throw new Error('Wait for all rendering, narration and QA jobs to finish');
    if (listAllProjects().some(project => project.lockState === 'locked')) throw new Error('Finish or hand over active Agent sessions and unlock projects before updating');
    const request = { id: crypto.randomUUID(), envelope: cached.envelope };
    save('state.json', { phase: 'queued', version: cached.release.version, progress: 0, message: 'Đang chuẩn bị tải bản cập nhật…', updatedAt: new Date().toISOString() });
    save('pending.json', request);
    return updaterState();
  } catch (error) {
    save('state.json', { phase: 'failed', message: 'Không thể bắt đầu cập nhật.', error: error instanceof Error ? error.message : String(error), updatedAt: new Date().toISOString() });
    throw error;
  }
}
