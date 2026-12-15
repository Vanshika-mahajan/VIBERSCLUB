import { cellToBoundary, cellToLatLng, gridDisk, gridDistance, latLngToCell } from "h3-js";
import type { Plan } from "@/lib/demo/plans";
import type { AreaId } from "@/lib/taxonomy";

/**
 * Plans near you, on Uber's H3 hexagon grid (ARPIT, 2026-12-09). The valley is cut into hexagons of
 * about 0.7 km² (resolution 8, edge about 460 m). A plan sits in the hexagon of its public meeting
 * spot; you sit in the hexagon of where you stay (your area, or your phone's location turned into a
 * hexagon on the device). "Near" means within a few rings of hexagons around yours.
 * Only hexagon ids are ever kept or sent, never a point: someone's hexagon says "this part of Old
 * Manali", not where they are (ADR-0006 named areas, made finer). The API does the same with h3-py.
 */
export const RES = 8;
/** each ring of neighbours adds about this much distance */
export const KM_PER_RING = 0.9;

type LatLng = [number, number];

/** the middle of each named area */
export const areaCenter: Record<AreaId, LatLng> = {
  old_manali: [32.2512, 77.1842],
  vashisht: [32.2585, 77.1912],
  mall_road: [32.2432, 77.1892],
  aleo_prini: [32.2305, 77.1905],
  jagatsukh: [32.2005, 77.1995],
  solang: [32.3165, 77.1575],
  naggar: [32.1105, 77.1705],
  kullu_valley: [31.9605, 77.1105],
};

/** public meeting spots in the sample plans (venues are public; people's locations never are) */
const spots: Record<string, LatLng> = {
  "hampta viewpoint": [32.2552, 77.1818],
  "old manali bridge": [32.2489, 77.1868],
  "drifters café": [32.2528, 77.1829],
  "vashisht temple square": [32.2581, 77.1921],
  "café 1947": [32.2521, 77.1846],
  "mall road taxi stand": [32.2434, 77.1888],
  "vashisht german bakery": [32.2574, 77.1903],
};

export const spotPoint = (p: Pick<Plan, "spot" | "area">): LatLng => spots[p.spot.toLowerCase()] ?? areaCenter[p.area];
export const cellOf = ([lat, lng]: LatLng) => latLngToCell(lat, lng, RES);
export const areaCell = (a: AreaId) => cellOf(areaCenter[a]);

export type NearbyPlan = { plan: Plan; cell: string; rings: number; km: number };
/** how far to look: a number of rings of hexagons, or anywhere (ARPIT, 2026-12-09) */
export type Reach = 1 | 2 | 3 | "any";

const ringsBetween = (a: string, b: string) => {
  try {
    return gridDistance(a, b);
  } catch {
    return Infinity; // too far apart for the grid to count (another region)
  }
};

/** plans whose hexagon is within `rings` of mine (or every plan, for anywhere), closest first */
export function plansNear(plans: Plan[], center: string, rings: Reach): NearbyPlan[] {
  const disk = rings === "any" ? null : new Set(gridDisk(center, rings));
  return plans
    .filter((plan) => rings === "any" || !plan.place)
    .map((plan) => {
      const cell = cellOf(spotPoint(plan));
      const n = plan.place ? Infinity : !disk || disk.has(cell) ? ringsBetween(center, cell) : NaN;
      return { plan, cell, rings: n };
    })
    .filter((x) => !Number.isNaN(x.rings))
    .map((x) => ({ ...x, km: Number.isFinite(x.rings) ? Math.round(x.rings * KM_PER_RING * 10) / 10 : Infinity }))
    .sort((a, b) => a.rings - b.rings || a.plan.startsAt - b.plan.startsAt);
}

export const distanceLabel = (rings: number, place?: string) =>
  place ? `in ${place}` : !Number.isFinite(rings) ? "far away" : rings === 0 ? "in your hexagon" : `about ${Math.max(1, Math.round(rings * KM_PER_RING))} km away`;

/** the hexagons to draw: each with its outline as [lat, lng] points and its ring */
export function hexMap(center: string, rings: number) {
  return gridDisk(center, rings).map((cell) => ({ cell, ring: gridDistance(center, cell), outline: cellToBoundary(cell) as LatLng[] }));
}

export const cellCenter = (cell: string) => cellToLatLng(cell) as LatLng;
