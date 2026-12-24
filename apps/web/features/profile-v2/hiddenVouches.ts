import { useSyncExternalStore } from "react";

/**
 * Vouches you chose to keep to yourself (ARPIT, 2026-12-21): hidden from your profile, still yours to
 * read, never deleted. Kept in this browser for the demo; the API holds it from M2 on.
 */
const KEY = "vc:hidden-vouches";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    cache = [];
  }
  return cache;
}
const EMPTY: string[] = [];

export function useHiddenVouches() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => EMPTY,
  );
}

export function setVouchHidden(id: string, hide: boolean) {
  const now = read().filter((x) => x !== id);
  cache = hide ? [...now, id] : now;
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  listeners.forEach((fn) => fn());
}
