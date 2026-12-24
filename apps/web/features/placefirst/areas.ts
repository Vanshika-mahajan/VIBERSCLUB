import { areas, type AreaId } from "@/lib/taxonomy";

/**
 * Where in Manali (ARPIT, 2026-12-24: "manali is vast in itself"). Manali is the one open place, so a
 * traveller picks an area of it. Areas sort what you see (yours first, the rest with how far), they
 * never hide anything, and they are areas only, never anyone's exact spot. Kullu valley (Kasol, Tosh,
 * Jibhi) counts as part of Manali.
 */
export const areaIds = Object.keys(areas) as AreaId[];
export const areaLabel = (id: string) => (id in areas ? areas[id as AreaId].label : "");

/** a typed place that is really an area of Manali ("Kasol", "old manali"), or null */
export function areaFromText(text: string): AreaId | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  for (const id of areaIds) {
    if (areas[id].label.toLowerCase() === t) return id;
    if (areas[id].synonyms.some((s) => t === s || t.startsWith(`${s},`) || t.startsWith(`${s} `))) return id;
  }
  return null;
}

/** rough positions in km from Mall Road, for "15 min away" (sample until the API knows roads) */
const at: Record<AreaId, [number, number]> = {
  mall_road: [0, 0],
  old_manali: [-1, 2],
  vashisht: [1.5, 2.5],
  aleo_prini: [0.5, -1.5],
  jagatsukh: [2, -5],
  solang: [-1, 12],
  naggar: [3, -20],
  kullu_valley: [5, -38],
};

/** minutes by road, rounded to 5; 0 for the same area */
export function minutesBetween(a: string, b: string): number {
  if (!(a in at) || !(b in at) || a === b) return 0;
  const [x1, y1] = at[a as AreaId];
  const [x2, y2] = at[b as AreaId];
  const km = Math.hypot(x1 - x2, y1 - y2);
  return Math.max(10, Math.round((km * 2.5) / 5) * 5);
}

/** "In your area" or "Solang and Palchan, 30 min away" */
export function nearLine(mine: string, theirs: string): string {
  if (!mine || !theirs) return areaLabel(theirs);
  if (mine === theirs) return "In your area";
  const m = minutesBetween(mine, theirs);
  const time = m >= 60 ? `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${m} min`;
  return `${areaLabel(theirs)}, ${time} away`;
}

/** a line for joining a plan outside your area, or "" when it's yours (or you haven't picked one) */
export function awayNote(mine: string, p: { area: string; place?: string; title: string }): string {
  if (!mine || !p.area || p.place || p.area === mine) return "";
  return `Heads up: ${p.title.replace(/[.!?]+$/, "")} is in ${areaLabel(p.area)}, about ${minutesBetween(mine, p.area)} min from you.`;
}
