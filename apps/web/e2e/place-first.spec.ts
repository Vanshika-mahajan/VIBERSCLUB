import { expect, test } from "@playwright/test";

/**
 * The place-first start at /preview/place (ARPIT, 2026-12-22): only "Where to?" at first, one optional
 * tap after it, and dates asked only when something needs them (Connect, the group chat) or set by
 * joining a plan.
 */
test.beforeEach(async ({ page }) => {
  await page.route("**/images.pexels.com/**", (r) => r.abort());
});

test("place only, then Connect asks for dates and goes through", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "the bottom-bar Home is the phone layout");
  await page.goto("/preview/place");
  await expect(page.getByRole("heading", { name: "Where to?" })).toBeVisible();
  // no dates on the first screen
  await expect(page.locator('input[type="date"]')).toHaveCount(0);

  await page.getByRole("button", { name: /Not sure yet/ }).click();
  await page.getByRole("button", { name: "Manali" }).first().click();
  // where in Manali is one optional tap (2026-12-24)
  await page.getByRole("button", { name: /Not sure yet, all of Manali/ }).click();
  await page.getByRole("button", { name: /Going soon/ }).click();

  await expect(page.getByText("Manali. Going soon")).toBeVisible({ timeout: 10_000 });
  // no dates yet, so the tab names the place instead of "town" on your dates (2026-12-22)
  // Who's into Manali sits in the same part as the plans now (ARPIT, 2026-12-24)
  await expect(page.getByRole("heading", { name: "Who's into Manali" })).toBeVisible();

  await page.locator("#ph-vibers ul button").first().click();
  await page.getByRole("button", { name: /^Connect with/ }).click();
  await expect(page.getByRole("heading", { name: "When are you in Manali?" })).toBeVisible();
  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("button", { name: "Save and connect" }).click();
  await expect(page.getByRole("button", { name: "Asked. Waiting on them" })).toBeVisible();
});

test("just dreaming follows the place; the group waits for dates", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "the bottom-bar Home is the phone layout");
  await page.goto("/preview/place?again");
  await page.fill("#pf-place", "Manali");
  await page.getByRole("button", { name: "Manali", exact: true }).click();
  await page.getByRole("button", { name: /let's go/ }).click();
  await page.getByRole("button", { name: "Old Manali" }).click();
  await page.getByRole("button", { name: /Just dreaming/ }).click();
  await page.getByRole("tab", { name: "Group chat" }).first().click({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Following Manali" })).toBeVisible();
  await page.getByRole("button", { name: "Add dates, join the group" }).click();
  await page.getByRole("button", { name: "I'm here now" }).click();
  await page.getByRole("button", { name: "Save and join" }).click();
  await expect(page.getByRole("region", { name: "Manali group chat" })).toBeVisible();
});

test("Manali first: another place is coming soon, an area of Manali is Manali", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "the bottom-bar Home is the phone layout");
  await page.goto("/preview/place?again");
  await page.fill("#pf-place", "Goa");
  await expect(page.getByText("Not there yet. More places coming soon.")).toBeVisible();
  // Kasol is in Kullu valley, which is part of the club's Manali (ARPIT, 2026-12-24)
  await page.fill("#pf-place", "Kasol");
  await page.getByRole("button", { name: /Manali, let's go/ }).click();
  await expect(page.getByRole("heading", { name: /Kullu valley, Manali/ })).toBeVisible();
  await page.getByRole("button", { name: /Going soon/ }).click();
  await expect(page.getByText("Manali · Kullu valley. Going soon")).toBeVisible({ timeout: 10_000 });
});
