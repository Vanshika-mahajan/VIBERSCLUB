import { expect, test } from "@playwright/test";
import { lookAroundFirst } from "./trip";

// The simplified Home demo (ARPIT, 2026-12-09): dates, who's here, plans, places, stay safe.
test.beforeEach(async ({ page }) => {
  await lookAroundFirst(page);
});

test("the Viber journey works end to end", async ({ page }) => {
  await page.goto("/home-v2");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Start small.");

  // 1. dates and who you are
  await page.getByRole("button", { name: "A woman" }).click();
  await page.getByRole("button", { name: /See who is here on my dates/ }).click();

  // 2. who's here: send a small first step
  await expect(page.getByRole("heading", { name: "Who's here", exact: true })).toBeVisible();
  await expect(page.getByText("Every friendship here starts with something this small.")).toBeVisible();
  const step = page.locator("ul li").getByRole("button", { name: /with / }).first();
  await step.click();
  await expect(page.getByRole("status").filter({ hasText: "Sent." }).first()).toBeVisible();

  // 3. plans: a woman's plan needs her approval
  await page.getByRole("navigation", { name: "Your journey" }).getByRole("button", { name: /Plans/ }).click();
  await expect(page.getByText("When a woman hosts")).toBeVisible();
  await page.getByRole("button", { name: "Ask to join" }).first().click();
  await expect(page.getByText(/Waiting for .* to approve/).first()).toBeVisible();
  await expect(page.getByText("You're in").first()).toBeVisible({ timeout: 8000 });

  // 5. stay safe: the gap case says so plainly
  await page.getByRole("navigation", { name: "Your journey" }).getByRole("button", { name: /Stay safe/ }).click();
  await page.getByRole("button", { name: "A place that is not verified" }).click();
  await page.getByRole("button", { name: "Someone not on Vibers Club" }).click();
  await expect(page.getByText("Vibers Club cannot step in here")).toBeVisible();
});

test("a demo profile has everything a real one will", async ({ page }) => {
  await page.goto("/home-v2/vibers/lena-fischer");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lena Fischer");
  for (const label of ["Their vibe", "Into", "Her plans", "Plans done", "Stayed at", "What Vibers say"]) {
    await expect(page.getByRole("heading", { name: label })).toBeVisible();
  }
  await expect(page.getByLabel("Trust certificate of Lena Fischer")).toBeVisible();
  await expect(page.getByText("In Manali")).toBeVisible();
});

// The same features inside the real Home (ARPIT, 2026-12-09: keep my Home, add the features)
test("Home's Quick plans: a woman's plan needs her approval", async ({ page }) => {
  await page.goto("/plans");
  // the switch lives in the New plan sheet since 2026-12-19 (phones): on by default for a woman, off for a man
  await page.getByRole("button", { name: /New plan/ }).first().click();
  const sheet = page.getByRole("dialog");
  const approve = sheet.getByRole("switch", { name: /I approve who joins my plans/ });
  await sheet.getByRole("button", { name: "Woman", exact: true }).click();
  await expect(approve).toBeChecked();
  await sheet.getByRole("button", { name: "Man", exact: true }).click();
  await expect(approve).not.toBeChecked();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Ask Lena to join/ }).click();
  await expect(page.getByText("Waiting for Lena").first()).toBeVisible();
  await expect(page.getByText(/Lena approved you/)).toBeVisible({ timeout: 8000 });
});

test("Home has a Stay safe chapter", async ({ page }) => {
  await page.goto("/home#safe");
  await expect(page.getByRole("heading", { name: "What happens after a flag?" }).first()).toBeVisible({ timeout: 15000 });
});

