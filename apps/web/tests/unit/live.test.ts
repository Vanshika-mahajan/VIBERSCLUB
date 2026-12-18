import { describe, expect, it } from "vitest";
import { agoShort, liveSpotsLeft, startsIn } from "@/features/live/live";
import type { Plan } from "@/lib/demo/plans";

const plan = (startsAt: number, durationHours = 2) => ({ startsAt, durationHours }) as Plan;

describe("live club", () => {
  it("live joins take spots but always leave one seat, and a full plan stays full", () => {
    expect(liveSpotsLeft(4, ["a"])).toBe(3);
    expect(liveSpotsLeft(2, ["a", "b", "c"])).toBe(1);
    expect(liveSpotsLeft(0, ["a"])).toBe(0);
    expect(liveSpotsLeft(3, undefined)).toBe(3);
  });
  it("says when a plan starts", () => {
    const now = 1_000_000_000_000;
    expect(startsIn(plan(now + 25 * 60_000), now)).toBe("Starts in 25 min");
    expect(startsIn(plan(now + 125 * 60_000), now)).toBe("Starts in 2 h");
    expect(startsIn(plan(now + 150 * 60_000), now)).toBe("Starts in 2 h 30 min");
    expect(startsIn(plan(now - 10 * 60_000), now)).toBe("On now");
    expect(agoShort(now - 20_000, now)).toBe("just now");
    expect(agoShort(now - 4 * 60_000, now)).toBe("4 min ago");
  });
});
