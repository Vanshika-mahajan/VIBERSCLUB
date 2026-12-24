/**
 * Home's tabs, in the order of the contents (I to VIII). Each chapter opens on one of
 * ARPIT's clips, looping behind its title; the poster is the clip's first second, for the "more in the
 * club" tiles and for reduced motion.
 */
export const homeTabs = [
  { id: "your-vibe", label: "Your vibe", n: "I", video: "/home/sections/your-vibe.mp4", poster: "/home/sections/your-vibe.webp" },
  { id: "plans", label: "Quick plans", n: "II", video: "/home/sections/plans-bonfire.mp4", poster: "/home/sections/plans-bonfire.webp" },
  { id: "vibers-like-you", label: "Vibers like you", n: "III", video: "/home/sections/vibers-like-you.mp4", poster: "/home/sections/vibers-like-you.webp" },
  { id: "this-week", label: "This week", n: "IV", video: "/home/sections/this-week-ridge.mp4", poster: "/home/sections/this-week-ridge.webp" },
  { id: "day-plans", label: "Day plans", n: "V", video: "/home/sections/day-plans-clouds.mp4", poster: "/home/sections/day-plans-clouds.webp" },
  { id: "events", label: "Events", n: "VI", video: "/home/sections/events-dj.mp4", poster: "/home/sections/events-dj.webp" },
  { id: "explore", label: "Explore", n: "VII", video: "/home/sections/explore-ridge.mp4", poster: "/home/sections/explore-ridge.webp" },
  { id: "safe", label: "Stay safe", n: "VIII", video: "/home/sections/safe-trail.mp4", poster: "/home/sections/safe-trail.webp" },
] as const;

export type HomeTabId = (typeof homeTabs)[number]["id"];

export const isHomeTab = (id: string): id is HomeTabId => homeTabs.some((t) => t.id === id);

/** Discover is part of Vibers like you since 2026-12-09 (ARPIT); old #discover links open it */
export const tabFor = (id: string): string => (id === "discover" || id === "community" ? "vibers-like-you" : id);

/** asks Home's tabs to open a chapter (the contents send it) */
export const OPEN_TAB = "vc:open-tab";

/** Home tells others which tab is open now (it keeps it in the address with replaceState) */
export const TAB_CHANGED = "vc:tab-changed";
