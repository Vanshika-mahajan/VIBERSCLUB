"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Palette trials on /preview (2026-12-19): flip the whole site between the current palette and three
 * new ones, on a phone or a laptop. The choice is kept in this browser; nothing changes on /home.
 */
const options = [
  { id: "", label: "Mela, day and night", swatch: ["#fff9ee", "#a8285f", "#1c1030", "#ffb020"] },
  { id: "now", label: "Old beige", swatch: ["#f7f2e8", "#2a1b13", "#3a442b", "#d5851f"] },
  { id: "melanight", label: "Mela Nights", swatch: ["#1c1030", "#fff1e6", "#f47aac", "#ffb020"] },
  { id: "blossom", label: "Blossom", swatch: ["#ffe8e7", "#443025", "#b7b15a", "#ec9c9d"] },
  { id: "sunny", label: "Sunny", swatch: ["#fff3c4", "#1f1a2e", "#2f6fdb", "#ff6b57"] },
  { id: "twilight", label: "Campfire Twilight", swatch: ["#f4f6fa", "#1b2436", "#3b5277", "#ff7a2f"] },
  { id: "afterdark", label: "After Dark", swatch: ["#141a26", "#f3eee6", "#8fb3d9", "#ff8a3d"] },
  { id: "golden", label: "Golden Hour", swatch: ["#ffffff", "#381f12", "#2f6f73", "#f0843c"] },
  { id: "rickshaw", label: "Rickshaw", swatch: ["#ffffff", "#0e0e0e", "#00875a", "#ffd400"] },
  { id: "holi", label: "Holi", swatch: ["#ffffff", "#1b1340", "#6a4cff", "#ff2e7e"] },
  { id: "monsoon", label: "Monsoon", swatch: ["#eef7f4", "#0b2e2a", "#0f8577", "#ff5a36"] },
  { id: "sundowner", label: "Sundowner", swatch: ["#1c1030", "#fff1e6", "#ff9e7a", "#ffc93c"] },
  { id: "night", label: "Night Out", swatch: ["#111015", "#f5f2ec", "#b69cff", "#c6ff3d"] },
  { id: "white", label: "Bright White", swatch: ["#ffffff", "#121212", "#2d5bff", "#ff4a1c"] },
  { id: "pop", label: "Colour Pop", swatch: ["#ffe45c", "#ffb59c", "#bcc9ff", "#ff4a1c"] },
  { id: "goa", label: "Goa Sunset", swatch: ["#fff6ec", "#1f1a3d", "#0f6e66", "#ff5a36"] },
  { id: "mela", label: "Marigold Mela", swatch: ["#fff9ee", "#2a0f2e", "#a8285f", "#ffb020"] },
  { id: "mint", label: "Mint and Tangerine", swatch: ["#f5f7f2", "#10282b", "#1e6b5c", "#ff7a1a"] },
] as const;

const KEY = "vc:palette";
const noop = () => () => {};

export function PaletteSwitcher() {
  const saved = useSyncExternalStore(
    noop,
    () => localStorage.getItem(KEY) ?? "",
    () => "",
  );
  const [pick, setPick] = useState<string | null>(null);
  const current = pick ?? saved;
  const [open, setOpen] = useState(false);

  // the default (ARPIT, 2026-12-19): Marigold Mela by day, Mela Nights from 6 pm to 6 am, by the
  // visitor's own clock, checked each minute so the site turns at dusk
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const h = new Date().getHours();
      const id = current === "" ? (h >= 18 || h < 6 ? "melanight" : "mela") : current;
      if (id === "now") delete root.dataset.palette;
      else root.dataset.palette = id;
    };
    apply();
    const timer = current === "" ? setInterval(apply, 60_000) : undefined;
    return () => {
      clearInterval(timer);
      delete root.dataset.palette;
    };
  }, [current]);

  const choose = (id: string) => {
    setPick(id);
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  };
  const now = options.find((o) => o.id === current) ?? options[0];

  return (
    <div className="vc-palette" data-open={open ? "" : undefined}>
      {open && (
        <ul className="vc-palette__list" aria-label="Try a palette">
          {options.map((o) => (
            <li key={o.id || "auto"}>
              <button type="button" aria-pressed={o.id === current} onClick={() => choose(o.id)}>
                <span className="vc-palette__swatch" aria-hidden="true">
                  {o.swatch.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </span>
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="vc-palette__toggle" aria-expanded={open} onClick={() => setOpen((x) => !x)}>
        <span className="vc-palette__swatch" aria-hidden="true">
          {now.swatch.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
        Palette: {now.label}
      </button>
    </div>
  );
}
