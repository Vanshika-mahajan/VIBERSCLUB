import { describe, expect, it } from "vitest";
import { sampleVibers } from "@/features/discover/sample-data";
import { overlapDays, parseDay, stayOf } from "@/lib/demo/dates";

describe("trip dates", () => {
  it("counts shared days, both ends included", () => {
    const a = { from: parseDay("2026-12-07"), to: parseDay("2026-12-13") };
    expect(overlapDays(a, { from: parseDay("2026-12-12"), to: parseDay("2026-12-20") })).toBe(2);
    expect(overlapDays(a, { from: parseDay("2026-12-14"), to: parseDay("2026-12-20") })).toBe(0);
    expect(overlapDays(a, a)).toBe(7);
  });

  it("gives locals no dates and visitors a fixed stay around today", () => {
    const today = new Date(2026, 11, 7);
    const local = sampleVibers.find((v) => v.status === "local")!;
    const visitor = sampleVibers.find((v) => v.status === "visiting")!;
    expect(stayOf(local, today).kind).toBe("local");
    const s1 = stayOf(visitor, today);
    expect(s1).toEqual(stayOf(visitor, today));
    if (s1.kind === "visiting") expect(s1.to > s1.from).toBe(true);
  });
});
