"use client";

import { useEffect, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ContrastIcon, Moon02Icon, Sun01Icon } from "@hugeicons/core-free-icons";

const KEY = "vc:palette";
const CHANGED = "vc:theme-changed";

/** the themes (ARPIT, 2026-12-20: "an option to switch between palettes like themes") */
const themes = [
  { id: "", label: "Auto: Mela by day, Mela Nights by night", icon: ContrastIcon },
  { id: "mela", label: "Day: Mela", icon: Sun01Icon },
  { id: "melanight", label: "Night: Mela Nights", icon: Moon02Icon },
] as const;
type ThemeId = (typeof themes)[number]["id"];

const subscribe = (cb: () => void) => {
  addEventListener(CHANGED, cb);
  addEventListener("storage", cb);
  return () => {
    removeEventListener(CHANGED, cb);
    removeEventListener("storage", cb);
  };
};
// an older trial pick saved in the browser counts as Auto
const read = (): ThemeId => {
  const v = localStorage.getItem(KEY);
  return v === "mela" || v === "melanight" ? v : "";
};
function useTheme(): ThemeId {
  return useSyncExternalStore(subscribe, read, () => "");
}

/**
 * Applies the chosen theme (ARPIT, 2026-12-19: Mela by day, Mela Nights by night). Auto turns at 6 am
 * and 6 pm by the visitor's own clock, checked each minute; Day and Night stay put.
 */
export function ClubPalette() {
  const theme = useTheme();
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const h = new Date().getHours();
      root.dataset.palette = theme || (h >= 18 || h < 6 ? "melanight" : "mela");
    };
    apply();
    const timer = theme ? undefined : setInterval(apply, 60_000);
    return () => {
      clearInterval(timer);
      delete root.dataset.palette;
    };
  }, [theme]);
  return null;
}

/** the theme button in the top line, beside the music: Auto, then Day, then Night */
export function ThemeButton() {
  const theme = useTheme();
  const i = themes.findIndex((t) => t.id === theme);
  const now = themes[i];
  const next = themes[(i + 1) % themes.length];
  return (
    <button
      type="button"
      className="vc-bell"
      data-sound="none"
      aria-label={`Theme: ${now.label}`}
      title={`Theme: ${now.label}. Click for ${next.label.split(":")[0]}.`}
      onClick={() => {
        if (next.id) localStorage.setItem(KEY, next.id);
        else localStorage.removeItem(KEY);
        dispatchEvent(new Event(CHANGED));
      }}
    >
      <HugeiconsIcon icon={now.icon} size={20} strokeWidth={1.6} />
    </button>
  );
}
