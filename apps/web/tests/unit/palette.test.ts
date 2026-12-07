import { describe, expect, it } from "vitest";
import { CURRENT, contrast, presets, theme } from "@/features/palette/mix";

describe("palette lab", () => {
  it("today's strengths give today's paper and espresso type", () => {
    const t = theme(CURRENT);
    expect(t.paper.toUpperCase()).toBe("#F7F2E8");
    expect(t.dark).toBe(false);
  });

  it("every starting mix keeps text readable", () => {
    for (const p of presets) {
      const t = theme(p.s);
      for (const c of t.checks) expect(c.ratio, `${p.label}: ${c.label}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("a dark page turns the text ivory", () => {
    const t = theme({ set: "today", band: "espresso", bg: "espresso", bgAmount: 100, espresso: 50, sage: 50, amber: 50 });
    expect(t.dark).toBe(true);
    expect(contrast(t.tokens["--color-ink"], t.paper)).toBeGreaterThan(10);
  });
});
