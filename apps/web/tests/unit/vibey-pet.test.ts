import { describe, expect, it } from "vitest";
import { AWAY_AFTER, manaliHour, petMood, WARDROBE, wornOutfit, type PetContext } from "@/features/vibey3d/pet/mood";

// 2026-12-16 12:00 in Manali (06:30 UTC)
const NOON = Date.parse("2026-12-16T12:00:00+05:30");
const base: PetContext = { now: NOON, dateFrom: "", dateTo: "", upcomingPlan: false, joinedAPlan: false, goingToEvent: false, connected: false, lastVisit: null };

describe("Vibey the pet", () => {
  it("reads the hour in Manali, not the visitor's clock", () => {
    expect(manaliHour(NOON)).toBe(12);
    expect(manaliHour(Date.parse("2026-12-16T23:10:00+05:30"))).toBe(23);
  });

  it("waits, then packs once your dates are in, then has coffee when a plan is on", () => {
    expect(petMood(base).id).toBe("waiting");
    expect(petMood({ ...base, dateFrom: "2026-12-16", dateTo: "2026-12-20" }).pose).toBe("map");
    expect(petMood({ ...base, dateFrom: "2026-12-16", dateTo: "2026-12-20", upcomingPlan: true }).pose).toBe("coffee");
  });

  it("goes to bed at night in Manali", () => {
    expect(petMood({ ...base, now: Date.parse("2026-12-16T02:00:00+05:30"), upcomingPlan: true }).id).toBe("night");
  });

  it("naps when you have been away a few days, and only then", () => {
    expect(petMood({ ...base, lastVisit: NOON - AWAY_AFTER }).pose).toBe("sleepy");
    expect(petMood({ ...base, lastVisit: NOON - AWAY_AFTER + 60_000 }).id).toBe("waiting");
  });

  it("earns outfits by doing club things, and never wears one not earned", () => {
    const earned = (c: PetContext) => WARDROBE.filter((w) => w.earned(c)).map((w) => w.id);
    expect(earned(base)).toEqual(["hoodie", "cozy", "winter"]);
    const done = { ...base, dateFrom: "2026-12-01", dateTo: "2026-12-10", joinedAPlan: true, connected: true, goingToEvent: true };
    expect(earned(done)).toHaveLength(8);
    expect(wornOutfit("kullu", base)).toBe("hoodie");
    expect(wornOutfit("kullu", done)).toBe("kullu");
    expect(wornOutfit(null, done)).toBe("hoodie");
  });
});
