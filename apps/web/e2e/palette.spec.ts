import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
const names = ["Today","Like my picture","Picture, lighter bands","Picture, sage page","Sage paper","Warm amber paper","Full Sage","Espresso night","Bold ivory"];
test("every starting mix in the palette lab keeps text readable", async ({ page }) => {
  await page.route("**/images.pexels.com/**", (r) => r.abort());
  await page.goto("/palette-preview");
  const bad: string[] = [];
  for (const n of names) {
    await page.getByRole("group", { name: "Starting mixes" }).getByRole("button", { name: n, exact: true }).click();
    await page.waitForTimeout(300);
    const r = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    for (const v of r.violations) bad.push(`${n}: ${v.nodes.length} → ${v.nodes.slice(0,2).map((x) => x.target.join(" ").slice(0,80)).join(" | ")}`);
  }
  expect(bad).toEqual([]);
});
