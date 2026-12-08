import type { HistoryEntry, Snapshot } from "./report";

export const HISTORY_LIMIT = 50;
const CHANGE_EVENT = "calc-history-change";
// Fallback when localStorage is blocked (private mode, file:// sandboxes).
const memory = new Map<string, string>();

export function historyKey(moduleId: number): string {
  return `xttt-nhom7-lich-su-m${moduleId}`;
}

export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

export function parseEntries(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function writeEntries(key: string, entries: HistoryEntry[]): void {
  const raw = JSON.stringify(entries.slice(0, HISTORY_LIMIT));
  try {
    localStorage.setItem(key, raw);
  } catch {
    memory.set(key, raw);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function createEntry(snapshot: Snapshot, now = Date.now()): HistoryEntry {
  return { id: `${now}${Math.random().toString(36).slice(2, 6)}`, savedAt: now, ...snapshot };
}

export function subscribeHistory(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
