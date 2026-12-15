import { describe, expect, it } from "vitest";
import { areaCell, cellOf, distanceLabel, hexMap, plansNear, RES } from "@/lib/demo/nearby";
import { nearbyNotes } from "@/lib/demo/notifications";
import { allPlans } from "@/lib/demo/plans";
import { getResolution } from "h3-js";

const now = new Date("2026-12-09T08:00:00+05:30").getTime();
const plans = allPlans({ created: [], joined: [], left: [], messages: {} } as never, now);

describe("nearby plans on the hexagon grid", () => {
  it("keeps only a resolution 8 hexagon id for a point", () => {
    const cell = cellOf([32.2512, 77.1842]);
    expect(typeof cell).toBe("string");
    expect(getResolution(cell)).toBe(RES);
  });

  it("draws 1, 7, 19 hexagons for 0, 1, 2 rings", () => {
    const c = areaCell("old_manali");
    expect([0, 1, 2].map((r) => hexMap(c, r).length)).toEqual([1, 7, 19]);
  });

  it("finds Old Manali plans near Old Manali, closest first, and none far away in Kullu", () => {
    const near = plansNear(plans, areaCell("old_manali"), 2);
    expect(near.length).toBeGreaterThan(0);
    expect(near.every((n, i) => i === 0 || near[i - 1].rings <= n.rings)).toBe(true);
    expect(plansNear(plans, areaCell("kullu_valley"), 2)).toEqual([]);
  });

  it("labels distance in plain words", () => {
    expect(distanceLabel(0)).toBe("in your hexagon");
    expect(distanceLabel(2)).toBe("about 2 km away");
  });

  it("notifies about others' plans only, not ones I am in", () => {
    const near = plansNear(plans, areaCell("old_manali"), 3);
    const notes = nearbyNotes(near, () => false, now);
    expect(notes.every((n) => n.kind === "nearby" && n.href === "/home#plans")).toBe(true);
    expect(nearbyNotes(near, () => true, now)).toEqual([]);
  });
});

describe("anywhere", () => {
  it("lists every plan, Manali first by distance, then other towns", () => {
    const away = { ...plans[0], id: "p-kasol", place: "Kasol" };
    const all = plansNear([...plans, away], areaCell("old_manali"), "any");
    expect(all).toHaveLength(plans.length + 1);
    expect(all.at(-1)?.plan.id).toBe("p-kasol");
    expect(distanceLabel(all.at(-1)!.rings, "Kasol")).toBe("in Kasol");
    expect(plansNear([away], areaCell("old_manali"), 3)).toEqual([]);
  });
});
