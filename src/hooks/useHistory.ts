import { useMemo, useSyncExternalStore } from "react";
import { createEntry, historyKey, parseEntries, readRaw, subscribeHistory, writeEntries } from "@/lib/history-store";
import type { Snapshot } from "@/lib/report";

// Saved results of one module, persisted in the browser.
export function useHistory(moduleId: number) {
  const key = historyKey(moduleId);
  const raw = useSyncExternalStore(subscribeHistory, () => readRaw(key), () => null);
  const entries = useMemo(() => parseEntries(raw), [raw]);

  const save = (snapshot: Snapshot) => writeEntries(key, [createEntry(snapshot), ...entries]);
  const remove = (id: string) => writeEntries(key, entries.filter((entry) => entry.id !== id));
  const clear = () => writeEntries(key, []);

  return { entries, save, remove, clear };
}
