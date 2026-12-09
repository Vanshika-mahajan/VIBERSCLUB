import type { Viber } from "@/features/discover/types";
import { places } from "@/lib/demo/data";
import { properties, type Property } from "@/lib/demo/journey";
import { vibers } from "@/lib/demo/people";

/**
 * Everything a real profile will hold, made up but steady for each sample Viber (the API returns the
 * real thing from M2 on): age, languages, photos, past plans, places stayed at and what other Vibers
 * said after a plan. Dates, trust certificate and live plans come from their own modules.
 */
export type PastPlan = { title: string; when: string; people: number };
export type Vouch = { fromId: string; text: string; plan: string };
export type StayedAt = { property: Property; how: "stayed" | "runs" };

export type ProfileExtras = {
  age: number;
  languages: string[];
  photos: string[];
  pastPlans: PastPlan[];
  stayed: StayedAt[];
  vouches: Vouch[];
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const pick = <T,>(list: T[], h: number, n: number): T[] => {
  const out: T[] = [];
  for (let i = 0; out.length < Math.min(n, list.length) && i < list.length * 8; i++) {
    const x = list[((h >>> 0) + i * 7 + Math.floor(i / list.length)) % list.length];
    if (!out.includes(x)) out.push(x);
  }
  return out;
};

const pastByInterest: [string[], string][] = [
  [["day_hikes", "multi_day_treks", "forest_walks"], "Walk to Jogini falls"],
  [["cafe_hopping", "coffee_culture", "coworking", "workation"], "Coffee and work at The Slow Pine"],
  [["sunrise_and_sunset", "photography"], "Sunset at Hampta viewpoint"],
  [["live_music", "music_jamming", "open_mic", "bonfire_nights"], "Jam night at Drifters café"],
  [["camping", "stargazing", "river_side_chill"], "Bonfire by the Parvati"],
  [["temples_and_heritage", "village_life"], "Morning walk to Hadimba temple"],
  [["yoga", "meditation", "hot_springs"], "Dawn yoga above Vashisht"],
];
const anyPast = ["Momos at the Old Manali bridge", "Shared cab from the bus stand", "Breakfast at the German bakery"];
const months = ["Oct 2026", "Nov 2026", "Nov 2026", "Sep 2026"];

const vouchLines = [
  "Turned up on time and made the whole group feel easy.",
  "Shared the cab from the bus stand and we've been friends since.",
  "Kind, calm and great company on the trail.",
  "Looked out for everyone in the group. Would plan with again.",
  "Knew all the good spots and was happy to share them.",
];

/** who runs which place, in the sample world */
const runs: Record<string, string> = { "harish-negi": "harish-rooftop", "saanvi-thakur": "saanvi-orchard" };

export function extrasOf(v: Viber): ProfileExtras {
  const h = hash(v.id);
  const languages = v.status === "local" ? ["Hindi", "Pahari", "English"] : ["English", ...pick(["Hindi", "German", "French", "Hebrew", "Nepali", "Spanish"], h, 1)];
  const placePhotos = places.filter((p) => p.photoUrl && p.interests.some((i) => v.interests.includes(i))).map((p) => p.photoUrl!);
  const photos = [v.photoUrl, ...pick(placePhotos.length >= 3 ? placePhotos : places.flatMap((p) => (p.photoUrl ? [p.photoUrl] : [])), h, 3)].filter((x): x is string => Boolean(x));
  const titles = [...pastByInterest.filter(([ids]) => ids.some((i) => v.interests.includes(i))).map(([, t]) => t), ...anyPast];
  const pastPlans = titles.slice(0, 2 + (h % 3)).map((title, i) => ({ title, when: months[(h + i) % months.length], people: 3 + ((h >>> (i + 2)) % 5) }));
  const own = runs[v.id] ? properties.filter((p) => p.id === runs[v.id]).map((property) => ({ property, how: "runs" as const })) : [];
  const stayed =
    v.status === "local"
      ? own
      : pick(properties.filter((p) => p.kind !== "Café"), h, 1 + (h % 2)).map((property) => ({ property, how: "stayed" as const }));
  const others = vibers.filter((x) => x.id !== v.id);
  const vouches = pick(others, h >>> 3, 2).map((o, i) => ({ fromId: o.id, text: vouchLines[(h + i * 3) % vouchLines.length], plan: pastPlans[i % pastPlans.length]?.title ?? anyPast[0] }));
  return { age: 22 + (h % 17), languages, photos, pastPlans, stayed, vouches };
}
