import type { AgentProvider } from '../server/types';
const KEY = 'vds-motion-agent-provider';
const PROVIDERS: AgentProvider[] = ['antigravity', 'claude-code', 'codex', 'cursor', 'meta-muse', 'generic'];
export function readAgentPreference(storage?: Pick<Storage, 'getItem'>): AgentProvider {
  try {
    const saved = (storage ?? window.localStorage).getItem(KEY);
    return PROVIDERS.includes(saved as AgentProvider) ? saved as AgentProvider : 'antigravity';
  } catch { return 'antigravity'; }
}
export function saveAgentPreference(provider: AgentProvider): void {
  try { window.localStorage.setItem(KEY, provider); } catch { /* Creation works even when storage is unavailable. */ }
}
