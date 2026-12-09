import { describe, expect, it } from "vitest";
import { countedReports, DAY, isBanned, joinRule, levelOf, shownOnProfile, whatHappens } from "@/lib/demo/trust";
import { extrasOf } from "@/lib/demo/profiles";
import { genderOf, propertyAt, starterFor } from "@/lib/demo/journey";
import { vibers } from "@/lib/demo/people";

const t0 = Date.UTC(2026, 11, 1);

describe("plan join rule (ARPIT, 2026-12-09)", () => {
  it("a woman approves who joins; a man's plan is open", () => {
    expect(joinRule("woman")).toBe("approve");
    expect(joinRule("man")).toBe("open");
  });
});

describe("flag ladder at unverified places", () => {
  it("goes yellow, orange, red with three people on three different days", () => {
    expect(levelOf({ unverified: [{ by: "a", at: t0 }] })).toBe("yellow");
    expect(levelOf({ unverified: [{ by: "a", at: t0 }, { by: "b", at: t0 + DAY }] })).toBe("orange");
    const three = [{ by: "a", at: t0 }, { by: "b", at: t0 + DAY }, { by: "c", at: t0 + 2 * DAY }];
    expect(levelOf({ unverified: three })).toBe("red");
    expect(isBanned(levelOf({ unverified: three }))).toBe(true);
  });

  it("one person reporting again never counts twice", () => {
    expect(levelOf({ unverified: [{ by: "a", at: t0 }, { by: "a", at: t0 + DAY }, { by: "a", at: t0 + 5 * DAY }] })).toBe("yellow");
  });

  it("reports less than a day apart count once", () => {
    expect(countedReports([{ by: "a", at: t0 }, { by: "b", at: t0 + 3_600_000 }, { by: "c", at: t0 + 7_200_000 }])).toHaveLength(1);
  });

  it("a settled (withdrawn) flag does not count", () => {
    expect(levelOf({ unverified: [{ by: "a", at: t0, withdrawn: true }, { by: "b", at: t0 + DAY }] })).toBe("yellow");
  });
});

describe("verified places", () => {
  it("a confirmed, unsettled flag is red straight away, whatever came before", () => {
    expect(levelOf({ unverified: [{ by: "a", at: t0 }], verifiedRed: true })).toBe("red");
    expect(levelOf({ verifiedRed: true })).toBe("red");
  });
});

describe("profiles hide flags until red", () => {
  it("shows nothing for yellow and orange", () => {
    expect(shownOnProfile("yellow")).toBe("none");
    expect(shownOnProfile("orange")).toBe("none");
    expect(shownOnProfile("red")).toBe("red");
  });
});

describe("what happens after a flag, in the four cases", () => {
  it("verified + Viber: staff come, and a ban is possible; settled withdraws it", () => {
    const o = whatHappens({ verified: true }, "viber");
    expect(o.tone).toBe("safe");
    expect(o.steps.some((s) => /banned/i.test(s.text))).toBe(true);
    expect(o.ifSettled).toMatch(/withdrawn/);
  });
  it("verified + not a Viber: a ticket on the place's record", () => {
    const o = whatHappens({ verified: true }, "not-viber");
    expect(o.tone).toBe("ticket");
    expect(o.steps.some((s) => s.who === "Place record")).toBe(true);
  });
  it("unverified + Viber: the ladder, three different people", () => {
    const o = whatHappens({ verified: false }, "viber");
    expect(o.tone).toBe("ladder");
    expect(o.steps.some((s) => /three different people/.test(s.text))).toBe(true);
  });
  it("unverified + not a Viber: says plainly that the club cannot step in", () => {
    expect(whatHappens({ verified: false }, "not-viber").tone).toBe("gap");
  });
});

describe("first small step", () => {
  const mine = { from: new Date(2026, 11, 12), to: new Date(2026, 11, 18) };
  it("offers the shared cab when two people arrive the same day", () => {
    const v = vibers.find((x) => x.status === "visiting")!;
    const s = starterFor(v, { kind: "visiting", from: new Date(2026, 11, 12), to: new Date(2026, 11, 15) }, mine, []);
    expect(s.label).toBe("Split the cab from the bus stand");
    expect(s.message).toMatch(/12 Dec/);
  });
  it("asks a local for a tip", () => {
    const v = vibers.find((x) => x.status === "local")!;
    expect(starterFor(v, { kind: "local" }, mine, []).label).toBe("Ask for one local tip");
  });
});

describe("demo profiles", () => {
  it("every sample Viber has a full profile, steady between calls", () => {
    for (const v of vibers) {
      const x = extrasOf(v);
      expect(x.age).toBeGreaterThanOrEqual(22);
      expect(x.languages.length).toBeGreaterThan(0);
      expect(x.photos.length).toBeGreaterThan(1);
      expect(x.pastPlans.length).toBeGreaterThanOrEqual(2);
      expect(x.vouches).toHaveLength(2);
      expect(x.vouches.every((q) => q.fromId !== v.id)).toBe(true);
      expect(extrasOf(v)).toEqual(x);
    }
  });
  it("knows the plan hosts' rule and verified plan spots", () => {
    expect(genderOf("lena-fischer")).toBe("woman");
    expect(genderOf("tenzin")).toBe("man");
    expect(propertyAt("Drifters café")?.verified).toBe(true);
    expect(propertyAt("Café 1947")?.verified).toBe(false);
  });
});

describe("when you don't know who it is", () => {
  it("a verified place finds out; elsewhere it is kept on record", () => {
    expect(whatHappens({ verified: true }, "unknown").tone).toBe("safe");
    expect(whatHappens({ verified: false }, "unknown").title).toBe("We keep it on record for now");
  });
});
