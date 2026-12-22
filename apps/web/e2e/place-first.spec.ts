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
  await page.getByRole("button", { name: /Going soon/ }).click();

  await expect(page.getByText("Manali. Going soon")).toBeVisible({ timeout: 10_000 });
  // no dates yet, so the tab names the place instead of "town" on your dates (2026-12-22)
  await page.getByRole("tab", { name: "Who's into Manali" }).first().click();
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
  await page.fill("#pf-place", "Arambol");
  await page.getByRole("button", { name: "Arambol, Goa" }).click();
  await page.getByRole("button", { name: /let's go/ }).click();
  await page.getByRole("button", { name: /Just dreaming/ }).click();
  await page.getByRole("tab", { name: "Group chat" }).first().click({ timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "Following Arambol" })).toBeVisible();
  await page.getByRole("button", { name: "Add dates, join the group" }).click();
  await page.getByRole("button", { name: "I'm here now" }).click();
  await page.getByRole("button", { name: "Save and join" }).click();
  await expect(page.getByRole("region", { name: "Arambol, Goa group chat" })).toBeVisible();
});
