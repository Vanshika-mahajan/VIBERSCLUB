import { beforeEach, describe, expect, it } from "vitest";
import { allPlans, buildPlan, isIn, planActions, planStatus, spotsLeft, validatePlan, whenLabel } from "@/lib/demo/plans";

const now = new Date(2026, 11, 7, 14, 0).getTime();
const form = { kind: "sunset" as const, custom: "", area: "old_manali" as const, spot: "Hampta viewpoint", day: 0 as const, time: "17:30", spots: 4 };

describe("quick plans", () => {
  beforeEach(() => planActions.reset());

  it("posts a plan from four answers, titled from the kind and spot", () => {
    expect(validatePlan(form, now)).toEqual({});
    const p = buildPlan(form, now);
    expect(p.title).toBe("Sunset at Hampta viewpoint");
    expect(whenLabel(p.startsAt, now)).toBe("Today, 5:30 PM");
  });

  it("refuses a missing spot, a past time and too many people", () => {
    const e = validatePlan({ ...form, spot: "", time: "09:00", spots: 40 }, now);
    expect(Object.keys(e).sort()).toEqual(["spot", "spots", "time"]);
    expect(validatePlan({ ...form, kind: "other", custom: "" }, now).custom).toBeTruthy();
  });

  it("joining takes a spot and lets me chat until the plan ends", () => {
    planActions.create(buildPlan(form, now, "mine"));
    const s0 = { version: 1 as const, created: [], joined: [], left: [], messages: {} };
    const p = allPlans(s0, now).find((x) => x.id === "p-momos")!;
    const before = spotsLeft(s0, p);
    planActions.join(p.id);
    const s1 = { ...s0, joined: [p.id] };
    expect(isIn(s1, p)).toBe(true);
    expect(spotsLeft(s1, p)).toBe(before - 1);
    expect(planActions.send(p, "on my way", now)).toBe(true);
    expect(planActions.send(p, "late!", p.startsAt + 10 * 3_600_000)).toBe(false);
    expect(planStatus(p, p.startsAt + 10 * 3_600_000)).toBe("ended");
  });
});
