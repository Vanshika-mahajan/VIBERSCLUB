"use client";

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { PlansScreen } from "@/features/plans/PlansScreen";

/**
 * Preview of a new colour strength taken from ARPIT's reference picture (2026-12-07): warmer cream,
 * deep olive instead of espresso, dusk blue as the second voice instead of sage, amber kept as the
 * action. It overrides the theme tokens on this page only; nothing else on the site changes.
 */
const proposed = {
  "--color-canvas": "#F8EBDB",
  "--color-recess": "#FBF3E8",
  "--color-surface": "#F1E2CE",
  "--color-raised": "#F4E6D4",
  "--color-ivory": "#F8EBDB",
  "--color-ink": "#282814",
  "--color-ink2": "#3E3E28",
  "--color-muted": "#5E5B45",
  "--color-espresso": "#32331E",
  "--color-olive": "#32331E",
  "--color-brand": "#32331E",
  "--color-brand-hover": "#45462C",
  "--color-cta": "#DE7E1E",
  "--color-cta-hover": "#E8963F",
  "--color-on-amber": "#282814",
  "--color-on-cta": "#F8EBDB",
  "--color-accent": "#9A4F0A",
  "--color-sage": "#3B5C6F",
  "--color-sage-ink": "#3B5C6F",
  "--color-sage-deep": "#2E4A5A",
  "--color-sage-num": "#4E7186",
  "--color-accent-wash": "#DCE4E6",
  "--color-mist": "#DCE4E6",
  "--color-sand": "#E8DAC5",
  "--color-line": "rgba(40, 40, 20, 0.14)",
  "--color-line2": "rgba(40, 40, 20, 0.3)",
} as CSSProperties;

const swatches = {
  current: [
    ["Ivory", "#F7F2E8"],
    ["Espresso", "#2A1B13"],
    ["Sage", "#879A6B"],
    ["Amber", "#D5851F"],
  ],
  proposed: [
    ["Cream", "#F8EBDB"],
    ["Deep olive", "#32331E"],
    ["Dusk blue", "#3B5C6F"],
    ["Amber", "#DE7E1E"],
  ],
} as const;

export function PalettePreview() {
  const [mode, setMode] = useState<"current" | "proposed">("proposed");
  // the whole page takes the colours (top line and contents too), and goes back when you leave it
  useEffect(() => {
    if (mode !== "proposed") return;
    const root = document.documentElement;
    const entries = Object.entries(proposed as Record<string, string>);
    for (const [k, v] of entries) root.style.setProperty(k, v);
    document.body.style.background = "#F8EBDB";
    return () => {
      for (const [k] of entries) root.style.removeProperty(k);
      document.body.style.background = "";
    };
  }, [mode]);
  return (
    <div>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="kicker">Palette preview</h1>
          <div className="flex gap-2" role="group" aria-label="Palette">
            <button type="button" className="chip" aria-pressed={mode === "current"} onClick={() => setMode("current")}>Current</button>
            <button type="button" className="chip" aria-pressed={mode === "proposed"} onClick={() => setMode("proposed")}>From your picture</button>
          </div>
        </div>
        <ul className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Colours">
          {swatches[mode].map(([name, hex]) => (
            <li key={name} className="border border-line">
              <span className="block h-16" style={{ background: hex }} />
              <span className="block px-3 py-2 text-sm">
                <b className="block">{name}</b>
                <span className="text-muted">{hex}</span>
              </span>
            </li>
          ))}
        </ul>

        <section data-tone="dark" className="mb-12 bg-brand px-6 py-10 text-on-cta md:px-10 md:py-14" aria-label="Sample band">
          <p className="mb-4 text-[0.7rem] tracking-[0.2em] uppercase opacity-80">A cultural lifestyle community</p>
          <p className="font-display text-[2.6rem] leading-[0.92] font-bold tracking-[-0.03em] md:text-[4.4rem]">
            Spaces for curious people<span className="text-cta">.</span>
          </p>
          <div className="mt-8 grid gap-6 border-t border-white/20 pt-6 sm:grid-cols-3">
            {[["01", "People", "Meet Vibers on your dates."], ["02", "Places", "Spots locals love."], ["03", "Events", "Bonfires, treks, jams."]].map(([n, t, d]) => (
              <div key={n}>
                <span className="text-sm opacity-80">{n}</span>
                <b className="block font-display text-2xl">{t}</b>
                <span className="text-sm opacity-85">{d}</span>
              </div>
            ))}
          </div>
        </section>

        <PlansScreen />
      </div>
    </div>
  );
}
