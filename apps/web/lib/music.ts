"use client";

import { useSyncExternalStore } from "react";

/**
 * Background music for the whole site (ARPIT, 2026-12-09: "block-party-signal" as the site's music).
 * - Browsers do not let a page play sound before the person taps, clicks or types, so the music starts
 *   on the first of those, softly fading in.
 * - On by default. The speaker in the top line turns it off and on, and the choice is kept in this browser.
 * - It pauses while the tab is hidden and on pages with their own sound (the painted intro).
 */
const KEY = "vibers.music.v1";
const SRC = "/music/block-party-signal.mp3";
const VOLUME = 0.32;

let audio: HTMLAudioElement | null = null;
let fade: number | undefined;
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw === null ? true : raw === "on";
  } catch {
    return true;
  }
}
let on: boolean | null = null;
const isOn = () => (on ??= read());

function el() {
  if (!audio) {
    audio = new Audio(SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
  }
  return audio;
}

function rampTo(target: number, ms: number, then?: () => void) {
  const a = el();
  window.clearInterval(fade);
  const from = a.volume;
  const start = performance.now();
  fade = window.setInterval(() => {
    const k = Math.min((performance.now() - start) / ms, 1);
    a.volume = from + (target - from) * k;
    if (k === 1) {
      window.clearInterval(fade);
      then?.();
    }
  }, 40);
}

/** start (or keep) the music, if it is on; safe to call any number of times */
export function startMusic() {
  if (!isOn()) return;
  const a = el();
  if (!a.paused && a.volume > 0) return;
  a.play()
    .then(() => rampTo(VOLUME, 1500))
    .catch(() => {});
}

/** fade the music out and pause it (it keeps its place) */
export function pauseMusic() {
  if (!audio || audio.paused) return;
  rampTo(0, 400, () => audio?.pause());
}

export function setMusic(next: boolean) {
  on = next;
  try {
    window.localStorage.setItem(KEY, next ? "on" : "off");
  } catch {}
  if (next) startMusic();
  else pauseMusic();
  listeners.forEach((l) => l());
}

export function useMusic() {
  const value = useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    isOn,
    () => true,
  );
  return { on: value, toggle: () => setMusic(!value) };
}
