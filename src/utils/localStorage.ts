// Thin, crash-proof wrappers around window.localStorage.
// Everything degrades gracefully if storage is unavailable (private mode, etc.).

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...(JSON.parse(raw) as object) } as T
  } catch {
    return fallback
  }
}

export function saveJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota / disabled storage */
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export const STORAGE_KEYS = {
  settings: 'neon-eclipse:settings',
  checkpoint: 'neon-eclipse:checkpoint',
  bestScore: 'neon-eclipse:best-score',
} as const
