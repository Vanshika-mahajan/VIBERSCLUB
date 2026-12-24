import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * The /preview palettes ARPIT chose (2026-12-19): Marigold Mela by day and Mela Nights after dark.
 * Every preview page has to stay readable (WCAG AA contrast, no serious axe findings) in both.
 */
const routes = ["/preview", "/preview/profile", "/preview/profile/settings"];

test.beforeEach(async ({ page }) => {
  await page.route("**/images.pexels.com/**", (r) => r.abort());
});

for (const palette of ["mela", "melanight"]) {
  for (const route of routes) {
    test(`${palette} ${route}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.addInitScript((p) => {
        localStorage.setItem("vc:palette", p);
        localStorage.setItem("vc:welcomed", "1");
      }, palette);
      await page.goto(route, { waitUntil: "load" });
      await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.locator("html")).toHaveAttribute("data-palette", palette);
      await page.waitForTimeout(800);
      const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("canvas").analyze();
      const serious = scan.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(" ")).join(" | ")}`);
      expect(serious, "accessibility").toEqual([]);
    });
  }
}
