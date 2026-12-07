export interface ReleaseInfo {
  version: string; url: string; sha256: string; size: number; publishedAt: string;
  notes: string; files: string[]; nodeMajorMin: number;
}
export const RELEASE_ORIGIN: string;
export const ACTIVE_PHASES: string[];
export function compareVersions(a: string, b: string): number;
export function isCodePath(name: string): boolean;
export function verifyRelease(envelope: unknown, publicKey: string | Buffer): ReleaseInfo;
export function sha256(bytes: Buffer): string;
