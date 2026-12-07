import crypto from 'node:crypto';

export const RELEASE_ORIGIN = 'https://vds-motion.eiracore.com';
export const ACTIVE_PHASES = ['queued', 'downloading', 'verifying', 'installing', 'restarting', 'rolling-back'];

export function compareVersions(a, b) {
  const parse = (value) => {
    if (!/^\d+\.\d+\.\d+$/.test(value)) throw new Error(`Invalid version: ${value}`);
    return value.split('.').map(Number);
  };
  const av = parse(a), bv = parse(b);
  for (let i = 0; i < 3; i++) if (av[i] !== bv[i]) return av[i] > bv[i] ? 1 : -1;
  return 0;
}

export function isCodePath(name) {
  if (typeof name !== 'string' || !name || name.includes('\\') || name.includes(':') || name.startsWith('/')) return false;
  const parts = name.split('/');
  if (parts.some(p => !p || p === '.' || p === '..' || p === 'node_modules' || p.startsWith('.env'))) return false;
  if (parts.some(p => ['.git', '.updates', '.venv-vieneu', '.venv', 'venv', '__pycache__', '.cache', '.remotion'].includes(p))) return false;
  if (/^(studio-projects|output|releases|build|dist)\//.test(name) || /^studio\/(dist|\.logs)\//.test(name)) return false;
  if (/^public\/(images|audio)\//.test(name) && !['public/images/.gitkeep', 'public/audio/catalog.json'].includes(name)) return false;
  if (/\.(pem|key|p12|pfx|pyc|mp4|mov|mkv|webm|avi|wav|mp3|m4a|log)$/i.test(name) && name !== 'config/release-public.pem') return false;
  return !/(credentials|secret).*\.json$/i.test(parts.at(-1));
}

export function verifyRelease(envelope, publicKey) {
  if (!envelope || typeof envelope.payload !== 'string' || typeof envelope.signature !== 'string') throw new Error('Invalid signed release manifest');
  if (!crypto.verify(null, Buffer.from(envelope.payload), publicKey, Buffer.from(envelope.signature, 'base64'))) throw new Error('Release signature is invalid');
  const data = JSON.parse(envelope.payload);
  compareVersions(data.version, '0.0.0');
  if (!/^[a-f0-9]{64}$/.test(data.sha256) || !Number.isSafeInteger(data.size) || data.size <= 0 || data.size > 512 * 1024 * 1024) throw new Error('Invalid release size or checksum');
  const url = new URL(data.url);
  if (url.origin !== RELEASE_ORIGIN || !/^\/builds\/v[0-9]+\.zip$/.test(url.pathname) || url.search || url.hash || url.username || url.password) throw new Error('Invalid release download URL');
  if (!Array.isArray(data.files) || !data.files.length || data.files.some(p => !isCodePath(p)) || new Set(data.files.map(p => p.toLowerCase())).size !== data.files.length) throw new Error('Unsafe release file list');
  for (const required of ['package.json', 'package-lock.json', 'studio/package.json', 'studio/package-lock.json', 'scripts/studio-launcher.mjs', 'scripts/update-worker.mjs', 'config/release-public.pem']) {
    if (!data.files.includes(required)) throw new Error(`Missing release file: ${required}`);
  }
  if (typeof data.notes !== 'string' || typeof data.publishedAt !== 'string') throw new Error('Invalid release metadata');
  return data;
}

export function sha256(bytes) { return crypto.createHash('sha256').update(bytes).digest('hex'); }
