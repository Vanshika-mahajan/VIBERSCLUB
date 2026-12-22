"use client";

import { useSyncExternalStore } from "react";

/**
 * Where a Viber is headed (ARPIT, 2026-12-20: the place and dates come first, at the very start).
 * The dates live on the Viber (me.dateFrom, me.dateTo) so the whole club follows them; the place is
 * kept here for the phone preview until the API stores a trip. Pan-India, not Manali only.
 */
export const places = [
  "Manali",
  "Arambol, Goa",
  "Rishikesh",
  "Kasol",
  "Hampi",
  "Varkala",
  "Gokarna",
  "Pondicherry",
  "Spiti",
  "Udaipur",
];

export type Trip = { place: string; skipped: boolean; editing: boolean };

const KEY = "vibers.trip.v1";
const blank: Trip = { place: "", skipped: false, editing: false };
let state: Trip = blank;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw)
      state = {
        ...blank,
        place: (JSON.parse(raw) as Partial<Trip>).place ?? "",
      };
  } catch {
    /* storage blocked: ask again next time */
  }
}

function set(next: Trip) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify({ place: next.place }));
  } catch {
    /* storage blocked: lasts until reload */
  }
  listeners.forEach((l) => l());
}

/** null until the browser has read what it remembers, so the first paint never flashes the question */
export function useTrip(): Trip | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => {
      load();
      return state;
    },
    () => null,
  );
}

export const trip = {
  /** the place right now, read outside React (the place-first gate) */
  peek(): string {
    load();
    return state.place;
  },
  setPlace(place: string) {
    load();
    set({ ...state, place, skipped: false, editing: false });
  },
  /** look around first; asked again on the next visit */
  skip() {
    load();
    set({ ...state, skipped: true, editing: false });
  },
  change() {
    load();
    set({ ...state, skipped: false, editing: true });
  },
};
