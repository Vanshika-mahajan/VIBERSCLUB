import type { VibeyPoseName } from "../poses";
import type { VibeyOutfitName } from "../wardrobe";

/*
 * Vibey as a pet (ARPIT, 2026-12-16): he lives in his den, you visit him, and he answers your trip.
 * No feeding, no chores, nothing that nags. Pure functions, so the rules are easy to test.
 */

export type PetContext = {
  now: number;
  /** your trip dates as yyyy-mm-dd, empty when not set */
  dateFrom: string;
  dateTo: string;
  /** you are in a plan that has not ended yet */
  upcomingPlan: boolean;
  /** you have ever joined (or hosted) a quick plan */
  joinedAPlan: boolean;
  /** you are going to at least one event */
  goingToEvent: boolean;
  /** at least one connection said yes */
  connected: boolean;
  /** when you last opened his den (ms), or null the first time */
  lastVisit: number | null;
};

export type Mood = { id: "away" | "night" | "plan" | "packing" | "waiting"; pose: VibeyPoseName; line: string };

const DAY = 86_400_000;
/** away this long and he has dozed off by the time you come back */
export const AWAY_AFTER = 3 * DAY;

/** the hour in Manali (India Standard Time, UTC+5:30), whatever the visitor's own clock says */
export const manaliHour = (now: number) => Math.floor(((now / 3_600_000 + 5.5) % 24 + 24) % 24);

/** end of a yyyy-mm-dd day in Manali, in ms */
const endOfDay = (iso: string) => Date.parse(`${iso}T23:59:59+05:30`);

export const tripOver = (c: Pick<PetContext, "dateTo" | "now">) => !!c.dateTo && c.now > endOfDay(c.dateTo);

export function petMood(c: PetContext): Mood {
  if (c.lastVisit !== null && c.now - c.lastVisit >= AWAY_AFTER) return { id: "away", pose: "sleepy", line: "You were away, so he napped. Tap to wake him." };
  const h = manaliHour(c.now);
  if (h >= 22 || h < 6) return { id: "night", pose: "bedtime", line: "Late in Manali. Lights out soon." };
  if (c.upcomingPlan) return { id: "plan", pose: "coffee", line: "Plan's on. He's had his coffee." };
  if (c.dateFrom && c.dateTo && !tripOver(c)) return { id: "packing", pose: "map", line: "Your dates are in. He's reading the map." };
  return { id: "waiting", pose: "hello", line: "Set your dates and he'll start packing." };
}

/** his wardrobe: three to start with, the rest earned by doing club things */
export const WARDROBE: { id: VibeyOutfitName; label: string; earn?: string; earned: (c: PetContext) => boolean }[] = [
  { id: "hoodie", label: "Maroon hoodie", earned: () => true },
  { id: "cozy", label: "Cozy sweater", earned: () => true },
  { id: "winter", label: "Winter", earned: () => true },
  { id: "biker", label: "Biker", earn: "Set your trip dates", earned: (c) => !!(c.dateFrom && c.dateTo) },
  { id: "cafe", label: "Café host", earn: "Join your first plan", earned: (c) => c.joinedAPlan },
  { id: "date", label: "Date night", earn: "Make your first connection", earned: (c) => c.connected },
  { id: "campfire", label: "Campfire", earn: "Go to your first event", earned: (c) => c.goingToEvent },
  { id: "kullu", label: "Kullu cap", earn: "Finish your trip", earned: (c) => tripOver(c) },
];

/** the outfit he wears: your pick if you have earned it, else the hoodie */
export function wornOutfit(picked: string | null, c: PetContext): VibeyOutfitName {
  const w = WARDROBE.find((x) => x.id === picked);
  return w && w.earned(c) ? w.id : "hoodie";
}
