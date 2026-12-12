import { describe, expect, it } from "vitest";
import {
  AGE_BANDS,
  adultOn,
  ageLabel,
  ageOn,
  customAgeError,
  fitsAge,
  inBand,
} from "@/lib/demo/ages";
import { validate } from "@/features/events/HostForm";

describe("event age groups", () => {
  it("has ARPIT's seven bands, an edge age going up a band", () => {
    expect(AGE_BANDS.map((b) => b.label)).toEqual([
      "18–30",
      "30–40",
      "40–50",
      "50–60",
      "60–70",
      "70–80",
      "80–90",
    ]);
    expect(fitsAge(AGE_BANDS[0], 29)).toBe(true);
    expect(fitsAge(AGE_BANDS[0], 30)).toBe(false);
    expect(fitsAge(AGE_BANDS[1], 30)).toBe(true);
    expect(fitsAge(AGE_BANDS[6], 90)).toBe(true);
  });

  it("lets anyone 18+ into open events and nobody under 18 anywhere", () => {
    expect(fitsAge(undefined, 18)).toBe(true);
    expect(fitsAge(undefined, 17)).toBe(false);
    expect(fitsAge({ min: 18, max: 99 }, 16)).toBe(false);
    expect(ageLabel(undefined)).toBe("All ages");
    expect(ageLabel({ min: 25, max: 35 })).toBe("25–35");
  });

  it("filters by band: open events always show, ranges show when they overlap", () => {
    expect(inBand(undefined, AGE_BANDS[3])).toBe(true);
    expect(inBand({ min: 25, max: 45 }, AGE_BANDS[1])).toBe(true);
    expect(inBand({ min: 25, max: 45 }, AGE_BANDS[3])).toBe(false);
    expect(inBand(AGE_BANDS[0], AGE_BANDS[1])).toBe(false);
  });

  it("checks custom ranges", () => {
    expect(customAgeError(16, 30)).toMatch(/18\+/);
    expect(customAgeError(40, 30)).toMatch(/at least/);
    expect(customAgeError(25, 35)).toBe("");
    const today = new Date(2026, 11, 12);
    const base = {
      title: "Sunset walk",
      meetingPoint: "x",
      date: "2026-12-13",
      time: "17:00",
      capacity: 8,
      priceInr: 0,
      description: "A slow walk with chai at the top.",
    };
    expect(
      validate({ ...base, ages: { min: 10, max: 30 } }, today).ages,
    ).toBeTruthy();
    expect(
      validate({ ...base, ages: AGE_BANDS[0] }, today).ages,
    ).toBeUndefined();
  });

  it("counts age from the birth date, birthday included", () => {
    const today = new Date(2026, 11, 12);
    expect(ageOn("2000-12-12", today)).toBe(26);
    expect(ageOn("2000-12-13", today)).toBe(25);
    expect(ageOn("2009-01-01", today)).toBe(17);
    expect(adultOn("2009-01-01")).toEqual(new Date(2027, 0, 1));
  });
});
