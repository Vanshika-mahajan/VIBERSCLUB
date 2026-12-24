import { expect, test } from "@playwright/test";
import { lookAroundFirst } from "./trip";

/** Discover without swiping (ARPIT, 2026-12-07): Vibers on your dates and in your plans. Connect is a small first step (2026-12-09). */
test.beforeEach(async ({ page }) => {
  // sample portraits come from a photo CDN; keep tests independent of the network
  await page.route("**/images.pexels.com/**", (r) => r.abort());
  // a phone's "Message" opens Home's Chats tab, under the start on a first visit (2026-12-24)
  await lookAroundFirst(page);
  await page.goto("/discover");
});

test("shows Vibers on your dates, with no Like, Pass or Save", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Vibers on your dates", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Here when you are|Here this week/ })).toBeVisible();
  await expect(page.getByRole("button", { name: / with [A-Z]/ }).first()).toBeVisible();
  await expect(page.getByText("Every friendship here starts with something this small.")).toBeVisible();
  for (const name of ["Like", "Pass", "Save"]) await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
});

test("Connect (with a first chat idea), then Message once they accept", async ({ page }) => {
  // Meera is a sample Viber who accepts straight away in the demo
  await page.getByRole("button", { name: / with Meera$/ }).first().click();
  await page.getByRole("link", { name: "Message Meera" }).first().click();
  // a phone opens it in Home's Chats tab (ARPIT, 2026-12-24)
  await expect(page).toHaveURL(/\/chats\?with=|\/home#chats/);
  // the chat suggests a first message; tapping one fills the box
  const ideas = page.getByRole("group", { name: "Ideas for your first message" });
  await ideas.getByRole("button").first().click();
  await expect(page.getByRole("textbox", { name: /Message Meera/ })).not.toHaveValue("");
});

test("people from a plan you joined show under In your plans", async ({ page }) => {
  await expect(page.getByText(/Join a plan and the people in it show up here/)).toBeHidden();
  await page.goto("/plans");
  // Momos may lead as the big "Find a group" card (2026-12-24), or sit in the list
  await page.getByRole("button", { name: /^Join Momos|Meet them/ }).first().waitFor();
  const lead = page.getByRole("region", { name: "Find a group" });
  if (await lead.getByRole("heading", { name: /Momos/ }).count()) {
    await lead.getByRole("button", { name: /Meet them/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: /Join this group/ }).click();
  } else {
    await page.getByRole("region", { name: "Open plans" }).getByRole("button", { name: /^Join Momos/ }).click();
  }
  await page.keyboard.press("Escape");
  await page.goto("/discover");
  await expect(page.getByText("In Momos at the bridge stall").first()).toBeVisible();
});

test("changing your dates changes who is here", async ({ page }) => {
  const count = page.getByText(/· \d+ Vibers$/);
  await expect(count).toBeVisible();
  await page.getByRole("button", { name: "Travellers" }).click();
  await expect(page.getByRole("button", { name: "Travellers" })).toHaveAttribute("aria-pressed", "true");
  const before = await count.textContent();
  const far = new Date();
  far.setFullYear(far.getFullYear() + 1);
  const iso = far.toISOString().slice(0, 10);
  await page.locator("input[type=date]").nth(1).fill(iso);
  await page.locator("input[type=date]").nth(0).fill(iso);
  await expect(count).not.toHaveText(before!);
  // Vibey checks the map first, once the list is in sight (the preview look, now on every page)
  await page.getByRole("region", { name: "Here when you are" }).getByRole("status").scrollIntoViewIfNeeded();
  await expect(page.getByText(/Nobody on these dates yet/)).toBeVisible({ timeout: 10000 });
});

test("the main navigation stays reachable", async ({ page }, info) => {
  // on phones the bar of five along the foot is the way around (2026-12-19)
  test.skip(info.project.name === "phone", "covered by the bar of five test in home.spec");
  const nav = page.getByRole("navigation", { name: "Main" });
  // Explore is a chapter of Home now: the link takes you there
  await nav.getByRole("link", { name: "Explore" }).click();
  await expect(page).toHaveURL(/\/home#explore$/);
  await expect(page.locator("#explore")).toBeAttached();
});