test("an event can be shared with a connected Viber", async ({ page }) => {
  await page.goto("/events/cafe-crawl");
  await page.getByRole("button", { name: "Share with a Viber" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("heading", { name: "Share this event" })).toBeVisible();
  await sheet.getByRole("button", { name: /^Send to / }).first().click();
  await expect(sheet.getByText("Sent", { exact: true })).toBeVisible();
});

test("plans near you shows the hexagons around you", async ({ page }) => {
  await page.goto("/plans");
  await expect(page.getByRole("heading", { name: "Plans near you" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Map of 19 hexagons around you/ })).toBeVisible();
  await page.getByRole("button", { name: /3 rings/ }).click();
  await expect(page.getByRole("img", { name: /Map of 37 hexagons around you/ })).toBeVisible();
  await page.getByRole("button", { name: "Anywhere" }).click();
  await expect(page.getByText("Every new plan, wherever it is, shows up under the bell.")).toBeVisible();
  await page.getByRole("switch", { name: /Tell me about new plans nearby/ }).uncheck({ force: true });
  await expect(page.getByText("Alerts are off.")).toBeVisible();
});

test("events point to Vibers Connect, and quick plans are in Manali for now", async ({ page }) => {
  await page.goto("/events");
  await expect(page.getByRole("link", { name: /List your property/ })).toHaveAttribute("href", "https://www.vibersconnect.com");
  await page.goto("/plans");
  await page.getByRole("button", { name: /New plan/ }).first().click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "Man", exact: true }).click();
  // Manali first (2026-12-24): other places are "coming soon", so a plan is in Manali
  await expect(sheet.getByText("More places coming soon")).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Somewhere else" })).toHaveCount(0);
});

test("raise a flag: search for the Viber, or say I don't know", async ({ page }) => {
  await page.goto("/plans");
  await page.getByRole("button", { name: /Raise a flag/ }).first().click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("searchbox", { name: "Which Viber?" }).fill("meer");
  await sheet.getByRole("list", { name: "Matching Vibers" }).getByRole("button", { name: /Meera Kapoor/ }).click();
  await expect(sheet.getByRole("button", { name: "Change" })).toBeVisible();
  await sheet.getByRole("button", { name: "I don't know" }).click();
  await sheet.getByRole("textbox").fill("Someone kept following us around.");
  await sheet.getByRole("button", { name: "Send flag" }).click();
  await expect(sheet.getByText("Your flag is in.")).toBeVisible();
});

test("host an event with a date, description and photo, then review a Viber", async ({ page }) => {
  // a 2x2 red PNG
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEklEQVR4nGP4z8DAwMDAxMDAAAAyEwIBN2cTkQAAAABJRU5ErkJggg==", "base64");
  await page.goto("/events/new");
  await page.getByLabel(/^Title/).fill("Coffee morning");
  await page.getByLabel(/^Venue/).selectOption("The Slow Pine");
  const d = new Date(Date.now() + 3 * 86_400_000);
  await page.getByLabel(/^Date/).fill(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  await page.getByLabel(/^Description/).fill("Slow coffee and cardamom buns at a quiet café. #slowmornings");
  await page.locator('input[type="file"]').setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("img", { name: "Cover photo" })).toBeVisible();
  await page.getByRole("button", { name: "Publish event" }).click();
  await expect(page.getByRole("heading", { name: "Coffee morning", level: 1 })).toBeVisible();
  await expect(page.locator("article").getByText("#slowmornings", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Demo: see it as after the event" }).click();
  const meera = page.getByRole("listitem").filter({ hasText: "Meera Kapoor" });
  await meera.getByRole("radio", { name: "4 stars" }).click();
  await meera.getByRole("textbox").fill("On time and great company.");
  await meera.getByRole("button", { name: "Save review" }).click();
  await page.goto("/vibers/meera-kapoor");
  await expect(page.getByText("“On time and great company.”")).toBeVisible();
});

test("a chat's name opens that Viber's profile", async ({ page }) => {
  await page.goto("/chats?with=tashi");
  await page.getByRole("link", { name: "See Tashi's profile" }).click();
  await expect(page).toHaveURL(/\/vibers\/tashi/);
});

test("the site's music has an on/off speaker in the top line", async ({ page }) => {
  await page.goto("/home");
  const speaker = page.getByRole("button", { name: "Background music" });
  await expect(speaker).toHaveAttribute("aria-pressed", "true");
  await speaker.click();
  await expect(speaker).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(page.getByRole("button", { name: "Background music" })).toHaveAttribute("aria-pressed", "false");
});

test("Explore's parts are all open, and places to stay are all verified with a Vibers Connect profile", async ({ page }) => {
  await page.goto("/explore");
  // nothing folds since the preview look became the site (ARPIT, 2026-12-21)
  const list = page.getByRole("region", { name: "Places to stay and meet" });
  await expect(list.getByText("Not verified")).toHaveCount(0);
  const visit = list.getByRole("link", { name: /Visit The Slow Pine's profile on Vibers Connect/ });
  await expect(visit).toHaveAttribute("href", /vibersconnect\.com/);
  await expect(visit).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("region", { name: "Posts like yours" }).first()).toBeVisible();
});
