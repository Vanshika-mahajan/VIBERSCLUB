"use client";

import { useEffect } from "react";

const KEY = "vc:palette";

/**
 * ARPIT chose the palette (2026-12-19: Mela by day, Mela Nights by night), so the switcher is gone
 * (2026-12-20). This only applies the blend: Marigold Mela from 6 am, Mela Nights from 6 pm, by the
 * visitor's own clock, checked each minute so the site turns at dusk. An older trial pick saved in
 * the browser is ignored; tests may still pin "mela" or "melanight".
 */
export function ClubPalette() {
  useEffect(() => {
    const root = document.documentElement;
    const pinned = localStorage.getItem(KEY);
    const apply = () => {
      const h = new Date().getHours();
      root.dataset.palette = pinned === "mela" || pinned === "melanight" ? pinned : h >= 18 || h < 6 ? "melanight" : "mela";
    };
    apply();
    const timer = setInterval(apply, 60_000);
    return () => {
      clearInterval(timer);
      delete root.dataset.palette;
    };
  }, []);
  return null;
}
