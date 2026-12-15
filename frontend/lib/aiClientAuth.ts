const AI_PASSKEY_STORAGE = 'apdi:aiPasskey';

export function getStoredAiPasskey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(AI_PASSKEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredAiPasskey(key: string) {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = key.trim();
    if (cleaned) window.localStorage.setItem(AI_PASSKEY_STORAGE, cleaned);
    else window.localStorage.removeItem(AI_PASSKEY_STORAGE);
  } catch {
    // ignore storage failures
  }
}

export function aiRequestHeaders(): Record<string, string> {
  const passkey = getStoredAiPasskey();
  return passkey ? { 'Content-Type': 'application/json', 'X-AI-Passkey': passkey } : { 'Content-Type': 'application/json' };
}
