"use client";

import { usePhone } from "@/features/phone/phone";
import { useTrip } from "@/features/phone/trip";
import { useDemo } from "@/lib/demo/store";
import { placeLabel, type Plan } from "@/lib/demo/plans";

/**
 * One answer to "what do we know about this Viber's trip?", so no line in the club claims more than
 * they told us (ARPIT, 2026-12-22: "i want no conflicts"). Three cases:
 * - no place: talk about the whole club;
 * - a place, no dates: talk about the place, never "your dates" or "same dates";
 * - a place and dates: the trip, as before.
 * Outside the phone club (old pages) the place is Manali, as those pages always said.
 */
export function useTripFacts() {
  const phone = usePhone();
  const tr = useTrip();
  const me = useDemo((d) => d.me);
  const place = phone ? (tr?.place ?? "") : "Manali";
  const ready = !phone || !!tr;
  return {
    place,
    where: place.split(",")[0],
    hasDates: !!me.dateFrom,
    /** no place picked (only once the browser has read the trip, so nothing flashes) */
    looking: ready && !place,
    /** what to call the crowd you'd meet, in the words the facts allow */
    crowd: !place ? "in the club" : me.dateFrom ? "on your dates" : `into ${place.split(",")[0]}`,
  };
}

/** beach places get the beach lines at night, everywhere else the town's */
export const isBeach = (place: string) => /goa|arambol|vagator|varkala|gokarna|pondicherry/i.test(place);

/**
 * Where a plan is, said so it can't be mistaken for your own place: Manali's sample plans name only
 * the area (Vashisht), so anyone not in Manali also sees the town.
 */
export function usePlanWhere() {
  const { place } = useTripFacts();
  // with no place picked, Manali (the club's one open place) counts as yours
  const mine = place.split(",")[0] || "Manali";
  return (p: Pick<Plan, "area" | "place">) => {
    const town = p.place ?? "Manali";
    return p.place || town === mine ? placeLabel(p) : `${placeLabel(p)}, ${town}`;
  };
}
